<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "cn"
import { Button } from '@/components/ui/button'
import { useSidebar } from "./utils"

const props = defineProps<{
  class?: HTMLAttributes["class"]
}>()

const { toggleSidebar } = useSidebar()
</script>

<template>
  <Button
    data-sidebar="trigger"
    data-slot="sidebar-trigger"
    variant="ghost"
    size="icon"
    :class="cn('h-7 w-7', props.class)"
    @click="toggleSidebar"
  >
    <slot>
      <Icon name="i-pixel-side-nav-collapse-solid" class="size-4" />
    </slot>
    <span class="sr-only">Afficher ou replier la barre latérale</span>
  </Button>
</template>
