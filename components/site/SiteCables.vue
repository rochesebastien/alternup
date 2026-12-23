<template>
  <!-- Une scène de câbles (shared/utils/cables.ts). Rendue juste dès le serveur ; la
       boucle d'animation ne tourne que le temps d'un mouvement. -->
  <div ref="stage" class="relative" :style="{ height: `${scene.height}px` }">
    <svg aria-hidden="true" v-bind="overlay" class="overlay">
      <path
        v-for="(cable, i) in scene.cables"
        :key="i"
        :class="`cable-${cable.tone}`"
        :d="frame.ropes[i]?.d"
        :stroke-width="frame.ropes[i]?.width"
        fill="none"
        stroke-linecap="round"
      />
    </svg>
    <svg aria-hidden="true" v-bind="overlay" class="overlay dots">
      <template v-for="(rope, i) in frame.ropes" :key="i">
        <rect v-for="(dot, j) in rope.dots" :key="j" :x="dot[0] - 2.5" :y="dot[1] - 2.5" width="5" height="5" />
      </template>
    </svg>

    <div
      v-for="(node, i) in scene.nodes"
      :key="node.label"
      class="node"
      :class="[`node-${node.kind}`, { 'node-lit': node.icon, 'node-held': held === i }]"
      :style="{
        left: `calc(50% + ${node.x - scene.width / 2}px)`,
        top: `${node.y}px`,
        width: node.width ? `${node.width}px` : undefined,
        height: node.height ? `${node.height}px` : undefined,
        translate: `${frame.offsets[i]?.[0] ?? 0}px ${frame.offsets[i]?.[1] ?? 0}px`
      }"
      @pointerenter="onEnter(i)"
      @pointerdown="onDown(i, $event)"
      @pointermove="onMove(i, $event)"
      @pointerup="onRelease(i)"
      @pointercancel="onRelease(i)"
      @lostpointercapture="onRelease(i)"
    >
      <svg v-if="node.kind === 'cross'" role="img" :aria-label="node.label" viewBox="0 0 24 24" class="size-1/2">
        <path d="M4 4L20 20M20 4L4 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" />
      </svg>
      <template v-else>
        <PixelIcon v-if="node.icon" :name="node.icon" :size="compact ? 22 : 26" />
        {{ node.label }}
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { createCableSim, type CableScene, type CableSim } from '~/shared/utils/cables'

const props = defineProps<{
  scene: CableScene
  compact?: boolean
  /** Onglet affiché : à son ouverture, les éléments arrivent écartés et se remettent en place. */
  active: boolean
}>()

const overlay = {
  width: props.scene.width,
  height: props.scene.height,
  viewBox: `0 0 ${props.scene.width} ${props.scene.height}`,
  style: { marginLeft: `${-props.scene.width / 2}px` }
}

const stage = useTemplateRef<HTMLElement>('stage')
const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
const held = ref(-1)

let sim: CableSim = createCableSim(props.scene, calm.value)
const frame = shallowRef(sim.frame())

let raf = 0
let last = 0
function tick(now: number) {
  const moving = sim.step((now - last) / 1000)
  last = now
  frame.value = sim.frame()
  raf = moving ? requestAnimationFrame(tick) : 0
}
function wake() {
  if (raf) return
  last = performance.now()
  raf = requestAnimationFrame(tick)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))

watch(calm, (reduced) => {
  sim = createCableSim(props.scene, reduced)
  frame.value = sim.frame()
})

watch(() => props.active, (active) => {
  // La scène de l'autre format (mobile ou large) est masquée : rien à animer.
  if (!active || !stage.value?.offsetParent) return
  sim.scatter()
  frame.value = sim.frame()
  wake()
})

let grab = { x: 0, y: 0 }

function onEnter(node: number) {
  sim.shiver(node)
  wake()
}
function onDown(node: number, event: PointerEvent) {
  if (event.button !== 0 || held.value >= 0) return
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  const [x, y] = frame.value.offsets[node] ?? [0, 0]
  grab = { x: event.clientX - x, y: event.clientY - y }
  held.value = node
  sim.hold(node)
  wake()
}
function onMove(node: number, event: PointerEvent) {
  if (held.value !== node || !stage.value) return
  const el = event.currentTarget as HTMLElement
  sim.drag(node, event.clientX - grab.x, event.clientY - grab.y, {
    halfWidth: el.offsetWidth / 2,
    halfHeight: el.offsetHeight / 2,
    viewWidth: stage.value.clientWidth
  })
}
function onRelease(node: number) {
  if (held.value !== node) return
  held.value = -1
  sim.release(node)
}
</script>

<style scoped>
.overlay {
  position: absolute;
  top: 0;
  left: 50%;
  max-width: none;
  overflow: visible;
  pointer-events: none;
}

.cable-cut {
  stroke: #dc2626;
}
.cable-thread {
  stroke: var(--cable);
}
.dots {
  z-index: var(--dots-z);
  fill: var(--cable-dot);
}

.node {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 11px;
  transform: translate(-50%, -50%);
  font-size: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.node-held {
  z-index: 1;
  cursor: grabbing;
}

.node-cross {
  border-radius: 50%;
  background: #dc2626;
}
.node-tool {
  padding: 14px 24px;
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  background: var(--ui-bg-elevated);
}
/* Modules : toujours sur le panneau sombre, quel que soit le thème. */
.node-module {
  border: 1px solid #2a2a28;
  background: #161615;
  color: #9c9c98;
}
.node-lit {
  border-color: #30302e;
  background: #0a0a0a;
  color: #fff;
}

@media (width < 768px) {
  .node {
    gap: 9px;
    font-size: 16px;
  }
  .node-tool {
    padding: 10px 16px;
  }
}
</style>
