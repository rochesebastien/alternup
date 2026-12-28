<template>
  <!-- Déclencheur : bouton à libellé dans l'en-tête des espaces connectés
       (`labelled`), bouton-icône dans la barre latérale, cellule sur le site public
       (slot `trigger`). -->
  <slot name="trigger" :show="() => { open = true }">
    <Button
      v-if="labelled"
      variant="secondary"
      size="sm"
      @click="open = true"
    >
      <Icon name="i-pixel-bullhorn-solid" />
      Nouveautés
    </Button>
    <Tooltip v-else>
      <TooltipTrigger as-child>
        <Button
          variant="ghost"
          size="icon-sm"
          class="text-muted-foreground"
          aria-label="Nouveautés de l'application"
          @click="open = true"
        >
          <Icon name="i-pixel-bullhorn-solid" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Nouveautés</TooltipContent>
    </Tooltip>
  </slot>

  <Dialog v-model:open="open">
    <DialogContent :aria-describedby="undefined">
      <DialogHeader>
        <DialogTitle>Nouveautés</DialogTitle>
      </DialogHeader>
      <div class="space-y-6">
        <section v-for="entry in CHANGELOG" :key="entry.date">
          <div class="flex items-baseline justify-between gap-4">
            <h3 class="text-sm font-semibold text-[var(--ui-text)]">{{ entry.title }}</h3>
            <time
              :datetime="entry.date"
              class="shrink-0 text-xs text-[var(--ui-text-dimmed)]"
            >
              {{ formatDate(entry.date) }}
            </time>
          </div>
          <ul class="mt-2 space-y-1.5">
            <li
              v-for="item in entry.items"
              :key="item"
              class="flex gap-2 text-sm text-[var(--ui-text-muted)]"
            >
              <Icon name="i-pixel-check-solid" class="size-4 shrink-0 mt-0.5 text-[var(--ui-text-dimmed)]" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </section>
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { CHANGELOG } from '~/shared/utils/changelog'

withDefaults(defineProps<{ labelled?: boolean }>(), { labelled: false })

const open = ref(false)

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
})
function formatDate(iso: string): string {
  return dateFormatter.format(new Date(`${iso}T00:00:00`))
}
</script>
