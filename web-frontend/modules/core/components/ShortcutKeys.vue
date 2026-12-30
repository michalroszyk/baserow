<template>
  <span class="shortcut-keys">
    <ClientOnly>
      <kbd v-for="key in names" :key="key">
        <i
          v-if="arrowIcons[key]"
          :class="arrowIcons[key]"
          role="img"
          :aria-label="key"
        ></i>
        <template v-else>{{ key }}</template>
      </kbd>
    </ClientOnly>
  </span>
</template>

<script>
import { isMac } from '@baserow/modules/core/utils/events'

// In the font, the arrows to the side have another shape than the ones up and down.
const ARROW_ICONS = {
  '↑': 'iconoir-arrow-up',
  '→': 'iconoir-arrow-right',
  '↓': 'iconoir-arrow-down',
  '←': 'iconoir-arrow-left',
}

export default {
  name: 'ShortcutKeys',
  props: {
    /** `mod` is the ⌘ key on a Mac and the Ctrl key on other computers. */
    keys: {
      type: Array,
      required: true,
    },
  },
  computed: {
    arrowIcons: () => ARROW_ICONS,
    names() {
      const names = isMac()
        ? { mod: '⌘', Shift: '⇧', Alt: '⌥' }
        : { mod: 'Ctrl' }
      return this.keys.map((key) => names[key] || key)
    },
  },
}
</script>
