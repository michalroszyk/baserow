<template>
  <div
    class="collapsible-panel"
    :class="[
      `collapsible-panel--${side}`,
      { 'collapsible-panel--open': isOpen },
    ]"
    @keydown.esc="isOpen && close()"
  >
    <button
      ref="toggle"
      type="button"
      class="collapsible-panel__toggle"
      :aria-expanded="isOpen"
      :aria-label="label"
      :title="label"
      @click="open"
    >
      <i
        :class="
          side === 'left'
            ? 'iconoir-sidebar-expand'
            : 'iconoir-sidebar-collapse'
        "
        aria-hidden="true"
      ></i>
    </button>
    <div
      v-if="isOpen"
      class="collapsible-panel__backdrop"
      aria-hidden="true"
      @click="close"
    ></div>
    <div v-bind="$attrs" class="collapsible-panel__content">
      <button
        ref="close"
        type="button"
        class="collapsible-panel__close"
        :aria-label="$t('action.close')"
        :title="$t('action.close')"
        @click="close"
      >
        <i class="iconoir-xmark" aria-hidden="true"></i>
      </button>
      <slot></slot>
    </div>
  </div>
</template>

<script>
/**
 * A panel next to the main content. On a narrow screen, or when the page is zoomed in,
 * the panel moves behind a button so that the content gets the full width. On a wide
 * screen only the panel is visible, exactly like it would be without this component.
 * The breakpoint is `$collapsible-panel-breakpoint`.
 */
export default {
  name: 'CollapsiblePanel',
  inheritAttrs: false,
  props: {
    side: {
      type: String,
      required: false,
      default: 'right',
      validator: (value) => ['left', 'right'].includes(value),
    },
    /** What the button opens, for example "Show fields". */
    label: {
      type: String,
      required: true,
    },
    /** The panel opens when this value changes into something that isn't empty. */
    openOn: {
      type: [String, Number],
      required: false,
      default: null,
    },
  },
  data() {
    return {
      isOpen: false,
    }
  },
  watch: {
    openOn: {
      immediate: true,
      handler(value) {
        this.isOpen = Boolean(value)
      },
    },
  },
  methods: {
    async open() {
      this.isOpen = true
      await this.$nextTick()
      this.$refs.close.focus()
    },
    async close() {
      this.isOpen = false
      await this.$nextTick()
      this.$refs.toggle.focus()
    },
  },
}
</script>
