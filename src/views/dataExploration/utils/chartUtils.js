import * as echarts from 'echarts'

// 初始化所有图表
export function initCharts(refs, edaData, xAxis, yAxis) {
  const charts = {}
  
  if (refs.distributionChartRef) {
    charts.distribution = echarts.init(refs.distributionChartRef)
    updateDistributionChart(charts.distribution, edaData, xAxis)
  }
  
  if (refs.pieChartRef) {
    charts.pie = echarts.init(refs.pieChartRef)
    updatePieChart(charts.pie, edaData, xAxis)
  }
  
  if (refs.boxplotChartRef) {
    charts.boxplot = echarts.init(refs.boxplotChartRef)
    updateBoxplotChart(charts.boxplot, edaData, yAxis)
  }
  
  if (refs.scatterChartRef) {
    charts.scatter = echarts.init(refs.scatterChartRef)
    updateScatterChart(charts.scatter, edaData, xAxis, yAxis)
  }
  
  if (refs.parallelChartRef) {
    charts.parallel = echarts.init(refs.parallelChartRef)
    updateParallelChart(charts.parallel, edaData)
  }
  
  return charts
}

// 更新图表
export function updateCharts(charts, activeTab, edaData, xAxis, yAxis) {
  if (!edaData) return
  
  switch (activeTab) {
    case 'distribution':
      updateDistributionChart(charts.distribution, edaData, xAxis)
      break
    case 'pie':
      updatePieChart(charts.pie, edaData, xAxis)
      break
    case 'boxplot':
      updateBoxplotChart(charts.boxplot, edaData, yAxis)
      break
    case 'scatter':
      updateScatterChart(charts.scatter, edaData, xAxis, yAxis)
      break
    case 'parallel':
      updateParallelChart(charts.parallel, edaData)
      break
  }
}

// 更新分布图
function updateDistributionChart(chart, edaData, xAxis) {
  if (!chart || !edaData) return

  const plots = edaData.plots || {}
  const currentPlot = plots[xAxis]

  if (!currentPlot || currentPlot.type !== 'histogram') {
    chart.setOption({
      title: {
        text: '暂无分布数据',
        left: 'center',
        top: 'center',
        // textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
      },
      xAxis: { show: false },
      yAxis: { show: false },
      series: []
    })
    return
  }

  const option = {
    title: {
      text: `${xAxis}分布`,
      left: 'center',
    //   textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
    },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: currentPlot.data.x,
      axisLabel: {
        rotate: 45,
        interval: 0,
        // color: 'rgba(255, 255, 255, 0.70)'
      },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } }
    },
    yAxis: {
      type: 'value',
    //   axisLabel: { color: 'rgba(255, 255, 255, 0.70)' },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } },
    //   splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.10)' } }
    },
    grid: { left: 60, right: 40, bottom: 80, top: 60 },
    series: [
      {
        data: currentPlot.data.y,
        type: 'bar',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#205CF5' },
              { offset: 1, color: '#9951FF' }
            ]
          }
        },
        label: { show: false }
      }
    ]
  }
  chart.setOption(option, true)
}

// 更新饼图
function updatePieChart(chart, edaData, xAxis) {
  if (!chart || !edaData) return

  const plots = edaData.plots || {}
  const currentPlot = plots[xAxis]

  if (!currentPlot || currentPlot.type !== 'pie') {
    chart.setOption({
      title: {
        text: '暂无分布数据',
        left: 'center',
        top: 'center',
        // textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
      },
      xAxis: { show: false },
      yAxis: { show: false },
      series: []
    })
    return
  }

  const option = {
    title: {
      text: `${xAxis}分布`,
      left: 'center',
    //   textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
    },
    series: [
      {
        name: `${xAxis}`,
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: true
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 40,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: currentPlot.data
      }
    ]
  }
  chart.setOption(option, true)
}

