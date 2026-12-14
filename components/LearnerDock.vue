<script setup lang="ts">
import { Role } from '~/shared/utils/enums'

/**
 * Sélecteur d'apprenant flottant (tuteur, desktop) : pastille ronde en bas à
 * droite, qui affiche la personne suivie et ouvre la liste des apprenants,
 * avec recherche. Le choix filtre toutes les pages de Suivi
 * (`useLearnerFocus`). Sous `md`, le même choix vit dans le tiroir de la barre
 * latérale (`LearnerFocusSwitcher`).
 */
const { isTutor, learners, focus, setFocus } = useLearnerFocus()

const ROLE_LABELS: Record<string, string> = {
  [Role.Alternant]: 'Alternant',
  [Role.Stagiaire]: 'Stagiaire'
}

// Un tuteur sans apprenant n'a rien à choisir : pas de pastille.
const visible = computed(() => isTutor.value && learners.value.length > 0)

const label = computed(() =>
  focus.value ? `${focus.value.firstName} ${focus.value.lastName}` : 'Tous les apprenants'
)
const initials = computed(() =>
  focus.value ? `${focus.value.firstName.charAt(0)}${focus.value.lastName.charAt(0)}`.toUpperCase() : ''
)

const open = ref(false)
const query = ref('')
watch(open, (value) => { if (!value) query.value = '' })

// Recherche insensible à la casse et aux accents : « Sebastien » trouve « Sébastien ».
const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const filtered = computed(() => {
  const q = normalize(query.value.trim())
  return q ? learners.value.filter((l) => normalize(`${l.firstName} ${l.lastName}`).includes(q)) : learners.value
})

/** `null` = « Tous les apprenants » : aucun filtre sur les pages de Suivi. */
function pick(id: string | null) {
  setFocus(id)
  open.value = false
}
</script>

<template>
  <!-- `scroll-lock-shift` : la pastille est calée sur le viewport ; sans cette
       marge elle sauterait de la largeur de la scrollbar quand une modale
       verrouille le défilement (voir assets/css/main.css). -->
  <div v-if="visible" class="scroll-lock-shift fixed right-5 bottom-5 z-40 hidden md:block print:hidden">
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <!-- Au repos, aplat jaune de marque (texte noir) ; ouverte, la
             pastille s'inverse, avatar compris. -->
        <button
          type="button"
          class="dock-elevation flex items-center gap-3 rounded-full py-1.5 pr-1.5 pl-4 transition-colors"
          :class="open
            ? 'bg-[var(--ui-bg-inverted)] text-[var(--ui-text-inverted)]'
            : 'bg-primary text-primary-foreground hover:brightness-95'"
          :aria-label="focus ? `Apprenant suivi : ${label}. Changer d'apprenant` : `${label}. Choisir un apprenant`"
        >
          <span class="text-sm font-semibold whitespace-nowrap">{{ label }}</span>
          <span
            class="grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors"
            :class="open
              ? 'bg-[var(--ui-bg)] text-[var(--ui-text)]'
              : 'bg-[var(--ui-bg-inverted)] text-[var(--ui-text-inverted)]'"
            aria-hidden="true"
          >
            <template v-if="initials">{{ initials }}</template>
            <Icon v-else name="i-lucide-users" class="size-4" />
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        side="top"
        align="end"
        :side-offset="10"
        class="dock-elevation w-72 rounded-2xl p-1.5"
        aria-label="Choisir un apprenant"
      >
        <div class="flex items-center gap-2 border-b border-[var(--ui-border)] px-3 pt-1.5 pb-2.5">
          <Icon name="i-lucide-search" class="size-4 shrink-0 text-[var(--ui-text-dimmed)]" />
          <input
            v-model="query"
            type="search"
            placeholder="Rechercher un apprenant…"
            aria-label="Rechercher un apprenant"
            class="w-full bg-transparent py-1 text-sm text-[var(--ui-text)] placeholder:text-[var(--ui-text-dimmed)] focus:outline-none"
          >
        </div>

        <ul class="mt-1.5 max-h-64 overflow-y-auto">
          <li v-for="learner in filtered" :key="learner.id">
            <button
              type="button"
              class="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[var(--ui-bg-muted)]"
              @click="pick(learner.id)"
            >
              <span
                class="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--ui-bg-accented)] text-[11px] font-semibold text-[var(--ui-text)]"
                aria-hidden="true"
              >
                {{ `${learner.firstName.charAt(0)}${learner.lastName.charAt(0)}`.toUpperCase() }}
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold text-[var(--ui-text)]">
                  {{ learner.firstName }} {{ learner.lastName }}
                </span>
                <span class="block text-xs text-[var(--ui-text-muted)]">
                  {{ ROLE_LABELS[learner.role] ?? learner.role }}
                </span>
              </span>
              <Icon v-if="focus?.id === learner.id" name="i-lucide-check" class="size-4 shrink-0 text-[var(--ui-text)]" />
            </button>
          </li>
          <li v-if="!filtered.length" class="px-3 py-2 text-sm text-[var(--ui-text-muted)]">
            Aucun apprenant trouvé.
          </li>
        </ul>

        <div class="mt-1.5 border-t border-[var(--ui-border)] pt-1.5">
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[var(--ui-text)] transition-colors hover:bg-[var(--ui-bg-muted)]"
            @click="pick(null)"
          >
            <Icon name="i-lucide-users" class="size-4 shrink-0 text-[var(--ui-text-muted)]" />
            <span class="flex-1 text-left">Tous les apprenants</span>
            <Icon v-if="!focus" name="i-lucide-check" class="size-4 shrink-0" />
          </button>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>
