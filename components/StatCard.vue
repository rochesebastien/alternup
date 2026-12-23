<template>
  <!-- Chiffre clé : cellule d'une bande `.app-kpis`. `highlight` pose le trait jaune
       sur celui qui appelle une action. Sous-grille : libellés, valeurs et précisions restent
       alignés d'une cellule à l'autre, même quand l'une d'elles n'a pas de précision. -->
  <div class="relative row-span-3 grid grid-rows-subgrid gap-0 px-5 py-5 md:px-6 print:p-0" :class="{ 'px-tab': highlight }">
    <p class="mb-6 text-[15px] leading-tight text-muted">{{ label }}</p>
    <p class="font-display text-[30px] leading-none font-medium tracking-[-0.025em] text-[var(--ui-text)] md:text-4xl">
      {{ value }}
    </p>
    <p v-if="hint" class="mt-2 text-sm leading-snug text-muted">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; value: string | number; hint?: string | null; highlight?: boolean }>()
</script>
