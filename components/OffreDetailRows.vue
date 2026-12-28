<template>
  <!-- Liste « libellé → valeur » de la page détail d'une offre. Tous les champs
       sont listés, même vides (« Non précisé ») : l'apprenant voit d'un coup
       d'œil ce que l'annonce dit et ce qu'elle tait. -->
  <dl class="app-dl" :class="stacked ? 'space-y-4' : 'grid gap-x-8 gap-y-5 sm:grid-cols-2'">
    <div v-for="row in rows" :key="row.label">
      <dt>{{ row.label }}</dt>
      <dd class="break-words">
        <template v-if="row.value">
          <a
            v-if="row.href"
            :href="row.href"
            :target="row.href.startsWith('http') ? '_blank' : undefined"
            :rel="row.href.startsWith('http') ? 'noopener noreferrer nofollow' : undefined"
            class="inline-flex items-center gap-1 underline underline-offset-4 hover:no-underline"
          >
            {{ row.value }}
            <Icon v-if="row.href.startsWith('http')" name="i-pixel-external-link-solid" class="size-3.5" />
          </a>
          <span v-else :class="{ 'font-mono text-[15px]': row.mono }">{{ row.value }}</span>
        </template>
        <span v-else class="font-normal text-muted">Non précisé</span>
      </dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import type { OffreDetailRow } from '~/shared/utils/offre-detail'

defineProps<{ rows: OffreDetailRow[]; stacked?: boolean }>()
</script>
