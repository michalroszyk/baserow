<template>
  <span
    class="move-buttons"
    :class="{ 'move-buttons--inline': inline }"
    @focusout="$event.relatedTarget && stopRestoringFocus()"
  >
    <slot></slot>
    <button
      v-for="direction in visibleDirections"
      :key="direction"
      ref="buttons"
      type="button"
      class="move-buttons__button"
      :class="`move-buttons__button--${direction}`"
      :data-direction="direction"
      :disabled="isDisabled(direction)"
      :tabindex="focusable ? undefined : -1"
      :title="$t(`moveButtons.${direction}`)"
      :aria-label="$t(`moveButtons.${direction}Name`, { name })"
      @mousedown.stop
      @click.stop.prevent="move(direction)"
      @keydown.enter.stop
      @keydown.space.stop
    >
      <i :class="`iconoir-nav-arrow-${direction}`" aria-hidden="true"></i>
    </button>
  </span>
</template>

<script>
import { announce } from '@baserow/modules/core/utils/announce'
import { moveSortableElement } from '@baserow/modules/core/directives/sortable'

/**
 * Small arrows that move an item without dragging it. Wrap the drag handle of a
 * `v-sortable` item with this component and the arrows call the same update function
 * as the drag does. Items that aren't sortable by that directive listen to `move`.
 *
 * The arrows show when the item is hovered or when they have keyboard focus.
 */
export default {
  name: 'MoveButtons',
  props: {
    /** The name of the item, so that a screen reader can say what is moved. */
    name: {
      type: String,
      required: true,
    },
    first: {
      type: Boolean,
      required: false,
      default: false,
    },
    last: {
      type: Boolean,
      required: false,
      default: false,
    },
    /** False if the item can already be moved with a keyboard shortcut. */
    focusable: {
      type: Boolean,
      required: false,
      default: true,
    },
    /** Next to each other instead of above and below the drag handle. */
    inline: {
      type: Boolean,
      required: false,
      default: false,
    },
    /** The possible moves, only needed if the item doesn't use `first` and `last`. */
    directions: {
      type: Array,
      required: false,
      default: null,
    },
  },
  emits: ['move'],
  computed: {
    visibleDirections() {
      const sideways = ['left', 'right'].filter((direction) =>
        this.directions?.includes(direction)
      )
      return ['up', 'down', ...sideways]
    },
  },
  beforeUnmount() {
    this.stopRestoringFocus()
  },
  methods: {
    isDisabled(direction) {
      if (this.directions) {
        return !this.directions.includes(direction)
      }
      return direction === 'up' ? this.first : this.last
    },
    async move(direction) {
      const item = this.$el.closest('[data-sortable-item]')
      if (item) {
        moveSortableElement(item, direction === 'up' ? -1 : 1)
      }
      this.$emit('move', direction)
      announce(this.$t(`moveButtons.${direction}Done`, { name: this.name }))
      await this.$nextTick()
      this.keepFocus(direction)
      this.restoreFocus(direction)
    },
    /**
     * Some lists only change after they saved the new order. The focus is then lost
     * without an event, so this checks it for one second.
     */
    restoreFocus(direction) {
      this.stopRestoringFocus()
      let checks = 10
      this.restoreInterval = setInterval(() => {
        const active = document.activeElement
        if (active === document.body || active?.disabled) {
          this.keepFocus(direction)
        }
        if (--checks === 0) {
          this.stopRestoringFocus()
        }
      }, 100)
    },
    stopRestoringFocus() {
      clearInterval(this.restoreInterval)
    },
    /**
     * The browser drops the focus when an element gets another place in the list, or
     * when the button is disabled because the item reached the end.
     */
    keepFocus(direction) {
      const buttons = this.$refs.buttons || []
      const target =
        buttons.find((b) => b.dataset.direction === direction && !b.disabled) ||
        buttons.find((b) => !b.disabled)
      target?.focus()
    },
  },
}
</script>
