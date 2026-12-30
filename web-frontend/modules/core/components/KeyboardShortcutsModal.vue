<template>
  <Modal ref="modal" small>
    <h2 class="box__title">{{ $t('keyboardShortcutsModal.title') }}</h2>
    <section
      v-for="(group, index) in groups"
      :key="index"
      class="keyboard-shortcuts"
    >
      <h3 class="keyboard-shortcuts__title">{{ group.title }}</h3>
      <dl class="keyboard-shortcuts__list">
        <div
          v-for="shortcut in group.shortcuts"
          :key="shortcut.name"
          class="keyboard-shortcuts__item"
        >
          <dt>{{ shortcut.name }}</dt>
          <dd><ShortcutKeys :keys="shortcut.keys" /></dd>
        </div>
      </dl>
    </section>
  </Modal>
</template>

<script>
import modal from '@baserow/modules/core/mixins/modal'
import ShortcutKeys from '@baserow/modules/core/components/ShortcutKeys'

export default {
  name: 'KeyboardShortcutsModal',
  components: { ShortcutKeys },
  mixins: [modal],
  props: {
    workspace: {
      type: Object,
      required: true,
    },
  },
  computed: {
    groups() {
      const groups = Object.values(this.$registry.getAll('plugin')).flatMap(
        (plugin) => plugin.getKeyboardShortcuts(this.workspace)
      )
      const general = {
        title: this.$t('keyboardShortcutsModal.general'),
        shortcuts: [
          {
            name: this.$t('keyboardShortcutsModal.search'),
            keys: ['mod', 'K'],
          },
          // Shortcuts without a title of their own.
          ...groups.filter((g) => !g.title).flatMap((g) => g.shortcuts),
          { name: this.$t('keyboardShortcutsModal.undo'), keys: ['mod', 'Z'] },
          {
            name: this.$t('keyboardShortcutsModal.redo'),
            keys: ['mod', 'Shift', 'Z'],
          },
        ],
      }
      return [general, ...groups.filter((g) => g.title)]
    },
  },
}
</script>
