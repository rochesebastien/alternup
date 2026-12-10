<script setup lang="ts">
import {
  countsAsWorked,
  formatDuration,
  presenceKindIcon,
  presenceKindShortLabel,
  type PresenceEntry
} from '~/shared/utils/presence-entries'

const props = withDefaults(
  defineProps<{
    entry: PresenceEntry
    /** Affiche le nom de la personne pointée (vue tuteur). */
    showStudent?: boolean
    /** Bouton d'historique + badge « Modifié » (réservés au tuteur : seul lui a accès à l'API d'historique). */
    showHistory?: boolean
  }>(),
  { showStudent: false, showHistory: false }
)

const emit = defineEmits<{ edit: [PresenceEntry]; remove: [PresenceEntry]; history: [PresenceEntry] }>()

const dayFmt = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
})

// `date` est une clef `AAAA-MM-JJ` : on la lit en heure locale (sans `Z`) pour
// que le jour affiché soit exactement celui qui a été pointé.
const dayLabel = computed(() => dayFmt.format(new Date(`${props.entry.date}T00:00:00`)))
const durationLabel = computed(() => formatDuration(props.entry.minutes))
// `locked` reflète déjà le droit du viewer courant, calculé côté serveur
// (apprenant propriétaire => verrouillé, tuteur => jamais) : on ne recode
// aucune logique de rôle ici, on affiche/masque simplement selon ce champ.
const canEdit = computed(() => !props.entry.locked)
const isRevised = computed(() => props.entry.revisionCount > 1)
</script>

<template>
  <div
    class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-4 flex items-center justify-between gap-4 flex-wrap"
  >
    <div class="min-w-0 space-y-1">
      <div class="flex items-center gap-2 flex-wrap">
        <p class="text-sm font-semibold text-[var(--ui-text)] first-letter:uppercase">
          {{ dayLabel }}
        </p>
        <Badge v-if="showStudent && entry.student">
          {{ entry.student.firstName }} {{ entry.student.lastName }}
        </Badge>
        <Badge>
          <Icon :name="presenceKindIcon(entry.kind)" />
          {{ presenceKindShortLabel(entry.kind) }}
        </Badge>
        <Badge v-if="showHistory && isRevised" variant="warning">
          Modifié
        </Badge>
      </div>
      <p class="text-sm text-[var(--ui-text-muted)] flex items-center gap-1.5">
        <Icon name="i-lucide-clock" class="size-3.5 shrink-0" />
        {{ entry.startTime }} → {{ entry.endTime }}
      </p>
      <p v-if="entry.recordedBy" class="text-xs text-[var(--ui-text-dimmed)]">
        Pointé par {{ entry.recordedBy.firstName }} {{ entry.recordedBy.lastName }}
      </p>
    </div>

    <div class="flex items-center gap-2 shrink-0">
      <Badge v-if="countsAsWorked(entry.kind)">
        {{ durationLabel }}
      </Badge>
      <Button
        v-if="showHistory"
        variant="ghost"
        size="icon-sm"
        :aria-label="`Voir l'historique du pointage du ${dayLabel}`"
        @click="emit('history', entry)"
      >
        <Icon name="i-lucide-history" />
      </Button>
      <template v-if="canEdit">
        <Button
          variant="ghost"
          size="icon-sm"
          :aria-label="`Modifier le pointage du ${dayLabel}`"
          @click="emit('edit', entry)"
        >
          <Icon name="i-lucide-pencil" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          :aria-label="`Supprimer le pointage du ${dayLabel}`"
          @click="emit('remove', entry)"
        >
          <Icon name="i-lucide-trash-2" />
        </Button>
      </template>
    </div>
  </div>
</template>
