<template>
  <!-- Coquille des pages publiques : barre du haut en cellules, contenu pleine
       largeur, pied de page sur les pages vitrines. Les espaces connectés utilisent
       <AppSidebarShell> (barre latérale). -->
  <div class="site flex min-h-screen flex-col bg-[var(--ui-bg)] text-[var(--ui-text)]">
    <SiteHeader />
    <main class="flex grow flex-col pt-[57px] print:pt-0">
      <slot />
    </main>
    <SiteFooter v-if="footer" />
  </div>
</template>

<script setup lang="ts">
defineProps<{ footer?: boolean }>()
</script>
