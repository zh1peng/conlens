<script setup lang="ts">
import { withBase } from 'vitepress'

// Viewports in the original 5197 × 2980 figure, shared with the overview.
const panels = {
  A: '78 209 1110 976',
  B: '78 1212 1110 890',
  C: '78 2167 1110 720',
  '1': '1354 171 1883 789',
  '2': '1354 971 1883 1701',
  '3': '3384 174 1752 1172',
  '4': '3384 1355 1752 721',
  '5': '3384 2087 1752 825',
}
defineProps<{ panel: keyof typeof panels; alt: string }>()
</script>

<template>
  <div class="workflow-panel">
    <div class="panel-image">
      <svg :viewBox="panels[panel]" role="img" :aria-label="alt">
        <image :href="withBase('/figures/lens-workflow.png')" width="5197" height="2980" />
      </svg>
    </div>
    <div><slot /></div>
  </div>
</template>

<style scoped>
.workflow-panel {
  display: grid;
  align-items: center;
  grid-template-columns: 1.25fr 1fr;
  gap: 2rem;
}

.panel-image {
  overflow: hidden;
  background: white;
  border-radius: 8px;
}

svg {
  display: block;
  width: 100%;
}

.workflow-inputs .workflow-panel {
  display: block;
}

.workflow-inputs .panel-image {
  max-width: 320px;
  margin: 0 auto;
  padding: 6px;
  aspect-ratio: 1.14;
}

@container (max-width: 730px) {
  .workflow-panel {
    display: block;
  }

  .workflow-inputs .panel-image {
    aspect-ratio: auto;
  }
}
</style>
