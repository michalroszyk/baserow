<template>
  <div>
    <h2 class="box__title">{{ $t('themeSettings.titleOverview') }}</h2>
    <ThemeProvider class="theme-settings">
      <Tabs>
        <Tab
          v-for="themeConfigBlock in themeConfigBlocks"
          :key="themeConfigBlock.getType()"
          :title="themeConfigBlock.label"
        >
          <div class="padding-top-2">
            <Alert
              v-if="getContrastHints(themeConfigBlock).length > 0"
              type="info-neutral"
              class="accessibility-hint margin-bottom-2"
            >
              <template #title>{{
                $t('themeConfigBlockType.contrastHintTitle')
              }}</template>
              <p
                v-for="hint in getContrastHints(themeConfigBlock)"
                :key="hint"
                class="theme-settings__hint"
              >
                {{ hint }}
              </p>
              <p class="theme-settings__hint">
                {{ $t('themeConfigBlockType.contrastHintRecommendation') }}
              </p>
            </Alert>
            <ThemeConfigBlock
              ref="themeConfigBlocks"
              :default-values="builder.theme"
              :theme-config-block-type="themeConfigBlock"
              @values-changed="update($event)"
            />
          </div>
        </Tab>
      </Tabs>
    </ThemeProvider>
  </div>
</template>

<script>
import ThemeProvider from '@baserow/modules/builder/components/theme/ThemeProvider'
import ThemeConfigBlock from '@baserow/modules/builder/components/theme/ThemeConfigBlock'

import { ThemeConfigBlockType } from '@baserow/modules/builder/themeConfigBlockTypes'
import { mapActions } from 'vuex'
import { notifyIf } from '@baserow/modules/core/utils/error'
import _ from 'lodash'

export default {
  name: 'ThemeSettings',
  components: { ThemeProvider, ThemeConfigBlock },
  provide() {
    return { builder: this.builder, mode: 'edit' }
  },
  props: {
    builder: {
      type: Object,
      required: true,
    },
  },
  computed: {
    themeConfigBlocks() {
      return this.$registry.getOrderedList('themeConfigBlock')
    },
    colorVariables() {
      return ThemeConfigBlockType.getAllColorVariables(
        this.themeConfigBlocks,
        this.builder.theme
      )
    },
  },
  methods: {
    getContrastHints(themeConfigBlock) {
      return themeConfigBlock.getContrastHints(
        this.builder.theme,
        this.colorVariables
      )
    },
    ...mapActions({
      setThemeProperty: 'theme/setProperty',
    }),
    async update(newValues) {
      const differences = Object.fromEntries(
        Object.entries(newValues).filter(
          ([key, value]) => !_.isEqual(value, this.builder.theme[key])
        )
      )
      try {
        await Promise.all(
          Object.entries(differences).map(([key, value]) =>
            this.setThemeProperty({ builder: this.builder, key, value })
          )
        )
      } catch (error) {
        this.$refs.themeConfigBlocks.forEach((themeConfigBlock) =>
          themeConfigBlock.reset()
        )
        notifyIf(error, 'application')
      }
    },
  },
}
</script>
