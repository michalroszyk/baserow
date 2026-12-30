import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ChartTable from '@baserow_premium/components/ChartTable'

const table = (data) =>
  mount(ChartTable, {
    props: { data, title: 'Products', descriptionId: 'description' },
    global: { mocks: { $t: (key) => key } },
  })

describe('ChartTable', () => {
  test('shows the data of the chart with headers for a screen reader', () => {
    const wrapper = table({
      labels: ['Food', 'Drinks'],
      datasets: [{ label: 'Count', data: [1200, null] }],
    })

    expect(wrapper.attributes('aria-label')).toBe('Products')
    expect(wrapper.find('table').attributes('aria-describedby')).toBe(
      'description'
    )
    expect(wrapper.findAll('th[scope=col]').map((th) => th.text())).toEqual([
      'Count',
    ])
    expect(wrapper.findAll('th[scope=row]').map((th) => th.text())).toEqual([
      'Food',
      'Drinks',
    ])
    expect(wrapper.findAll('tbody td').map((td) => td.text())).toEqual([
      (1200).toLocaleString(),
      '',
    ])
  })

  test('leaves out the labels of a chart that has no groups', () => {
    const wrapper = table({ labels: [''], datasets: [{ data: ['19'] }] })

    expect(wrapper.findAll('th[scope=row]')).toHaveLength(0)
    expect(wrapper.find('th[scope=col]').text()).toBe('chart.value')
    expect(wrapper.find('tbody td').text()).toBe('19')
  })
})
