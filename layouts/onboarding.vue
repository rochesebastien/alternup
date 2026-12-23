<template>
  <!-- Shell du questionnaire de première connexion (/onboarding) : logo seul,
       sans navigation ni dock — rien ne doit détourner de la question posée.
       Le lien « Compléter plus tard » est porté par la page. -->
  <div class="site flex min-h-dvh flex-col bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,34%)]">
    <div class="flex min-w-0 flex-1 flex-col lg:border-r">
      <header class="flex h-14 shrink-0 items-center border-b px-5 md:px-8">
        <SiteLogo class="h-[22px]" />
      </header>
      <main class="flex flex-1 flex-col">
        <slot />
      </main>
    </div>
    <div class="on-paper relative hidden overflow-hidden lg:block" aria-hidden="true">
      <PixelMosaic :seed="31" tone="yellow" :cols="9" :rows="16" />
      <div class="sticky top-0 grid h-dvh place-items-center">
        <PixelIcon name="cap" :size="168" class="relative" />
      </div>
    </div>
  </div>
</template>
