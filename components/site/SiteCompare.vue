<template>
  <!-- « Sans / Avec Alternup » : un interrupteur, deux scènes de câbles. Les deux
       panneaux sont superposés pour que la hauteur ne change pas. -->
  <section class="compare" :data-tab="tab">
    <div data-reveal class="grid items-center px-5">
      <h2 class="title t-section" :class="{ off: tab !== 0 }">Le suivi est éparpillé entre trois outils</h2>
      <h2 class="title t-section text-white" :class="{ off: tab !== 1 }">Alternup relie tout votre suivi</h2>
    </div>

    <div data-reveal class="bar" role="tablist" aria-label="Comparer le suivi" @keydown.left.prevent="toggle" @keydown.right.prevent="toggle">
      <span class="thumb" aria-hidden="true" />
      <button
        v-for="(label, i) in ['Sans Alternup', 'Avec Alternup']"
        :id="`compare-tab-${i}`"
        :key="label"
        ref="tabs"
        type="button"
        role="tab"
        class="tab"
        :aria-selected="tab === i"
        :aria-controls="`compare-panel-${i}`"
        :tabindex="tab === i ? 0 : -1"
        @click="tab = i"
      >
        {{ label }}
      </button>
    </div>

    <div data-reveal class="mt-3 grid md:mt-4">
      <div
        v-for="(scene, i) in scenes"
        :id="`compare-panel-${i}`"
        :key="i"
        role="tabpanel"
        :aria-labelledby="`compare-tab-${i}`"
        class="panel min-w-0"
        :class="{ off: tab !== i }"
      >
        <SiteCables :scene="scene.wide" :active="tab === i" class="max-md:hidden" />
        <SiteCables :scene="scene.compact" :active="tab === i" compact class="md:hidden" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { withScene, withoutScene } from '~/shared/utils/cables'

const scenes = [withoutScene, withScene].map((build) => ({ wide: build(false), compact: build(true) }))

const tab = ref(0)
const tabs = useTemplateRef<HTMLButtonElement[]>('tabs')

function toggle() {
  tab.value = 1 - tab.value
  tabs.value?.[tab.value]?.focus()
}
</script>

<style scoped>
.compare {
  --cable: #b0b0ab;
  --cable-dot: var(--ui-text);
  --dots-z: 0;
  position: relative;
  overflow: hidden;
  padding-top: clamp(64px, 7.8vw, 112px);
  border-bottom: 1px solid var(--ui-border);
  background: var(--ui-bg-muted);
  text-align: center;
  transition: background-color 0.45s;
}
.compare[data-tab='1'] {
  background: #161615;
}
/* Les câbles prennent leur couleur du panneau, pas de l'onglet : pas de saut de
   teinte pendant le fondu. */
.dark .compare,
.panel:last-child {
  --cable: #5a5a57;
}
.panel:last-child {
  --cable-dot: #fff;
  --dots-z: 1;
  --pxi-k: #fff;
  --pxi-w: #2b2b29;
  --pxi-g: #6b6b6a;
}

.title,
.panel {
  grid-area: 1 / 1;
  transition: opacity 0.35s, visibility 0.35s;
}
.title {
  max-width: 860px;
  font-size: clamp(34px, 4vw, 56px);
  margin: 0 auto;
}
.off {
  opacity: 0;
  visibility: hidden;
}

.bar {
  position: relative;
  z-index: 3;
  display: inline-flex;
  margin-top: 32px;
  padding: 4px;
  border: 1px solid var(--ui-border-accented);
  border-radius: 10px;
  background: var(--ui-bg);
  transition: background-color 0.45s, border-color 0.45s;
}
.compare[data-tab='1'] .bar {
  border-color: #3a3a38;
  background: #0c0c0d;
}
.thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  width: calc(50% - 4px);
  height: 44px;
  border-radius: 6px;
  background: var(--ui-text);
  transition: translate 0.35s cubic-bezier(0.3, 1.3, 0.5, 1), background-color 0.35s;
}
.compare[data-tab='1'] .thumb {
  translate: 100% 0;
  background: var(--ui-primary);
}
.tab {
  position: relative;
  width: 148px;
  height: 44px;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 500;
  color: var(--ui-text-muted);
  transition: color 0.25s;
}
.tab[aria-selected='true'] {
  color: var(--ui-text-inverted);
}
.compare[data-tab='1'] .tab {
  color: #ababa8;
}
.compare[data-tab='1'] .tab[aria-selected='true'] {
  color: var(--px-ink);
}
.tab:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 6px;
}

@media (width >= 768px) {
  .tab {
    width: 168px;
    font-size: 16px;
  }
}
</style>
