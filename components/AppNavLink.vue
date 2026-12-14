<template>
  <!-- Lien de la barre de navigation : une cellule, arc de pixels au survol,
       remplie de jaune sur la page courante. -->
  <NuxtLink
    :to="to"
    class="nav-cell"
    :class="{ on: active }"
    :aria-current="active ? 'page' : undefined"
  >
    <NavPixelFill />
    <slot />
  </NuxtLink>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    to: string
    /** Racines de route qui rendent le lien actif. Par défaut `to` ; `[]` pour
     *  un lien sans état actif (ancres de la page vitrine). */
    match?: string[]
  }>(),
  { match: undefined }
)

const route = useRoute()

const active = computed(() =>
  (props.match ?? [props.to]).some(
    (p) => route.path === p || route.path.startsWith(`${p}/`)
  )
)
</script>
