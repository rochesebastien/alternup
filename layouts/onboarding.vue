<template>
  <!-- Shell du questionnaire de première connexion (/onboarding) : logo seul,
       sans navigation ni dock — rien ne doit détourner de la question posée.
       Le lien « Compléter plus tard » est porté par la page. -->
  <div class="min-h-screen flex flex-col bg-[var(--ui-bg)] text-[var(--ui-text)]">
    <header class="border-b border-[var(--ui-border)]">
      <div class="gsec border-t-0">
        <div class="gcol gcol--plain px-cross-b h-16 flex items-stretch">
          <span class="flex items-center px-5 border-r border-[var(--ui-border)]" aria-label="alternup">
            <img
              src="/images/logo_nav_light.png"
              alt="alternup"
              width="110"
              height="24"
              class="h-6 w-auto dark:hidden"
            >
            <img
              src="/images/logo_nav_dark.png"
              alt="alternup"
              width="110"
              height="24"
              class="h-6 w-auto hidden dark:block"
            >
          </span>
        </div>
      </div>
    </header>
    <main class="flex-1 flex flex-col">
      <slot />
    </main>
  </div>
</template>
