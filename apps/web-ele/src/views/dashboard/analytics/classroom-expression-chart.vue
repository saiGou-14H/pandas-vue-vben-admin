<!-- src/views/monitor/components/ExpressionChart.vue -->
<script lang="ts" setup>
import type { PieSeriesOption } from 'echarts/charts';

import { onMounted, ref, watch } from 'vue';

import {
  EchartsUI,
  type EchartsUIType,
  useEcharts,
} from '@vben/plugins/echarts';

import { ElCard } from 'element-plus';

const props = defineProps<{
  faceBoxes: Array<{ expressionFeature: string }>;
}>();

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);

// 初始化图表
const initChart = () => {
  renderEcharts({
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    legend: {
      bottom: 10,
      left: 'center',
      data: [
        '正常',
        '开心',
        '生气',
        '伤心',
        '惊讶',
        '厌恶',
        '恐惧',
        'normal',
        'happy',
        'angry',
        'sad',
        'amaze',
        'disgust',
        'fear',
        'normal',
      ],
    },
    series: [
      {
        type: 'pie',
        name: '表情分布',
        radius: ['40%', '70%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#666',
          borderWidth: 2,
        },
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
        data: [],
      } as PieSeriesOption,
    ],
  });
};

// 处理数据更新
const updateChart = () => {
  const exprMap: Record<string, number> = {};
  console.log(props.faceBoxes);
  props.faceBoxes.forEach(({ expressionFeature }) => {
    exprMap[expressionFeature] = (exprMap[expressionFeature] || 0) + 1;
  });
  renderEcharts({
    series: [
      {
        type: 'pie',
        data: Object.entries(exprMap).map(([name, value]) => ({
          name,
          value,
          itemStyle: { color: getExpressionColor(name) },
        })),
      } as PieSeriesOption,
    ],
  });
};

// 颜色映射
const getExpressionColor = (expr: string) => {
  const colors: Record<string, string> = {
    开心: '#409EFF',
    生气: '#F56C6C',
    伤心: '#E6A23C',
    惊讶: '#20B2AA',
    厌恶: '#FF7F50',
    恐惧: '#B06AB3',
    正常: '#67C23A',
    happy: '#409EFF',
    angry: '#F56C6C',
    sad: '#E6A23C',
    amaze: '#20B2AA',
    disgust: '#FF7F50',
    fear: '#B06AB3',
    normal: '#67C23A',
  };
  return colors[expr] || '#909399';
};

onMounted(() => {
  initChart();
});

// 监听数据变化
watch(
  () => props.faceBoxes,
  () => {
    updateChart();
  },
  { deep: true },
);
</script>

<template>
  <ElCard header="学生表情分布">
    <EchartsUI ref="chartRef" />
  </ElCard>
</template>

<style scoped>
/* 原有样式保持不变 */
</style>
