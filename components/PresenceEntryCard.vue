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
  <div class="app-row flex-wrap">
    <UserAvatar v-if="showStudent && entry.student" :person="entry.student" />
    <span v-else class="app-tile" aria-hidden="true">
      <Icon :name="presenceKindIcon(entry.kind)" class="size-[18px]" />
    </span>
    <div class="min-w-0 flex-1 basis-56">
      <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-base font-medium">
        <template v-if="showStudent && entry.student">{{ entry.student.firstName }} {{ entry.student.lastName }}, {{ dayLabel }}</template>
        <span v-else class="first-letter:uppercase">{{ dayLabel }}</span>
        <Badge v-if="showHistory && isRevised" variant="warning">Modifié</Badge>
      </p>
      <p class="text-[15px] text-muted">
        {{ presenceKindShortLabel(entry.kind) }}, de {{ entry.startTime }} à {{ entry.endTime }}<template v-if="entry.recordedBy">, pointé par {{ entry.recordedBy.firstName }} {{ entry.recordedBy.lastName }}</template>
      </p>
    </div>

    <div class="flex items-center gap-2 shrink-0">
      <span v-if="countsAsWorked(entry.kind)" class="mr-2 font-display text-lg font-medium">{{ durationLabel }}</span>
      <Button
        v-if="showHistory"
        variant="ghost"
        size="icon-sm"
        :aria-label="`Voir l'historique du pointage du ${dayLabel}`"
        @click="emit('history', entry)"
      >
        <Icon name="i-pixel-refresh-solid" />
      </Button>
      <template v-if="canEdit">
        <Button
          variant="ghost"
          size="icon-sm"
          :aria-label="`Modifier le pointage du ${dayLabel}`"
          @click="emit('edit', entry)"
        >
          <Icon name="i-pixel-pen-solid" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          :aria-label="`Supprimer le pointage du ${dayLabel}`"
          @click="emit('remove', entry)"
        >
          <Icon name="i-pixel-trash-solid" />
        </Button>
      </template>
    </div>
  </div>
</template>
