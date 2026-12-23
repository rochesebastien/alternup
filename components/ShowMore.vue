<template>
  <button
    v-if="rest"
    type="button"
    class="app-row justify-center text-[15px] font-medium print:hidden"
    @click="emit('show')"
  >
    Afficher la suite ({{ rest }})
  </button>
</template>

<script setup lang="ts">
defineProps<{ rest: number }>()
const emit = defineEmits<{ show: [] }>()
</script>
