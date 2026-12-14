<script setup lang="ts">
import type { CompetencyLevel } from '~/shared/utils/enums'
import { toast } from 'vue-sonner'
import { COMPETENCY_LEVEL_OPTIONS } from '~/shared/utils/competencies'

const { user } = useUserSession()

// --- Types ------------------------------------------------------------------
interface CompetencyCell {
  id: string
  label: string
  level: string | null
  comment: string | null
}

interface CompetencyMapDomain {
  id: string
  label: string
  progress: number | null
  competencies: CompetencyCell[]
}

interface CompetencyMap {
  domains: CompetencyMapDomain[]
  overall: number | null
}

interface FrameworkCompetency {
  id: string
  label: string
}

interface FrameworkDomain {
  id: string
  label: string
  competencies: FrameworkCompetency[]
}

interface Learner {
  id: string
  firstName: string
  lastName: string
}

const emptyMap = (): CompetencyMap => ({ domains: [], overall: null })

function readErrorMessage(err: unknown): string | null {
  const e = err as {
    statusMessage?: string
    data?: { statusMessage?: string; issues?: Array<{ message: string }> }
  }
  return (
    e.data?.statusMessage ||
    e.data?.issues?.[0]?.message ||
    e.statusMessage ||
    null
  )
}

// --- Référentiel -------------------------------------------------------------
const { data: framework, refresh: refreshFramework } = await useFetch<FrameworkDomain[]>(
  '/api/competency-framework',
  { default: () => [] }
)

const newDomainLabel = ref<string>('')
const domainPending = ref<boolean>(false)
const newCompetencyLabel = reactive<Record<string, string>>({})
const competencyPending = reactive<Record<string, boolean>>({})

async function addDomain() {
  const label = newDomainLabel.value.trim()
  if (!label) return
  domainPending.value = true
  try {
    await $fetch('/api/competency-domains', { method: 'POST', body: { label } })
    newDomainLabel.value = ''
    toast.success('Domaine ajouté')
    await refreshFramework()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? "Impossible d'ajouter le domaine.")
  } finally {
    domainPending.value = false
  }
}

async function removeDomain(id: string) {
  try {
    await $fetch(`/api/competency-domains/${id}`, { method: 'DELETE' })
    toast.success('Domaine supprimé')
    await refreshFramework()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? 'Impossible de supprimer le domaine.')
  }
}

async function addCompetency(domainId: string) {
  const label = (newCompetencyLabel[domainId] ?? '').trim()
  if (!label) return
  competencyPending[domainId] = true
  try {
    await $fetch('/api/competencies', {
      method: 'POST',
      body: { domainId, label }
    })
    newCompetencyLabel[domainId] = ''
    toast.success('Compétence ajoutée')
    await refreshFramework()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? "Impossible d'ajouter la compétence.")
  } finally {
    competencyPending[domainId] = false
  }
}

async function removeCompetency(id: string) {
  try {
    await $fetch(`/api/competencies/${id}`, { method: 'DELETE' })
    toast.success('Compétence supprimée')
    await refreshFramework()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? 'Impossible de supprimer la compétence.')
  }
}

// --- Évaluation --------------------------------------------------------------
const { data: learners } = await useFetch<Learner[]>(
  () => `/api/tutors/${user.value?.id ?? '_'}/learners`,
  { default: () => [] }
)

const learnerItems = computed<Array<{ label: string; value: string }>>(() =>
  (learners.value ?? []).map((l) => ({
    label: `${l.firstName} ${l.lastName}`,
    value: l.id
  }))
)

// Un seul choix d'apprenant dans l'application : le sélecteur de cette page et
// celui de la barre de navigation pilotent la même valeur. Une pré-sélection
// par l'URL (?student=<id>, depuis la fiche 360°) l'emporte au chargement et
// devient l'apprenant suivi.
const route = useRoute()
const { focusId, setFocus } = useLearnerFocus()

const queryStudent = typeof route.query.student === 'string' ? route.query.student : undefined
if (queryStudent) setFocus(queryStudent)

const selectedId = computed<string | undefined>({
  get: () => focusId.value ?? undefined,
  set: (id) => setFocus(id ?? null)
})

const {
  data: evalMap,
  pending: evalPending,
  refresh: refreshEval
} = await useFetch<CompetencyMap>(
  () => (selectedId.value ? `/api/users/${selectedId.value}/competencies` : ''),
  {
    default: emptyMap,
    immediate: !!selectedId.value
  }
)

watch(selectedId, (id) => {
  if (id) refreshEval()
})

const assessPending = reactive<Record<string, boolean>>({})

/**
 * Niveau d'une cellule au format attendu par `Select` (`undefined` = non évalué).
 * Extrait du template à dessein : l'union TS `CompetencyLevel | undefined` y était
 * lue par ESLint comme un filtre Vue 2 (`vue/no-deprecated-filter`).
 */
function cellLevel(level: string | null): CompetencyLevel | undefined {
  return (level ?? undefined) as CompetencyLevel | undefined
}

