import { BaserowPlugin } from '@baserow/modules/core/plugins'
import DatabaseDashboardResourceLinks from '@baserow/modules/database/components/dashboard/DatabaseDashboardResourceLinks'

export class DatabasePlugin extends BaserowPlugin {
  static getType() {
    return 'database'
  }

  getDashboardResourceLinksComponent() {
    return DatabaseDashboardResourceLinks
  }

  getKeyboardShortcuts() {
    const { t } = this.app.$i18n
    const shortcut = (key, ...keys) => ({
      name: t(`databaseShortcuts.${key}`),
      keys,
    })
    return [
      {
        title: t('databaseShortcuts.title'),
        shortcuts: [
          shortcut('go', 'Tab'),
          shortcut('cells', '←', '↑', '→', '↓'),
          shortcut('edit', 'Enter'),
          shortcut('open', 'Space'),
          shortcut('select', 'Shift', '←', '↑', '→', '↓'),
          shortcut('move', 'Alt', '↑', '↓'),
          shortcut('add', 'Shift', 'Enter'),
          shortcut('clear', 'Delete'),
          shortcut('search', 'mod', 'Shift', 'S'),
          shortcut('leave', 'Esc'),
        ],
      },
    ]
  }
}
