<script lang="ts" setup>
import type { ToasterProps } from "vue-sonner"
import { cn } from "cn"
import { Toaster as Sonner } from "vue-sonner"

const props = defineProps<ToasterProps>()
</script>

<template>
  <Sonner
    :class="cn('toaster group', props.class)"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--border-radius': 'var(--radius)',
    }"
    v-bind="props"
  >
    <template #success-icon>
      <Icon name="i-pixel-check-circle-solid" class="size-4" />
    </template>
    <template #info-icon>
      <Icon name="i-pixel-info-circle-solid" class="size-4" />
    </template>
    <template #warning-icon>
      <Icon name="i-pixel-exclamation-triangle-solid" class="size-4" />
    </template>
    <template #error-icon>
      <Icon name="i-pixel-octagon-times-solid" class="size-4" />
    </template>
    <template #loading-icon>
      <div>
        <Icon name="i-pixel-circle-notch-solid" class="size-4 animate-spin" />
      </div>
    </template>
    <template #close-icon>
      <Icon name="i-pixel-times-solid" class="size-4" />
    </template>
  </Sonner>
</template>
