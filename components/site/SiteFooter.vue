<template>
  <footer class="print:hidden">
    <div class="grid border-b sm:grid-cols-3">
      <nav
        v-for="column in columns"
        :key="column.title"
        :aria-label="column.title"
        class="border-t px-5 py-7 first:border-t-0 sm:border-t-0 sm:border-l sm:first:border-l-0 lg:px-10 lg:py-8"
      >
        <p class="mb-3 text-muted">{{ column.title }}</p>
        <ul>
          <li v-for="link in column.links" :key="link.label">
            <NuxtLink :to="link.to" class="inline-block py-1 font-medium underline-offset-4 hover:underline">
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </div>

    <!-- La vague est plus grande que son cadre : elle sort à droite et en bas. -->
    <div class="relative h-[215px] overflow-hidden [--u:17px] sm:h-[340px] sm:[--u:28px] lg:h-[500px] lg:[--u:42px]">
      <PixelWave class="absolute right-[calc(var(--u)*-1)] bottom-[calc(var(--u)*-1)]" />
      <div class="absolute bottom-7 left-5 lg:left-10">
        <SiteLogo class="h-7 lg:h-10" />
        <p class="px-label mt-3.5">Alternup, 2026</p>
        <!-- Mention demandée par la licence des icônes (CC BY 4.0). -->
        <p class="mt-1.5 text-xs text-muted">
          Icônes : <a href="https://pixeliconlibrary.com" target="_blank" rel="noopener" class="underline underline-offset-2">Pixel Icon Library</a>
          par HackerNoon, <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="license noopener" class="underline underline-offset-2">CC BY 4.0</a>
        </p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { entry, loggedIn } = useAccountEntry()

const columns = computed(() => [
  {
    title: 'Produit',
    links: [
      { label: 'Accueil', to: '/' },
      { label: 'Fonctionnalités', to: '/features' }
    ]
  },
  {
    title: 'Espaces',
    links: [
      { label: 'Tuteurs', to: '/features?profil=tuteurs' },
      { label: 'Alternants et stagiaires', to: '/features?profil=apprenants' },
      { label: 'Offres d’alternance', to: '/features#offres' }
    ]
  },
  {
    title: 'Compte',
    links: [
      ...(loggedIn.value ? [] : [{ label: 'Connexion', to: '/login' }]),
      { label: entry.value.short, to: entry.value.to }
    ]
  }
])
</script>
