<template>
  <Context ref="context" overflow-scroll max-height-if-outside-viewport>
    <ul class="context__menu">
      <li v-if="canAddFilter" class="context__menu-item">
        <a
          class="context__menu-item-link"
          :class="{ disabled: isCreatingWidget }"
          :aria-disabled="isCreatingWidget"
          role="button"
          tabindex="0"
          @click="addFilter()"
          @keydown.enter.prevent="addFilter()"
        >
          <i class="context__menu-item-icon iconoir-filter"></i>
          {{ $t('widgetContext.addFilter') }}
        </a>
      </li>
      <li
        v-for="(size, index) in sizes"
        :key="size.name"
        class="context__menu-item"
        :class="{
          'context__menu-item--with-separator': index === 0 && canAddFilter,
        }"
      >
        <a
          class="context__menu-item-link"
          :class="{ active: size.active }"
          role="button"
          tabindex="0"
          :aria-pressed="size.active"
          @click="resize(size.width)"
          @keydown.enter.prevent="resize(size.width)"
        >
          <i class="context__menu-item-icon" :class="size.icon"></i>
          {{ $t(`widgetContext.${size.name}`) }}
          <i
            v-if="size.active"
            class="context__menu-active-icon iconoir-check"
          ></i>
        </a>
      </li>
      <li
        v-if="canBeDeleted"
        class="context__menu-item"
        :class="{ 'context__menu-item--with-separator': sizes.length > 0 }"
      >
        <a
          class="context__menu-item-link context__menu-item-link--delete"
          @click="deleteWidget()"
        >
          <i class="context__menu-item-icon iconoir-bin"></i>
          {{ $t('widgetContext.delete') }}
        </a>
      </li>
    </ul>
  </Context>
</template>

<script>
import { inject } from 'vue'
import context from '@baserow/modules/core/mixins/context'
import { notifyIf } from '@baserow/modules/core/utils/error'
import { getWidgetGridItemConstraints } from '@baserow/modules/dashboard/utils/widgetGridLayout'

export default {
  name: 'WidgetContext',
  mixins: [context],
  inject: {
    widgetCreation: { from: 'dashboardWidgetCreation', default: null },
    createDashboardWidget: { default: null },
  },
  props: {
    dashboard: {
      type: Object,
      required: true,
    },
    widget: {
      type: Object,
      required: true,
    },
    gridItem: {
      type: Object,
      required: false,
      default: null,
    },
  },
  emits: ['delete-widget', 'resize-widget'],
  setup() {
    return { storePrefix: inject('storePrefix', '') }
  },
  computed: {
    prefix() {
      return this.storePrefix?.value ?? this.storePrefix ?? ''
    },
    isCreatingWidget() {
      return this.widgetCreation?.loading ?? false
    },
    /** Fixed widths, for people who can't drag the corner of the widget. */
    sizes() {
      if (
        !this.gridItem ||
        !this.$hasPermission(
          'dashboard.update_widget_layout',
          this.dashboard,
          this.dashboard.workspace.id
        )
      ) {
        return []
      }
      const { minW, maxW } = getWidgetGridItemConstraints(
        this.widget,
        this.gridItem
      )
      return [
        { name: 'small', width: 2, icon: 'iconoir-view-columns-3' },
        { name: 'medium', width: 3, icon: 'iconoir-view-columns-2' },
        { name: 'wide', width: 6, icon: 'iconoir-square' },
      ]
        .filter(({ width }) => width >= minW && width <= maxW)
        .map((size) => ({ ...size, active: size.width === this.gridItem.w }))
    },
    /** Display widgets showing a table can get a filter of their own. */
    canAddFilter() {
      const type = this.$registry.get('dashboardWidget', this.widget.type)
      if (
        !this.createDashboardWidget ||
        !type.isDisplayWidget ||
        !this.$hasPermission(
          'dashboard.create_widget',
          this.dashboard,
          this.dashboard.workspace.id
        )
      ) {
        return false
      }
      return Boolean(this.tableId)
    },
    tableId() {
      const type = this.$registry.get('dashboardWidget', this.widget.type)
      if (!type.isDisplayWidget) return null
      return (
        this.$store.getters[
          `${this.prefix}dashboardApplication/getDataSourceById`
        ](type.getDataSourceId(this.widget))?.table_id || null
      )
    },
    canBeDeleted() {
      return this.$hasPermission(
        'dashboard.widget.delete',
        this.widget,
        this.dashboard.workspace.id
      )
    },
  },
  methods: {
    /** Create a filter of this widget's table, applied to this widget. */
    async addFilter() {
      if (!this.canAddFilter || this.isCreatingWidget) return
      this.hide()
      try {
        await this.createDashboardWidget({
          type: 'text_filter',
          params: {
            target_filters: [
              {
                target_widget_id: this.widget.id,
                enabled: true,
                empty_behavior: 'apply_nothing',
                group: { filter_type: 'AND', filters: [], filter_groups: [] },
              },
            ],
          },
        })
      } catch (error) {
        notifyIf(error, 'dashboard')
      }
    },
    resize(width) {
      this.hide()
      if (width !== this.gridItem.w) {
        this.$emit('resize-widget', width)
      }
    },
    deleteWidget() {
      this.$emit('delete-widget', this.widget.id)
      if (this.$refs.context) {
        this.hide()
      }
    },
  },
}
</script>
