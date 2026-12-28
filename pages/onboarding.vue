<template>
  <div class="mx-auto w-full max-w-2xl px-5 pt-6 pb-16 sm:pt-[8vh] md:px-8">
    <!-- Écran de fin -->
    <div v-if="done && user" class="mt-10">
      <PixelIcon name="check-box" :size="72" />
      <h1 class="mt-6 text-4xl leading-[1.08] font-medium text-balance sm:text-[44px]">
        C'est tout bon, {{ user.firstName }} !
      </h1>
      <p class="mt-3 text-[17px] text-muted">
        {{ doneDescription }}
      </p>

      <!-- Compte rendu des actions du tuteur -->
      <div v-if="result?.invitation || result?.suivi" class="mt-8 border-b">
        <div
          v-if="result.invitation"
          class="border-t py-5"
        >
          <template v-if="result.invitation.kind === 'invited'">
            <p class="flex items-center gap-2 text-base font-medium">
              <Icon name="i-pixel-envelope-solid" class="size-4 text-muted" />
              Invitation prête pour {{ result.invitation.firstName || result.invitation.email }}
            </p>
            <p class="mt-1 text-[15px] text-muted">
              Transmettez-lui ce lien : il crée son compte et rejoint directement votre réseau.
            </p>
            <div class="mt-3 flex gap-2">
              <Input :model-value="result.invitation.inviteUrl" readonly class="font-mono" />
              <Button variant="outline" @click="copyInviteUrl">
                <Icon :name="copied ? 'i-pixel-check-solid' : 'i-pixel-copy-solid'" />
                {{ copied ? 'Copié' : 'Copier' }}
              </Button>
            </div>
          </template>
          <p v-else class="flex items-center gap-2 text-base font-medium">
            <Icon name="i-pixel-user-check-solid" class="size-4 text-muted" />
            {{ result.invitation.firstName }} {{ result.invitation.lastName }} avait déjà un compte :
            il est maintenant dans votre réseau.
          </p>
        </div>

        <div
          v-if="result.suivi"
          class="border-t py-5"
        >
          <p class="flex items-center gap-2 text-base font-medium">
            <Icon name="i-pixel-check-box-solid" class="size-4 text-muted" />
            {{ suiviSummary }}
          </p>
          <p class="mt-1 text-[15px] text-muted">
            {{ result.suivi.count }} rendez-vous placés dans votre calendrier, du
            {{ formatDay(result.suivi.firstStart) }} au {{ formatDay(result.suivi.lastStart) }}.
          </p>
        </div>
      </div>

      <div class="mt-8 flex flex-wrap items-center gap-3">
        <Button size="xl" class="px-4 text-[15px]" :to="primaryCta.to">
          {{ primaryCta.label }}
          <Icon name="i-pixel-arrow-right-solid" />
        </Button>
        <Button
          v-if="secondaryCta"
          variant="outline"
          size="xl"
          class="px-4 text-[15px]"
          :to="secondaryCta.to"
        >
          {{ secondaryCta.label }}
        </Button>
      </div>
    </div>

    <template v-else-if="user">
      <div class="flex justify-end mb-6">
        <Button
          variant="link"
          class="px-0 text-[15px]"
          :loading="skipping"
          @click="onSkip"
        >
          {{ skipLabel }}
        </Button>
      </div>

      <Alert v-if="serverError" variant="destructive" class="mb-6">
        <Icon name="i-pixel-exclamation-triangle-solid" />
        <AlertTitle class="line-clamp-none">{{ serverError }}</AlertTitle>
      </Alert>

      <Questionnaire
        v-model="answers"
        :items="items"
        :submitting="pending"
        submit-label="Terminer"
        @submit="onSubmit"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { landingPageFor } from '~/shared/utils/auth-redirect'
import {
  ONBOARDING_LABELS,
  onboardingActionsFrom,
  onboardingItemsFor,
  type OnboardingActionsResult,
  type OnboardingProfileView,
  type OnboardingSubmitResult
} from '~/shared/utils/onboarding'
import type { QuestionnaireAnswers } from '~/shared/utils/questionnaire'

useHead({ title: 'Bienvenue - Alternup' })

const route = useRoute()
const { user, fetch: refreshSession } = useUserSession()

/** `?again=1` : questionnaire refait depuis « Mon compte » (réponses pré-remplies). */
const again = computed(() => route.query.again === '1')

// Réponses déjà enregistrées (questionnaire refait, ou interrompu après un
// premier envoi) : elles pré-remplissent les questions.
const { data: existing } = await useFetch<OnboardingProfileView | null>('/api/onboarding', {
  default: () => null
})

// Actions de démarrage (premier apprenant, point de suivi) : tuteur, tant que
// l'onboarding n'a jamais été terminé (même après « Compléter plus tard »).
// Le serveur applique la même règle. Figé au premier rendu : la session passe
// à `done` pendant l'envoi, la liste des étapes ne doit pas changer sous les
// pieds du questionnaire.
const stateAtStart = user.value?.onboarding ?? 'todo'
const actionsAtStart = user.value?.role === 'Tutor' && stateAtStart !== 'done'

