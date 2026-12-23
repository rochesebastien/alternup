<template>
  <!-- Courbe d'une seule série, sur 20. Le dernier point est mis en avant et étiqueté ;
       les autres valeurs se lisent au survol, au clavier (flèches) et dans le tableau
       réservé aux lecteurs d'écran. -->
  <p v-if="!points.length" class="py-6 text-[15px] text-muted">Aucune note pour le moment.</p>
  <div v-else ref="box" class="relative text-[var(--ui-text)]">
    <svg
      class="block w-full touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-ring"
      :height="height"
      :viewBox="`0 0 ${width} ${height}`"
      tabindex="0"
      role="img"
      :aria-label="`${label}, dernière valeur ${format(last.value)}. Flèches pour parcourir les mois.`"
      @pointermove="onMove"
      @pointerleave="active = null"
      @blur="active = null"
      @keydown.left.prevent="step(-1)"
      @keydown.right.prevent="step(1)"
    >
      <g v-for="tick in ticks" :key="tick">
        <line :x1="LEFT" :x2="width - RIGHT" :y1="y(tick)" :y2="y(tick)" stroke="var(--ui-border)" />
        <text x="0" :y="y(tick) + 4.5" font-size="13.5" fill="var(--ui-text-muted)">{{ format(tick) }}</text>
      </g>
      <line v-if="current" :x1="current.x" :x2="current.x" :y1="TOP" :y2="height - BOTTOM" stroke="var(--ui-text-dimmed)" />
      <path :d="path" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      <template v-for="point in points" :key="point.index">
        <rect
          v-if="point === last"
          :x="point.x - 6"
          :y="point.y - 6"
          width="12"
          height="12"
          fill="var(--ui-primary)"
          stroke="currentColor"
          stroke-width="2"
        />
        <rect v-else :x="point.x - 4" :y="point.y - 4" width="8" height="8" fill="currentColor" stroke="var(--ui-bg)" />
      </template>
      <text
        v-if="!current"
        :x="Math.min(last.x, width - 22)"
        :y="last.y - 17"
        text-anchor="middle"
        font-size="14.5"
        font-weight="600"
        fill="currentColor"
      >{{ format(last.value) }}</text>
      <text
        v-for="(item, i) in data"
        :key="i"
        :x="x(i)"
        :y="height - 6"
        :text-anchor="i === data.length - 1 && data.length > 1 ? 'end' : i === 0 && data.length > 1 ? 'start' : 'middle'"
        font-size="13.5"
        :fill="current?.index === i ? 'currentColor' : 'var(--ui-text-muted)'"
      >{{ item.label }}</text>
    </svg>
    <p
      v-if="current"
      class="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-md bg-inverted px-2.5 py-1.5 text-sm whitespace-nowrap text-inverted"
      :style="{ left: `${Math.min(Math.max(current.x, 44), width - 44)}px`, top: `${current.y - 14}px` }"
      aria-live="polite"
    >
      <strong class="font-semibold">{{ format(current.value) }}</strong> · {{ data[current.index]?.label }}
    </p>
    <table class="sr-only">
      <caption>{{ label }}</caption>
      <tbody>
        <tr v-for="(item, i) in data" :key="i">
          <th scope="row">{{ item.label }}</th>
          <td>{{ item.value === null ? 'aucune note' : format(item.value) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    data: { label: string; value: number | null }[]
    label?: string
    height?: number
    /** Plafond de l'échelle : une note ne dépasse pas 20. */
    max?: number
  }>(),
  { label: 'Moyenne mensuelle', height: 236, max: 20 }
)

const LEFT = 40
const RIGHT = 16
const TOP = 24
const BOTTOM = 36

const numberFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const format = (value: number) => numberFormat.format(value)

// Largeur réelle : les repères restent carrés. Valeur fixe au rendu serveur.
const box = useTemplateRef('box')
const { width: measured } = useElementSize(box)
const width = computed(() => Math.round(measured.value) || 640)

// Échelle calée sur des entiers, à trois traits : bas, milieu, haut.
const scale = computed(() => {
  const values = props.data.flatMap((d) => (d.value === null ? [] : [d.value]))
  let low = Math.max(0, Math.floor(Math.min(...values) - 2))
  const high = Math.min(props.max, Math.ceil(Math.max(...values) + 2))
  if ((high - low) % 2) low = low > 0 ? low - 1 : low + 1
  return { low, high }
})
const ticks = computed(() => [scale.value.high, (scale.value.high + scale.value.low) / 2, scale.value.low])

const x = (i: number) =>
  props.data.length > 1
    ? LEFT + (i * (width.value - LEFT - RIGHT)) / (props.data.length - 1)
    : (LEFT + width.value - RIGHT) / 2
const y = (value: number) =>
  TOP + ((scale.value.high - value) / (scale.value.high - scale.value.low || 1)) * (props.height - TOP - BOTTOM)

const points = computed(() =>
  props.data.flatMap((d, index) => (d.value === null ? [] : [{ index, value: d.value, x: x(index), y: y(d.value) }]))
)
const last = computed(() => points.value.at(-1)!)

// Un mois sans note coupe la ligne : la relier inventerait une valeur.
const path = computed(() =>
  points.value
    .map((p, i) => `${i && points.value[i - 1]?.index === p.index - 1 ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join('')
)

const active = ref<number | null>(null)
const current = computed(() => (active.value === null ? null : points.value[active.value] ?? null))

function onMove(event: PointerEvent) {
  const left = (event.currentTarget as Element).getBoundingClientRect().left
  const at = event.clientX - left
  active.value = points.value.reduce(
    (best, p, i) => (Math.abs(p.x - at) < Math.abs(points.value[best]!.x - at) ? i : best),
    0
  )
}

function step(delta: number) {
  const from = active.value ?? points.value.length - 1 - delta
  active.value = Math.min(Math.max(from + delta, 0), points.value.length - 1)
}
</script>
