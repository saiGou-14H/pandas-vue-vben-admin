<!-- src/views/monitor/components/AttitudeChart.vue -->
<script lang="ts" setup>
import type { BarSeriesOption } from 'echarts/charts';

import { onMounted, ref, watch } from 'vue';

import {
  EchartsUI,
  type EchartsUIType,
  useEcharts,
} from '@vben/plugins/echarts';

import { ElCard } from 'element-plus';

const props = defineProps<{
  personBoxes: Array<{ attitudeFeature: string }>;
}>();

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);

// 基础配置
const baseOption = {
  tooltip: {
    trigger: 'item',
    formatter: '状态: {b}<br/>人数: {c}',
  },
  xAxis: {
    type: 'category' as const,
    axisLabel: { interval: 0, rotate: 0 },
  },
  yAxis: {
    type: 'value' as const,
    minInterval: 1,
    axisLabel: { formatter: (value: number) => `${value}人` },
  },
  grid: {
    containLabel: true,
    left: '3%',
    right: '3%',
  },
};

// 初始化图表
const initChart = () => {
  renderEcharts({
    ...baseOption,
    series: [
      {
        type: 'bar',
        name: '状态分布',
        barWidth: '60%',
        itemStyle: { color: '#36a3f7' },
        data: [],
      } as BarSeriesOption,
    ],
  });
};

// 更新图表
const updateChart = () => {
  const attitudeMap: Record<string, number> = {};
  props.personBoxes.forEach(({ attitudeFeature }) => {
    attitudeMap[attitudeFeature] = (attitudeMap[attitudeFeature] || 0) + 1;
  });

  const attitudeData = Object.entries(attitudeMap);

  renderEcharts({
    ...baseOption,
    xAxis: {
      ...baseOption.xAxis,
      data: attitudeData.map(([name]) => name),
    },
    series: [
      {
        type: 'bar',
        data: attitudeData.map(([, value]) => value),
        coordinateSystem: 'cartesian2d',
      } as BarSeriesOption,
    ],
  });
};

onMounted(() => {
  initChart();
});

// 监听数据变化
watch(
  () => props.personBoxes,
  () => {
    updateChart();
  },
  { deep: true },
);
</script>

<template>
  <ElCard header="学生状态分布">
    <EchartsUI ref="chartRef" />
  </ElCard>
</template>

<style scoped>
/* 原有样式保持不变 */
</style>
