<template>
  <div ref="contextButton" class="widget__header-context-menu">
    <ButtonIcon
      :aria-label="$t('action.moreActionsFor', { name: widget.title })"
      :data-testid="`dashboard-widget-context-${widget.id}`"
      icon="iconoir-more-vert"
      type="secondary"
      size="small"
      @click.stop="
        $refs.context.toggle($refs.contextButton, 'bottom', 'right', 8, -8)
      "
    ></ButtonIcon>
    <WidgetContext
      ref="context"
      :widget="widget"
      :dashboard="dashboard"
      :grid-item="gridItem"
      @resize-widget="$emit('resize-widget', $event)"
      @delete-widget="$emit('delete-widget', $event)"
    ></WidgetContext>
  </div>
</template>

<script>
import WidgetContext from '@baserow/modules/dashboard/components/widget/WidgetContext'

export default {
  name: 'WidgetContextMenu',
  components: { WidgetContext },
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
}
</script>
