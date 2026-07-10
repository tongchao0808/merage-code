export function useChartOptions() {
  const getROCOption = (selectedModel) => {
    // selectedModel.chartData.roc_curve= { //roc_curve表的数据
    //                     "fpr": [
    //                         0.0,
    //                         0.0,
    //                         0.0,
    //                         0.0,
    //                         0.0,
    //                         0.0,
    //                         0.08333333333333333,
    //                         0.11666666666666667,
    //                         0.16666666666666666,
    //                         0.2,
    //                         0.25,
    //                         1.0
    //                     ],
    //                     "tpr": [
    //                         0.0,
    //                         0.5333333333333333,
    //                         0.6666666666666666,
    //                         0.7666666666666667,
    //                         0.8333333333333334,
    //                         1.0,
    //                         1.0,
    //                         1.0,
    //                         1.0,
    //                         1.0,
    //                         1.0,
    //                         1.0
    //                     ],
    //                     "average": "micro"
    //                 }
    if (selectedModel?.chartData?.roc_curve) {
      const rocCurve = selectedModel.chartData.roc_curve
      const rocData = rocCurve.fpr.map((fpr, index) => [fpr, rocCurve.tpr[index]])
      const aucValue = selectedModel.metrics?.roc_auc || 0.88
      
      return {
        title: {
          text: 'ROC Curve',
          left: 'center',
          top: 20,
          // textStyle: { color: '#fff' }
        },
        tooltip: {
          trigger: 'axis',
        //   backgroundColor: 'rgba(52, 16, 159, 0.9)',
        //   borderColor: '#BDACFF',
          // textStyle: { color: '#fff' }
        },
        grid: {
          left: '10%',
          right: '10%',
          bottom: '15%',
          top: '15%'
        },
        xAxis: {
          type: 'value',
          name: 'False Positive Rate',
          nameLocation: 'middle',
          nameGap: 30,
          min: 0,
          max: 1,
          // nameTextStyle: { color: '#fff' },
          // axisLabel: { color: '#fff' },
          // axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } },
          // splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }
        },
        yAxis: {
          type: 'value',
          name: 'True Positive Rate',
          nameLocation: 'middle',
          nameGap: 40,
          min: 0,
          max: 1,
          // nameTextStyle: { color: '#fff' },
          // axisLabel: { color: '#fff' },
          // axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } },
          // splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }
        },
        series: [
          {
            name: `Classifier (AUC = ${aucValue.toFixed(2)})`,
            type: 'line',
            data: rocData,
            smooth: true,
            lineStyle: { color: '#31BAFF', width: 2 },
            itemStyle: { color: '#31BAFF' },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 1, y2: 1,
                colorStops: [
                  { offset: 0.1805, color: 'rgba(49, 186, 255, 0.40)' },
                  { offset: 0.8807, color: 'rgba(49, 186, 255, 0.00)' }
                ]
              }
            }
          },
          {
            name: 'Chance level (AUC = 0.5)',
            type: 'line',
            data: [[0, 0], [1, 1]],
            lineStyle: { type: 'dashed', color: '#999', width: 2 },
            itemStyle: { color: '#999' }
          }
        ],
        legend: {
          data: [`Classifier (AUC = ${aucValue.toFixed(2)})`, 'Chance level (AUC = 0.5)'],
          bottom: 10,
          // textStyle: { color: '#fff' }
        }
      }
    }
    
    return getEmptyChartOption('ROC Curve')
  }

  const getFeatureImportanceOption = (selectedModel) => {
    if (selectedModel?.chartData?.feature_importance) {
      const featureImportance = selectedModel.chartData.feature_importance
      const features = featureImportance.features || []
      const importance = featureImportance.importance || []
      
      return {
        title: {
          text: '特征重要性分析',
          left: 'center',
          top: 20,
          // textStyle: { color: '#fff' }
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
        //   backgroundColor: 'rgba(52, 16, 159, 0.9)',
        //   borderColor: '#BDACFF',
          // textStyle: { color: '#fff' }
        },
        grid: {
          left: '15%',
          right: '10%',
          bottom: '10%',
          top: '15%'
        },
        xAxis: {
          type: 'value',
          // axisLabel: { color: '#fff' },
          // axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } },
          // splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }
        },
        yAxis: {
          type: 'category',
          data: features.slice().reverse(),
          // axisLabel: { color: '#fff' },
          // axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } }
        },
        series: [
          {
            type: 'bar',
            data: importance.slice().reverse(),
            barWidth: '60%'
          }
        ]
      }
    }
    
    return getEmptyChartOption('特征重要性分析')
  }

  const getConfusionMatrixOption = (selectedModel) => {
    if (selectedModel?.chartData?.confusion_matrix) {
      const confusionMatrix = selectedModel.chartData.confusion_matrix
      const classes = confusionMatrix.labels || []
      const matrix = confusionMatrix.matrix || []
      
      const matrixData = []
      for (let i = 0; i < classes.length; i++) {
        for (let j = 0; j < classes.length; j++) {
          matrixData.push([j, i, matrix[i][j]])
        }
      }
      
      return {
        title: {
          text: 'Confusion Matrix',
          left: 'center',
          top: 20,
          // textStyle: { color: '#fff' }
        },
        tooltip: {
          position: 'top',
          formatter: (params) => {
            return `${classes[params.data[1]]} → ${classes[params.data[0]]}: ${params.data[2]}`
          },
        //   backgroundColor: 'rgba(52, 16, 159, 0.9)',
        //   borderColor: '#BDACFF',
          // textStyle: { color: '#fff' }
        },
        grid: {
          left: '15%',
          right: '15%',
          bottom: '15%',
          top: '15%'
        },
        xAxis: {
          type: 'category',
          data: classes,
          splitArea: { show: true },
          // axisLabel: { rotate: 45, color: '#fff' },
          axisLabel: { rotate: 45 },
          // axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } }
        },
        yAxis: {
          type: 'category',
          data: classes,
          splitArea: { show: true },
          name: 'Truth label',
          nameLocation: 'middle',
          nameGap: 50,
          // nameTextStyle: { color: '#fff' },
          // axisLabel: { color: '#fff' },
          // axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } }
        },
        visualMap: {
          min: 0,
          max: Math.max(...matrix.flat()),
          calculable: true,
          orient: 'vertical',
          right: '5%',
          top: 'center',
          inRange: {
            color: ['rgba(85, 32, 245, 0.1)', '#4D6DE4']
          }
        },
        series: [
          {
            type: 'heatmap',
            data: matrixData,
            label: {
              show: true,
              formatter: (params) => params.data[2]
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
    }
    
    return getEmptyChartOption('Confusion Matrix')
  }

  const getEmptyChartOption = (title) => {
    return {
      title: {
        text: title,
        left: 'center',
        top: 20,
        // textStyle: { color: '#fff' }
      },
      graphic: {
        type: 'text',
        left: 'center',
        top: 'middle',
        style: {
          text: '暂无数据',
          fontSize: 16,
          // fill: '#fff'
        }
      }
    }
  }

  return {
    getROCOption,
    getFeatureImportanceOption,
    getConfusionMatrixOption
  }
}
