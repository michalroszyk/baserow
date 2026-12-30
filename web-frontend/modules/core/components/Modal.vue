<template>
  <Teleport to="body">
    <div
      v-if="open || keepContent"
      v-show="(keepContent && open) || !keepContent"
      ref="modalEl"
      v-bind="$attrs"
      class="modal__wrapper"
      @click="outside($event)"
    >
      <div
        class="modal__box"
        :class="{
          'modal__box--full-height': fullHeight,
          'modal__box--full-max-height': !fullHeight && contentScrollable,
          'modal__box--with-sidebar': sidebar,
          'modal__box--full-screen': fullScreen,
          'modal__box--wide': wide,
          'modal__box--small': small,
          'modal__box--tiny': tiny,
          'modal__box--right': right,
          'modal__box--no-padding': !boxPadding,
        }"
      >
        <template v-if="sidebar">
          <div
            v-if="narrowSidebarOpen"
            class="modal__sidebar-backdrop"
            aria-hidden="true"
            @click="closeNarrowSidebar"
          ></div>
          <div
            v-if="leftSidebar"
            class="modal__box-sidebar modal__box-sidebar--left"
            :class="{
              'modal__box-sidebar--scrollable': leftSidebarScrollable,
              'modal__box-sidebar--open': narrowSidebarOpen,
            }"
            @click="closeNarrowSidebarAfterChoice"
            @keyup.esc="closeNarrowSidebarOnEscape"
          >
            <button
              ref="sidebarClose"
              type="button"
              class="modal__sidebar-close"
              :aria-label="$t('modal.collapseSidebar')"
              @click.stop="closeNarrowSidebar"
            >
              <i class="iconoir-xmark" aria-hidden="true"></i>
            </button>
            <slot name="sidebar"></slot>
          </div>
          <div
            class="modal__box-content"
            :class="{
              'modal__box-content--scrollable': contentScrollable,
              'modal__box-content-no-padding': !contentPadding,
            }"
          >
            <slot name="content"></slot>
            <div class="modal__actions">
              <button
                v-if="closeButton && canClose"
                type="button"
                :title="$t('action.close')"
                class="modal__close"
                :aria-label="$t('action.close')"
                @click="hide()"
              >
                <i class="iconoir-xmark"></i>
              </button>

              <button
                v-if="collapsibleRightSidebar"
                type="button"
                class="modal__collapse"
                :aria-expanded="!sidebarCollapsed"
                :aria-label="
                  sidebarCollapsed
                    ? $t('modal.expandSidebar')
                    : $t('modal.collapseSidebar')
                "
                @click="collapseSidebar"
              >
                <i
                  :class="{
                    'iconoir-fast-arrow-right': !sidebarCollapsed,
                    'iconoir-fast-arrow-left': sidebarCollapsed,
                  }"
                ></i>
              </button>
              <button
                ref="sidebarToggle"
                type="button"
                class="modal__sidebar-toggle"
                :aria-expanded="narrowSidebarOpen"
                :aria-label="$t('modal.expandSidebar')"
                :title="$t('modal.expandSidebar')"
                @click="openNarrowSidebar"
              >
                <i
                  :class="
                    leftSidebar
                      ? 'iconoir-sidebar-expand'
                      : 'iconoir-sidebar-collapse'
                  "
                  aria-hidden="true"
                ></i>
              </button>
              <slot name="actions"></slot>
            </div>
          </div>

          <div
            v-if="rightSidebar"
            class="modal__box-sidebar modal__box-sidebar--right"
            :class="{
              'modal__box-sidebar--scrollable': rightSidebarScrollable,
              'modal__box-sidebar--collapsed': sidebarCollapsed,
              'modal__box-sidebar--open': narrowSidebarOpen,
            }"
            @keyup.esc="closeNarrowSidebarOnEscape"
          >
            <button
              ref="sidebarClose"
              type="button"
              class="modal__sidebar-close"
              :aria-label="$t('modal.collapseSidebar')"
              @click="closeNarrowSidebar"
            >
              <i class="iconoir-xmark" aria-hidden="true"></i>
            </button>
            <slot
              v-if="!sidebarCollapsed || narrowSidebarOpen"
              name="sidebar"
            ></slot>
          </div>
        </template>
        <template v-if="!sidebar">
          <slot></slot>
          <slot name="content"></slot>
          <div class="modal__actions">
            <button
              v-if="closeButton && canClose"
              type="button"
              class="modal__close"
              :aria-label="$t('action.close')"
              @click="hide()"
            >
              <i class="iconoir-xmark"></i>
            </button>
            <slot name="actions"></slot>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>

<script>
import baseModal from '@baserow/modules/core/mixins/baseModal'
import { isolateFormGroup } from '@baserow/modules/core/composables/useFormControl'

export default {
  name: 'Modal',
  mixins: [baseModal],
  inheritAttrs: false,
  props: {
    leftSidebar: {
      type: Boolean,
      default: false,
      required: false,
    },
    rightSidebar: {
      type: Boolean,
      default: false,
      required: false,
    },
    fullScreen: {
      type: Boolean,
      default: false,
      required: false,
    },
    wide: {
      type: Boolean,
      default: false,
      required: false,
    },
    small: {
      type: Boolean,
      default: false,
      required: false,
    },
    tiny: {
      type: Boolean,
      default: false,
      required: false,
    },
    closeButton: {
      type: Boolean,
      default: true,
      required: false,
    },
    fullHeight: {
      type: Boolean,
      default: false,
      required: false,
    },
    leftSidebarScrollable: {
      type: Boolean,
      default: false,
      required: false,
    },
    contentScrollable: {
      type: Boolean,
      default: false,
      required: false,
    },
    contentPadding: {
      type: Boolean,
      default: true,
      required: false,
    },
    rightSidebarScrollable: {
      type: Boolean,
      default: false,
      required: false,
    },
    collapsibleRightSidebar: {
      type: Boolean,
      default: false,
      required: false,
    },
    boxPadding: {
      type: Boolean,
      default: true,
      required: false,
    },
    right: {
      type: Boolean,
      default: false,
      required: false,
    },
    // This flag allow to keep the modal content in case you want it to be available.
    // Useful if you have a form inside the modal that is a sub part of the current
    // form.
    keepContent: {
      type: Boolean,
      default: false,
      required: false,
    },
  },
  setup: isolateFormGroup,
  data() {
    return {
      sidebarCollapsed: false,
      // On a narrow screen the sidebar is behind a button and covers the content when
      // it's open. It's ignored by the styles of a wide screen.
      narrowSidebarOpen: false,
    }
  },
  computed: {
    sidebar() {
      return this.leftSidebar || this.rightSidebar
    },
  },
  methods: {
    collapseSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },
    async openNarrowSidebar() {
      this.narrowSidebarOpen = true
      await this.$nextTick()
      this.$refs.sidebarClose.focus()
    },
    async closeNarrowSidebar() {
      this.narrowSidebarOpen = false
      await this.$nextTick()
      this.$refs.sidebarToggle?.focus()
    },
    closeNarrowSidebarAfterChoice(event) {
      if (this.narrowSidebarOpen && event.target.closest('a, button')) {
        this.closeNarrowSidebar()
      }
    },
    /** The first Escape closes the sidebar, and the next one closes the modal. */
    closeNarrowSidebarOnEscape(event) {
      if (this.narrowSidebarOpen) {
        event.stopPropagation()
        this.closeNarrowSidebar()
      }
    },
  },
}
</script>
