<template>
  <div class="chart-table" tabindex="0" role="region" :aria-label="title">
    <table class="chart-table__table" :aria-describedby="descriptionId">
      <thead>
        <tr>
          <td v-if="hasLabels" class="chart-table__cell"></td>
          <th
            v-for="(dataset, index) in data.datasets"
            :key="index"
            scope="col"
            class="chart-table__cell chart-table__cell--value"
          >
            {{ dataset.label || $t('chart.value') }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(label, row) in data.labels" :key="row">
          <th
            v-if="hasLabels"
            scope="row"
            class="chart-table__cell chart-table__cell--label"
          >
            {{ label }}
          </th>
          <td
            v-for="(dataset, index) in data.datasets"
            :key="index"
            class="chart-table__cell chart-table__cell--value"
          >
            {{ formatValue(dataset.data[row]) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
/** The same data as the chart, readable without seeing colors or using a mouse. */
export default {
  name: 'ChartTable',
  props: {
    /** The chart.js data, so with `labels` and `datasets`. */
    data: {
      type: Object,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    descriptionId: {
      type: String,
      required: false,
      default: undefined,
    },
  },
  computed: {
    /** A chart without a group by has one label that is empty. */
    hasLabels() {
      return (this.data.labels || []).some((label) => label !== '')
    },
  },
  methods: {
    formatValue(value) {
      if (value === null || value === undefined) {
        return ''
      }
      const number = Number(value)
      return Number.isNaN(number) ? value : number.toLocaleString()
    },
  },
}
</script>