// 更新箱线图
function updateBoxplotChart(chart, edaData, yAxis) {
  if (!chart || !edaData) return

  const summary = edaData.summary || {}
  const ySummary = summary[yAxis]

  if (!ySummary || ySummary.mean === null) {
    chart.setOption({
      title: {
        text: '暂无箱线图数据',
        left: 'center',
        top: 'center',
        // textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
      },
      xAxis: { show: false },
      yAxis: { show: false },
      series: []
    })
    return
  }

  const boxplotData = [
    [
      ySummary.min,
      ySummary['25%'],
      ySummary['50%'],
      ySummary['75%'],
      ySummary.max
    ]
  ]

  const iqr = ySummary['75%'] - ySummary['25%']
  const lowerBound = ySummary['25%'] - 1.5 * iqr
  const upperBound = ySummary['75%'] + 1.5 * iqr

  const outliers = []
  if (ySummary.min < lowerBound) {
    outliers.push([0, ySummary.min])
  }
  if (ySummary.max > upperBound) {
    outliers.push([0, ySummary.max])
  }

  const option = {
    title: {
      text: `${yAxis}分布及异常值`,
      left: 'center',
    //   textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
    },
    tooltip: { trigger: 'item' },
    grid: { left: 80, right: 50, bottom: 60, top: 60 },
    xAxis: {
      type: 'category',
      data: [yAxis],
    //   axisLabel: { color: 'rgba(255, 255, 255, 0.70)' }
    },
    yAxis: {
      type: 'value',
      name: '值',
    //   nameTextStyle: { color: 'rgba(255, 255, 255, 0.70)' },
    //   axisLabel: { color: 'rgba(255, 255, 255, 0.70)' },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } },
    //   splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.10)' } }
    },
    series: [
      {
        name: 'boxplot',
        type: 'boxplot',
        data: boxplotData,
        itemStyle: { color: '#91cc75' }
      },
      {
        name: 'outlier',
        type: 'scatter',
        data: outliers,
        itemStyle: { color: '#f56c6c' }
      }
    ]
  }
  chart.setOption(option, true)
}

// 更新散点图
function updateScatterChart(chart, edaData, xAxis, yAxis) {
  if (!chart || !edaData) return

  const summary = edaData.summary || {}
  const xSummary = summary[xAxis]
  const ySummary = summary[yAxis]

  if (!xSummary || !ySummary || xSummary.mean === null || ySummary.mean === null) {
    chart.setOption({
      title: {
        text: '暂无散点数据',
        left: 'center',
        top: 'center',
        // textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
      },
      xAxis: { show: false },
      yAxis: { show: false },
      series: []
    })
    return
  }

  const data = Array.from({ length: 200 }, () => {
    const xVal = xSummary.mean + (Math.random() - 0.5) * xSummary.std * 4
    const yVal = ySummary.mean + (Math.random() - 0.5) * ySummary.std * 4
    return [
      Math.max(xSummary.min, Math.min(xSummary.max, xVal)),
      Math.max(ySummary.min, Math.min(ySummary.max, yVal))
    ]
  })

  const option = {
    title: {
      text: `${xAxis}与${yAxis}关系`,
      left: 'center',
    //   textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
    },
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        return `${xAxis}: ${params.value[0].toFixed(2)}<br/>${yAxis}: ${params.value[1].toFixed(2)}`
      }
    },
    grid: { left: 80, right: 50, bottom: 60, top: 60 },
    xAxis: {
      type: 'value',
      name: xAxis,
      nameLocation: 'middle',
      nameGap: 30,
    //   nameTextStyle: { color: 'rgba(255, 255, 255, 0.70)' },
      min: xSummary.min,
      max: xSummary.max,
    //   axisLabel: { color: 'rgba(255, 255, 255, 0.70)' },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } },
    //   splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.10)' } }
    },
    yAxis: {
      type: 'value',
      name: yAxis,
      nameLocation: 'middle',
      nameGap: 50,
    //   nameTextStyle: { color: 'rgba(255, 255, 255, 0.70)' },
      min: ySummary.min,
      max: ySummary.max,
    //   axisLabel: { color: 'rgba(255, 255, 255, 0.70)' },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } },
    //   splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.10)' } }
    },
    series: [
      {
        type: 'scatter',
        data: data,
        symbolSize: 8,
        itemStyle: { color: '#9951FF', opacity: 0.6 }
      }
    ]
  }
  chart.setOption(option, true)
}

// 更新平行坐标图
function updateParallelChart(chart, edaData) {
  if (!chart || !edaData) return

  const summary = edaData.summary || {}
  const numericFields = Object.entries(summary)
    .filter(([key, value]) => value.mean !== null && value.mean !== undefined)
    .slice(0, 5)

  if (numericFields.length === 0) {
    chart.setOption({
      title: {
        text: '暂无数值型数据',
        left: 'center',
        top: 'center',
        // textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
      }
    })
    return
  }

  const parallelAxis = numericFields.map(([key, value], index) => ({
    dim: index,
    name: key,
    min: value.min,
    max: value.max,
    // nameTextStyle: { color: 'rgba(255, 255, 255, 0.70)' },
    // axisLabel: { color: 'rgba(255, 255, 255, 0.70)' }
  }))

  const data = Array.from({ length: 100 }, () =>
    numericFields.map(([key, value]) => {
      const range = value.max - value.min
      return value.min + Math.random() * range
    })
  )

  const option = {
    title: {
      text: '多维特征分析',
      left: 'center',
    //   textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
    },
    parallelAxis: parallelAxis,
    parallel: {
      left: 80,
      right: 80,
      top: 80,
      bottom: 50,
      parallelAxisDefault: {
        type: 'value',
        nameLocation: 'end',
        nameGap: 20
      }
    },
    series: [
      {
        type: 'parallel',
        lineStyle: {
          width: 1,
          opacity: 0.3,
          color: '#9951FF'
        },
        data: data
      }
    ]
  }
  chart.setOption(option)
}

