<template>
  <div class="dashboard-chart-widget">
    <template v-if="!isDataLoading">
      <ChartTable
        v-if="showAsTable"
        :data="chartData"
        :title="widget.title"
        :description-id="descriptionId"
      />
      <div
        v-else
        class="dashboard-chart-widget__content widget__content"
        :class="{ 'loading-spinner': isChartLoading }"
      >
        <div
          class="dashboard-chart-widget__chart"
          :class="{
            'dashboard-chart-widget__chart--hidden': isChartLoading,
          }"
        >
          <Chart
            v-if="chartReady"
            :key="dataSource?.id"
            :data="chartData"
            :title="widget.title"
            :description-id="descriptionId"
            @rendered="chartRendered = true"
          >
          </Chart>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import Chart from '@baserow_premium/components/Chart'
import ChartTable from '@baserow_premium/components/ChartTable'
import { getDashboardChartData } from '@baserow_premium/dashboard/chartData'

export default {
  name: 'ChartWidget',
  components: { Chart, ChartTable },
  data() {
    return {
      chartRendered: false,
    }
  },
  props: {
    widget: {
      type: Object,
      required: true,
    },
    storePrefix: {
      type: String,
      required: false,
      default: '',
    },
    loading: {
      type: Boolean,
      required: false,
      default: false,
    },
    showAsTable: {
      type: Boolean,
      required: false,
      default: false,
    },
    /** The id of the element with the description of the widget. */
    descriptionId: {
      type: String,
      required: false,
      default: undefined,
    },
  },
  computed: {
    dataSource() {
      return this.$store.getters[
        `${this.storePrefix}dashboardApplication/getDataSourceById`
      ](this.widget.data_source_id)
    },
    dataForDataSource() {
      return this.$store.getters[
        `${this.storePrefix}dashboardApplication/getDataForDataSource`
      ](this.dataSource?.id)
    },
    chartReady() {
      return Boolean(this.dataSource && this.dataForDataSource)
    },
    isDataLoading() {
      return this.loading || !this.chartReady
    },
    isChartLoading() {
      return !this.chartRendered
    },
    chartData() {
      return getDashboardChartData({
        dataSource: this.dataSource || {},
        dataSourceData: this.dataForDataSource,
        seriesConfig: this.widget.series_config || [],
        $registry: this.$registry,
        $t: (...args) => this.$t(...args),
      })
    },
  },
  watch: {
    // The chart is rendered again when going back to it.
    showAsTable() {
      this.chartRendered = false
    },
    'dataSource.id'() {
      this.chartRendered = false
    },
  },
}
</script>
