<template>
  <!-- Pages d'authentification : fond jaune strié pleine page, formulaire dans
       un encart à coins doux à gauche, accroche en texte sombre à droite (cachée en mobile).
       Le fond étant toujours jaune, l'accroche reste sombre dans les deux thèmes. -->
  <div class="min-h-[calc(100vh-4rem)] bg-[url('/images/auth-bg.svg')] bg-cover bg-center">
    <div
      class="max-w-6xl mx-auto px-4 sm:px-8 py-12 lg:py-16 min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center"
    >
      <div
        class="w-full max-w-md mx-auto lg:mx-0 rounded-[14px] border border-[var(--px-ink)]/15 bg-[var(--ui-bg)] p-8 sm:p-10"
      >
        <slot />
      </div>

      <p
        class="hidden lg:block font-display text-6xl xl:text-7xl font-medium tracking-[-0.045em] leading-none text-[var(--px-ink)]"
      >
        Manage your student like never
      </p>
    </div>
  </div>
</template>
