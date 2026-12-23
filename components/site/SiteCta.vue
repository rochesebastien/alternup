<template>
  <!-- Appel final, sur mosaïque jaune : couleurs fixes, identiques dans les deux thèmes. -->
  <section class="relative overflow-hidden text-[var(--px-ink)]">
    <PixelMosaic :seed="41" :cols="24" :rows="7" :density="0.22" />
    <div class="relative flex flex-wrap items-end justify-between gap-8 px-5 py-14 lg:px-10 lg:pt-26">
      <div data-reveal class="max-w-[820px]">
        <p class="px-label mb-5 !text-[var(--px-ink)]">Compte gratuit</p>
        <h2 class="t-cta">Créez votre espace en cinq minutes</h2>
      </div>
      <div data-reveal class="flex flex-wrap gap-3">
        <SiteButton :to="entry.to" class="bg-[var(--px-ink)] text-white hover:bg-[#2b2b29] focus-visible:ring-[var(--px-ink)] focus-visible:ring-offset-[var(--ui-primary)]">
          {{ entry.short }}
        </SiteButton>
        <SiteButton
          v-if="!loggedIn"
          to="/login"
          class="bg-white text-[var(--px-ink)] hover:bg-[#f1f1ee] focus-visible:ring-[var(--px-ink)] focus-visible:ring-offset-[var(--ui-primary)]"
        >
          Connexion
        </SiteButton>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { entry, loggedIn } = useAccountEntry()
</script>