async function assess(competencyId: string, level: CompetencyLevel) {
  if (!selectedId.value) return
  assessPending[competencyId] = true
  try {
    await $fetch('/api/competency-assessments', {
      method: 'POST',
      body: { competencyId, studentId: selectedId.value, level }
    })
    toast.success('Évaluation enregistrée')
    await refreshEval()
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? "Impossible d'enregistrer l'évaluation.")
  } finally {
    assessPending[competencyId] = false
  }
}
</script>

<template>
  <div class="w-full px-6 py-10 space-y-6">
    <PageHeader title="Compétences" subtitle="Référentiel et évaluation." />

    <!-- Bloc Référentiel -->
    <section class="space-y-4">
      <h2 class="text-base font-semibold text-[var(--ui-text)]">Référentiel</h2>

      <div
        v-if="(framework?.length ?? 0) === 0"
        class="rounded-lg border border-dashed border-[var(--ui-border)] text-[var(--ui-text-muted)] text-sm py-12 text-center"
      >
        Aucun domaine défini. Ajoutez-en un ci-dessous.
      </div>

      <div
        v-for="domain in framework ?? []"
        :key="domain.id"
        class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5 space-y-4"
      >
        <div class="flex items-center justify-between gap-4">
          <h3 class="text-base font-semibold text-[var(--ui-text)]">
            {{ domain.label }}
          </h3>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="destructive-ghost"
                size="icon-sm"
                aria-label="Supprimer le domaine"
                @click="removeDomain(domain.id)"
              >
                <Icon name="i-lucide-trash-2" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Supprimer le domaine</TooltipContent>
          </Tooltip>
        </div>

        <ul class="space-y-2">
          <li
            v-for="c in domain.competencies"
            :key="c.id"
            class="flex items-center justify-between gap-4"
          >
            <span class="text-sm text-[var(--ui-text)]">{{ c.label }}</span>
            <Tooltip>
              <TooltipTrigger as-child>
                <Button
                  variant="destructive-ghost"
                  size="icon-sm"
                  aria-label="Supprimer la compétence"
                  @click="removeCompetency(c.id)"
                >
                  <Icon name="i-lucide-trash-2" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Supprimer la compétence</TooltipContent>
            </Tooltip>
          </li>
          <li
            v-if="domain.competencies.length === 0"
            class="text-sm text-[var(--ui-text-muted)]"
          >
            Aucune compétence dans ce domaine.
          </li>
        </ul>

        <div class="flex items-center gap-2 pt-1">
          <Input
            v-model="newCompetencyLabel[domain.id]"
            placeholder="Nouvelle compétence…"
            class="flex-1"
            @keydown.enter="addCompetency(domain.id)"
          />
          <Button
            :loading="competencyPending[domain.id]"
            @click="addCompetency(domain.id)"
          >
            Ajouter
          </Button>
        </div>
      </div>

      <div
        class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5"
      >
        <p
          class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em] mb-3"
        >
          Ajouter un domaine
        </p>
        <div class="flex items-center gap-2">
          <Input
            v-model="newDomainLabel"
            placeholder="Nom du domaine…"
            class="flex-1"
            @keydown.enter="addDomain"
          />
          <Button :loading="domainPending" @click="addDomain">
            Ajouter
          </Button>
        </div>
      </div>
    </section>

    <!-- Bloc Évaluation -->
    <section class="space-y-4">
      <h2 class="text-base font-semibold text-[var(--ui-text)]">Évaluation</h2>

      <div
        class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5 space-y-4"
      >
        <FormField label="Alternant">
          <SearchSelect
            v-model="selectedId"
            :items="learnerItems"
            placeholder="Sélectionner un alternant…"
          />
        </FormField>

        <div
          v-if="!selectedId"
          class="text-sm text-[var(--ui-text-muted)]"
        >
          Choisissez un alternant pour évaluer ses compétences.
        </div>

        <template v-else>
          <div
            v-if="evalPending"
            class="text-sm text-[var(--ui-text-muted)]"
          >
            Chargement…
          </div>

          <div
            v-else-if="(evalMap?.domains.length ?? 0) === 0"
            class="rounded-lg border border-dashed border-[var(--ui-border)] text-[var(--ui-text-muted)] text-sm py-12 text-center"
          >
            Aucun domaine dans le référentiel.
          </div>

          <div
            v-for="domain in evalMap?.domains ?? []"
            v-else
            :key="domain.id"
            class="space-y-3"
          >
            <h3 class="text-sm font-semibold text-[var(--ui-text)]">
              {{ domain.label }}
            </h3>
            <div
              v-for="c in domain.competencies"
              :key="c.id"
              class="flex items-center justify-between gap-4"
            >
              <span class="text-sm text-[var(--ui-text)]">{{ c.label }}</span>
              <Select
                :model-value="cellLevel(c.level)"
                @update:model-value="assess(c.id, $event as CompetencyLevel)"
              >
                <!-- Enregistrement en cours : le spinner prend la place du chevron. -->
                <SelectTrigger
                  :class="['w-44', assessPending[c.id] && '[&>svg:last-child]:hidden']"
                  :aria-label="`Niveau : ${c.label}`"
                >
                  <SelectValue placeholder="Niveau…" />
                  <Icon
                    v-if="assessPending[c.id]"
                    name="i-lucide-loader-circle"
                    class="animate-spin opacity-50"
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="option in COMPETENCY_LEVEL_OPTIONS"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>
