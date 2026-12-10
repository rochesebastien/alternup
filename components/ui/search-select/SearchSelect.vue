<script lang="ts">
import type { AcceptableValue } from "reka-ui"

export interface SearchSelectItem {
  label: string
  value: AcceptableValue
  /** Précision affichée sous le libellé, dans la liste. */
  description?: string
  /** Nom d'icône (`i-lucide-…`) affichée devant le libellé, dans la liste. */
  icon?: string
  disabled?: boolean
}
</script>

<script setup lang="ts" generic="T extends SearchSelectItem, V extends AcceptableValue | AcceptableValue[]">
import type { HTMLAttributes } from "vue"
import { CheckIcon, ChevronDownIcon, Loader2Icon } from "@lucide/vue"
import { cn } from "cn"
import { computed } from "vue"
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxViewport,
} from "@/components/ui/combobox"
import { useFormField } from "@/components/ui/form"

// Liste déroulante avec recherche, à choix simple ou multiple. Composition
// maison des pièces `Combobox*` de shadcn-vue, pour ne pas réécrire les mêmes
// vingt lignes à chaque liste : on passe `items` ({ label, value }) et le
// `v-model` porte la ou les `value` choisies (jamais l'objet entier). `items`
// peut être un tableau de tableaux : chaque sous-tableau forme un groupe.
const props = withDefaults(defineProps<{
  items: T[] | T[][]
  multiple?: boolean
  placeholder?: string
  /** `false` masque le champ de recherche (liste courte). */
  search?: boolean
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  loading?: boolean
  size?: "sm" | "default" | "lg"
  class?: HTMLAttributes["class"]
}>(), {
  search: true,
  placeholder: "Sélectionner…",
  searchPlaceholder: "Rechercher…",
  emptyText: "Aucun résultat",
})

const model = defineModel<V>()

const groups = computed<T[][]>(() =>
  Array.isArray(props.items[0]) ? props.items as T[][] : [props.items as T[]],
)

// Les attributs posés sur <SearchSelect> (aria-label, id…) visent le bouton.
defineOptions({ inheritAttrs: false })

const selected = computed<T[]>(() => {
  const value = model.value
  const all = groups.value.flat()
  if (Array.isArray(value)) return all.filter(item => value.includes(item.value))
  return all.filter(item => item.value === value)
})

const field = useFormField()
</script>

<template>
  <Combobox
    :model-value="model"
    :multiple="multiple"
    :disabled="disabled || loading"
    @update:model-value="model = $event as V"
  >
    <ComboboxAnchor as-child class="w-full">
      <ComboboxTrigger as-child>
        <button
          type="button"
          v-bind="{ ...field, ...$attrs }"
          data-slot="search-select-trigger"
          :class="cn(
            'border-input flex h-9 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm whitespace-nowrap transition-[color,box-shadow] outline-none disabled:cursor-not-allowed disabled:opacity-50',
            'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3',
            'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
            size === 'sm' && 'h-8 px-2.5',
            size === 'lg' && 'h-10 px-3.5',
            props.class,
          )"
        >
          <slot name="leading" :selected="selected" />
          <slot name="value" :selected="selected">
            <span :class="cn('min-w-0 flex-1 truncate text-left', !selected.length && 'text-muted-foreground')">
              {{ selected.length ? selected.map(item => item.label).join(', ') : placeholder }}
            </span>
          </slot>
          <Loader2Icon v-if="loading" class="size-4 shrink-0 animate-spin opacity-50" />
          <ChevronDownIcon v-else class="size-4 shrink-0 opacity-50" />
        </button>
      </ComboboxTrigger>
    </ComboboxAnchor>

    <ComboboxList align="start" class="w-(--reka-popper-anchor-width) min-w-56">
      <!-- `display-value` vide : sans lui, Reka préremplit la recherche avec la
           valeur choisie (un identifiant technique) et la liste part filtrée. -->
      <ComboboxInput v-if="search" :placeholder="searchPlaceholder" :display-value="() => ''" />
      <ComboboxEmpty>{{ emptyText }}</ComboboxEmpty>
      <ComboboxViewport>
        <template v-for="(group, index) in groups" :key="index">
          <ComboboxSeparator v-if="index" />
          <ComboboxGroup>
            <ComboboxItem
              v-for="item in group"
              :key="String(item.value)"
              :value="item.value"
              :disabled="item.disabled"
            >
              <slot name="item" :item="item">
                <Icon v-if="item.icon" :name="item.icon" />
                <span class="min-w-0">
                  <span class="block truncate">{{ item.label }}</span>
                  <span v-if="item.description" class="block truncate text-xs text-muted-foreground">{{ item.description }}</span>
                </span>
              </slot>
              <ComboboxItemIndicator class="ml-auto">
                <CheckIcon class="size-4" />
              </ComboboxItemIndicator>
            </ComboboxItem>
          </ComboboxGroup>
        </template>
      </ComboboxViewport>
    </ComboboxList>
  </Combobox>
</template>
