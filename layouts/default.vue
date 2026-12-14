<template>
  <!-- Pages communes hors espace (/account, /notifications, /forbidden) :
       barre latérale de l'espace du rôle connecté, barre publique sinon. -->
  <AppSidebarShell v-if="loggedIn">
    <slot />
  </AppSidebarShell>
  <AppShell v-else>
    <slot />
  </AppShell>
</template>

<script setup lang="ts">
const { loggedIn } = useUserSession()
</script>
