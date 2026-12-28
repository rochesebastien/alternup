<template>
  <!-- Pages d'authentification : formulaire à gauche, mosaïque jaune et escalier à
       droite (dès 1024 px). La moitié droite garde ses couleurs en thème sombre. -->
  <div class="grid grow lg:grid-cols-2">
    <section class="flex flex-col lg:border-r">
      <div class="border-b px-5 pt-14 pb-7 lg:px-10 lg:pt-22 lg:pb-8">
        <h1 class="t-page">{{ title }}</h1>
        <p class="mt-3.5 text-lg text-pretty text-muted">{{ subtitle }}</p>
      </div>
      <div class="form grow px-5 py-8 lg:p-10">
        <div class="max-w-[460px]">
          <slot />
        </div>
      </div>
      <p class="border-t px-5 py-6 lg:px-10">
        <slot name="footer" />
      </p>
    </section>

    <section ref="scene" class="motion-wait on-paper relative hidden min-h-[780px] overflow-hidden text-[var(--px-ink)] lg:block">
      <PixelMosaic :seed="77" :cols="28" :rows="32" />
      <p data-intro class="relative max-w-[560px] px-10 pt-22 font-display text-[clamp(34px,3.6vw,52px)] leading-[1.06] font-medium tracking-[-0.025em]">
        Retrouvez votre suivi d’alternance
      </p>
      <PixelStairs
        class="!absolute right-0 bottom-0 [--u:min(120px,11vw)]"
        :steps="[1, 2, 3, 4]"
        :colors="['#0C0C0D']"
        :icons="[{ name: 'calender', step: 0 }, { name: 'notebook', step: 1 }, { name: 'briefcase', step: 2 }, { name: 'graduation-cap', step: 3 }]"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle: string }>()

useSiteMotion(useTemplateRef<HTMLElement>('scene'))
</script>

<style scoped>
/* Champs à la hauteur des boutons du site public (48 px). */
.form :deep([data-slot='input']),
.form :deep([data-slot='search-select-trigger']) {
  height: 48px;
  background: var(--ui-bg-elevated);
  font-size: 16px;
}
</style>
