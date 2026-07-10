import zqlIco from '@/assets/images/zql_ico.svg'
import jqlIco from '@/assets/images/jql_ico.svg'
import zhlIco from '@/assets/images/zhl_ico.svg'
import f1fsIco from '@/assets/images/f1fs_ico.svg'
import acuzIco from '@/assets/images/acuz_ico.svg'

export function useModelMetrics() {
  const getClassificationMetrics = (metrics) => {
    return [
      { 
        key: 'accuracy', 
        label: '准确率', 
        value: metrics.accuracy ? `${(metrics.accuracy * 100).toFixed(1)}%` : '/',
        icon: zqlIco
      },
      { 
        key: 'precision', 
        label: '精确率', 
        value: metrics.precision ? `${(metrics.precision * 100).toFixed(1)}%` : '/',
        icon: jqlIco
      },
      { 
        key: 'recall', 
        label: '召回率', 
        value: metrics.recall ? `${(metrics.recall * 100).toFixed(1)}%` : '/',
        icon: zhlIco
      },
      { 
        key: 'f1', 
        label: 'F1分数', 
        value: metrics.f1 ? metrics.f1.toFixed(3) : (metrics.f1_score ? metrics.f1_score.toFixed(3) : '/'),
        icon: f1fsIco
      },
      { 
        key: 'auc', 
        label: 'AUC值', 
        value: metrics.roc_auc ? metrics.roc_auc.toFixed(3) : (metrics.auc ? metrics.auc.toFixed(3) : '/'),
        icon: acuzIco
      }
    ]
  }

  const getRegressionMetrics = (metrics) => {
    return [
      { key: 'mae', label: 'MAE', value: metrics.mae ? metrics.mae.toFixed(3) : '/', icon: '' },
      { key: 'mse', label: 'MSE', value: metrics.mse ? metrics.mse.toFixed(3) : '/', icon: '' },
      { key: 'rmse', label: 'RMSE', value: metrics.rmse ? metrics.rmse.toFixed(3) : '/', icon: '' },
      { key: 'r2', label: 'R²分数', value: metrics.r2 ? metrics.r2.toFixed(3) : '/', icon: '' },
      { key: 'mape', label: 'MAPE', value: metrics.mape ? `${metrics.mape.toFixed(1)}%` : '/', icon: '' }
    ]
  }

  const getMetricsByType = (modelType, metrics) => {
    return modelType === 'classification' 
      ? getClassificationMetrics(metrics)
      : getRegressionMetrics(metrics)
  }

  return {
    getClassificationMetrics,
    getRegressionMetrics,
    getMetricsByType
  }
}