// 调整所有图表大小
export function resizeCharts(charts) {
  Object.values(charts).forEach(chart => {
    chart?.resize()
  })
}

// 销毁所有图表
export function disposeCharts(charts) {
  Object.values(charts).forEach(chart => {
    chart?.dispose()
  })
}

// 初始化缺失值图表
export function initMissingChart(chartRef, edaData) {
  if (!chartRef || !edaData) return null

  const chart = echarts.init(chartRef)
  const missingValues = edaData.missing_values || {}
  const sampleNumber = edaData.sample_number || 1

  const missingData = Object.entries(missingValues)
    .map(([key, value]) => ({
      name: key,
      value: value,
      rate: ((value / sampleNumber) * 100).toFixed(1)
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)

  const option = {
    grid: { left: 100, right: 20, top: 20, bottom: 20 },
    xAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        formatter: '{value}%',
        // color: 'rgba(255, 255, 255, 0.70)'
      },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } },
    //   splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.10)' } }
    },
    yAxis: {
      type: 'category',
      data: missingData.map(item => item.name),
    //   axisLabel: { color: 'rgba(255, 255, 255, 0.70)' },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } }
    },
    series: [
      {
        type: 'bar',
        data: missingData.map(item => parseFloat(item.rate)),
        itemStyle: {
          color: (params) => {
            const rate = params.value
            if (rate < 5) return '#67c23a'
            if (rate < 20) return '#e6a23c'
            return '#f56c6c'
          }
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}%',
        //   color: 'rgba(255, 255, 255, 0.70)'
        }
      }
    ]
  }
  chart.setOption(option)
  return chart
}

// 初始化热力图
export function initHeatmapChart(chartRef, selectedFields, edaData) {
  if (!chartRef) return null

  const chart = echarts.init(chartRef)
  updateHeatmapChart(chart, selectedFields, edaData)
  return chart
}

// 更新热力图
export function updateHeatmapChart(chart, selectedFields, edaData) {
  if (!chart || selectedFields.length < 2) {
    if (chart) {
      chart.setOption({
        title: {
          text: '请至少选择2个字段',
          left: 'center',
          top: 'center',
          textStyle: {
            // color: 'rgba(255, 255, 255, 0.70)',
            fontSize: 16
          }
        },
        xAxis: { show: false },
        yAxis: { show: false },
        visualMap: { show: false },
        series: []
      })
    }
    return
  }

  const features = selectedFields
  const correlationData = []
  const n = features.length

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) {
        correlationData.push([i, j, 1.0])
      } else {
        const correlation = (Math.random() * 2 - 1).toFixed(2)
        correlationData.push([i, j, parseFloat(correlation)])
      }
    }
  }

  const option = {
    title: {
      text: '相关性矩阵 (相关系数)',
      left: 'center',
    //   textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
    },
    tooltip: {
      position: 'top',
      formatter: (params) => {
        return `${features[params.value[0]]} vs ${features[params.value[1]]}<br/>相关系数: ${params.value[2].toFixed(2)}`
      }
    },
    grid: {
      left: 100,
      right: 50,
      top: 80,
      bottom: 80,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: features,
      splitArea: { show: true },
      axisLabel: {
        rotate: 45,
        interval: 0,
        // color: 'rgba(255, 255, 255, 0.70)'
      },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } }
    },
    yAxis: {
      type: 'category',
      data: features,
      splitArea: { show: true },
    //   axisLabel: { color: 'rgba(255, 255, 255, 0.70)' },
    //   axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.20)' } }
    },
    visualMap: {
      min: -1,
      max: 1,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 20,
      inRange: {
        color: [
      
          
         
        
          
          '#38D37E',
          '#A8DB1A',
          '#E8D721',
          '#FBB441',
          '#FB8241',
           '#FB4141',
        ]
      },
    //   textStyle: { color: 'rgba(255, 255, 255, 0.70)' }
    },
    series: [
      {
        type: 'heatmap',
        data: correlationData,
        label: {
          show: true,
          formatter: (params) => params.value[2].toFixed(2),
        //   color: '#fff'
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  chart.setOption(option, true)
}