// Sortie du questionnaire : annuler (refait depuis le compte), repousser
// encore (déjà passé une fois), ou « Compléter plus tard » la première fois.
const skipLabel = computed(() => {
  if (again.value && stateAtStart === 'done') return 'Annuler'
  return stateAtStart === 'later' ? 'Plus tard' : 'Compléter plus tard'
})

const answers = ref<QuestionnaireAnswers>({
  // Créneau proposé par défaut pour le point de suivi hebdomadaire.
  ...(actionsAtStart ? { suiviDebut: '10:00', suiviFin: '10:30' } : {}),
  ...toAnswers(existing.value)
})

function toAnswers(profile: OnboardingProfileView | null): QuestionnaireAnswers {
  if (!profile) return {}
  const { updatedAt: _updatedAt, ...rest } = profile
  return rest
}

const items = computed(() =>
  user.value
    ? onboardingItemsFor(user.value.role, user.value.firstName, { actions: actionsAtStart })
    : []
)

const pending = ref(false)
const skipping = ref(false)
const done = ref(false)
const result = ref<OnboardingActionsResult | null>(null)
const copied = ref(false)
const serverError = ref<string | null>(null)

function readErrorMessage(err: unknown, fallback: string): string {
  const e = err as {
    statusMessage?: string
    data?: { statusMessage?: string; issues?: Array<{ message: string }> }
  }
  return e.data?.issues?.[0]?.message || e.data?.statusMessage || e.statusMessage || fallback
}

async function onSubmit(payload: QuestionnaireAnswers) {
  pending.value = true
  serverError.value = null
  try {
    const response = await $fetch<OnboardingSubmitResult>('/api/onboarding', {
      method: 'POST',
      body: {
        ...payload,
        actions: actionsAtStart ? onboardingActionsFrom(payload, new Date()) : undefined
      }
    })
    result.value = response.actions
    // La session porte l'état d'onboarding : la rafraîchir libère la navigation
    // et retire l'entrée du menu et la relance.
    await refreshSession()
    done.value = true
    window.scrollTo({ top: 0 })
  } catch (err) {
    serverError.value = readErrorMessage(err, "Impossible d'enregistrer vos réponses.")
  } finally {
    pending.value = false
  }
}

async function onSkip() {
  if (!user.value) return
  skipping.value = true
  try {
    if (again.value && stateAtStart === 'done') {
      await navigateTo('/account')
      return
    }
    if (stateAtStart === 'later') {
      await navigateTo(landingPageFor(user.value.role))
      return
    }
    await $fetch('/api/onboarding/skip', { method: 'POST' })
    await refreshSession()
    await navigateTo(landingPageFor(user.value.role))
  } catch (err) {
    serverError.value = readErrorMessage(err, 'Impossible de passer cette étape.')
  } finally {
    skipping.value = false
  }
}

// ─── Écran de fin : message et raccourcis adaptés aux réponses ──────────────

async function copyInviteUrl() {
  if (result.value?.invitation?.kind !== 'invited') return
  await navigator.clipboard.writeText(result.value.invitation.inviteUrl)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

const suiviSummary = computed(() => {
  const jour = ONBOARDING_LABELS.jour[String(answers.value.suiviJour)] ?? ''
  return `Point de suivi chaque ${jour.toLowerCase()} de ${answers.value.suiviDebut} à ${answers.value.suiviFin}`
})

const doneDescription = computed(() => {
  if (!user.value) return ''
  if (again.value) return 'Vos réponses ont été mises à jour.'
  if (user.value.role === 'Tutor') {
    return result.value?.invitation
      ? 'Votre espace est prêt. Voici ce qui a été mis en place :'
      : 'Votre espace est prêt. Prochaine étape : inviter vos alternants et stagiaires, ils recevront un lien pour créer leur compte et rejoindre votre réseau.'
  }
  if (answers.value.situation === 'en_recherche') {
    return 'Votre espace est prêt. De nouvelles offres d\'alternance arrivent chaque jour : commencez votre veille dès maintenant.'
  }
  return 'Votre espace est prêt : missions, calendrier, rapports et échanges avec votre tuteur vous attendent.'
})

const primaryCta = computed(() => {
  if (!user.value) return { label: 'Continuer', to: '/' }
  if (again.value) return { label: 'Retour à mon compte', to: '/account' }
  if (user.value.role === 'Tutor') {
    return result.value?.invitation
      ? { label: 'Accéder à mon espace', to: landingPageFor(user.value.role) }
      : { label: 'Inviter un apprenant', to: '/tuteur/alternants' }
  }
  if (answers.value.situation === 'en_recherche') {
    return { label: 'Découvrir les offres', to: '/alternant/offres' }
  }
  return { label: 'Accéder à mon espace', to: landingPageFor(user.value.role) }
})

const secondaryCta = computed(() => {
  if (!user.value || again.value) return null
  if (result.value?.suivi) return { label: 'Voir mon calendrier', to: '/tuteur/calendar' }
  const landing = landingPageFor(user.value.role)
  return primaryCta.value.to === landing ? null : { label: 'Tableau de bord', to: landing }
})
</script>
