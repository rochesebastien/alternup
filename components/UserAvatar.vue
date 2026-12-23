<template>
  <span
    class="grid shrink-0 place-items-center rounded-full font-semibold"
    :class="[SIZES[size], tone === 'brand' ? 'bg-primary text-primary-foreground' : 'bg-accented text-[var(--ui-text)]']"
    aria-hidden="true"
  >{{ initials }}</span>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    person: { firstName: string; lastName: string }
    size?: 'sm' | 'md' | 'lg' | 'xl'
    tone?: 'grey' | 'brand'
  }>(),
  { size: 'md', tone: 'grey' }
)

const SIZES = {
  sm: 'size-9 text-xs',
  md: 'size-10 text-[13px]',
  lg: 'size-12 text-base',
  xl: 'size-14 text-lg'
}

const initials = computed(() =>
  `${props.person.firstName.charAt(0)}${props.person.lastName.charAt(0)}`.toUpperCase()
)
</script>
