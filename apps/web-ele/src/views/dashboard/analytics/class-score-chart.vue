<!-- src/views/monitor/components/ClassTrendChart.vue -->
<script lang="ts" setup>
import { ref, watch } from 'vue';

import {
  EchartsUI,
  type EchartsUIType,
  useEcharts,
} from '@vben/plugins/echarts';

import { ElCard } from 'element-plus';

interface ControlTimestamp {
  id: string;
  controlId: string;
  timestamp: string;
  totalScore: number;
  status: string;
  alert?: string;
  emotionDistribution: Record<string, number>;
  postureDistribution: Record<string, number>;
}

const props = defineProps<{
  historyData: ControlTimestamp[];
}>();

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);

// 数据清洗函数
const processData = (data: ControlTimestamp[]) => {
  return data.map((item) => ({
    timestamp: Number.parseInt(item.timestamp),
    totalScore: item.totalScore,
    status: item.status,
    alert: item.alert,
    emotions: mergeEmotions(item.emotionDistribution),
    postures: mergePostures(item.postureDistribution),
  }));
};

// 合并情感数据（中英对照）
const mergeEmotions = (data: Record<string, number>) => ({
  sad: (data.sad || 0) + (data.伤心 || 0),
  happy: (data.happy || 0) + (data.开心 || 0),
  normal: (data.normal || 0) + (data.正常 || 0),
  fear: (data.fear || 0) + (data.恐惧 || 0),
  angry: (data.angry || 0) + (data.生气 || 0),
  disgust: (data.disgust || 0) + (data.厌恶 || 0),
  surprise: (data.surprise || 0) + (data.惊讶 || 0),
});

// 合并行为数据（中英对照）
const mergePostures = (data: Record<string, number>) => ({
  study: (data.study || 0) + (data.学习 || 0),
  sleep: (data.sleep || 0) + (data.睡觉 || 0),
  hand: (data.hand || 0) + (data.举手 || 0),
});

// 生成图表配置
const generateOption = (processedData: ReturnType<typeof processData>) => ({
  tooltip: {
    trigger: 'axis',
    formatter: (params: any) => {
      const data = params[0].data;
      const totalStudents = Object.values(data.emotions).reduce(
        (a, b) => a + b,
        0,
      );

      return `
        <div class="class-tooltip">
          <div class="header">
            ${new Date(data.timestamp).toLocaleString('zh', {
              year: '2-digit',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </div>
          
          <div class="status-indicator">
            <span class="score">效能指数：${(data.totalScore * 100).toFixed(1)}%</span>
            <span class="tag ${statusClass(data.status)}">${data.status}</span>
          </div>

          ${
            data.alert
              ? `
          <div class="alert">
            <i class="el-icon-warning"></i>
            ${data.alert}
          </div>`
              : ''
          }

          <div class="data-grid">
            <div class="emotion-section">
              <h4>情绪分布</h4>
              <div class="emotion-bar positive">
                <span>积极情绪</span>
                <span>${data.emotions.happy + data.emotions.normal}人</span>
              </div>
              <div class="emotion-bar negative">
                <span>消极情绪</span>
                <span>${totalStudents - (data.emotions.happy + data.emotions.normal)}人</span>
              </div>
            </div>

            <div class="posture-section">
              <h4>行为统计</h4>
              <div class="posture-item">
                <span class="label">专注学习：</span>
                <span class="value">${data.postures.study}人</span>
              </div>
              <div class="posture-item">
                <span class="label">异常行为：</span>
                <span class="value">${data.postures.sleep + data.postures.hand}人</span>
              </div>
            </div>
          </div>
        </div>
      `;
    },
  },
  xAxis: {
    type: 'time',
    axisLabel: {
      formatter: (value: number) => {
        return new Date(value).toLocaleTimeString('zh', {
          hour: '2-digit',
          minute: '2-digit',
        });
      },
    },
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: (value: number) => `${(value * 100).toFixed(0)}%`,
    },
    min: -0.5,
    max: 0.5,
  },
  series: [
    {
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 10,
      itemStyle: {
        color: '#36a3f7',
        borderWidth: 2,
      },
      lineStyle: {
        width: 3,
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            {
              offset: 0,
              color: 'rgba(54, 163, 247, 0.6)',
            },
            {
              offset: 1,
              color: 'rgba(54, 163, 247, 0)',
            },
          ],
        },
      },
      data: processedData.map((d) => ({
        name: d.timestamp,
        value: [d.timestamp, d.totalScore],
        ...d,
      })),
    },
  ],
});

// 状态标签样式映射
const statusClass = (status: string) => {
  const statusMap: Record<string, string> = {
    优: 'excellent',
    良: 'good',
    中: 'medium',
    差: 'poor',
  };
  return statusMap[status.split('（')[0]] || '';
};

watch(
  () => props.historyData,
  (newData) => {
    renderEcharts(generateOption(processData(newData)));
  },
  { deep: true },
);
</script>

<template>
  <ElCard header="课堂实时效能趋势">
    <EchartsUI ref="chartRef" />
  </ElCard>
</template>

<style scoped>
.el-card {
  height: 500px;
}

.el-card__body {
  height: calc(100% - 57px);
}
</style>

<style>
/* 工具提示定制样式 */
.class-tooltip {
  max-width: 380px;
  font-family: 'Helvetica Neue', Helvetica, sans-serif;
}

.class-tooltip .header {
  padding-bottom: 8px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #666;
  border-bottom: 1px solid #eee;
}

.status-indicator {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 10px;
}

.status-indicator .score {
  font-weight: 600;
  color: #409eff;
}

.status-indicator .tag {
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 4px;
}

.tag.excellent {
  color: #67c23a;
  background: #67c23a20;
}

.tag.good {
  color: #e6a23c;
  background: #e6a23c20;
}

.tag.medium {
  color: #f56c6c;
  background: #f56c6c20;
}

.tag.poor {
  color: #909399;
  background: #90939920;
}

.class-tooltip .alert {
  display: flex;
  align-items: center;
  padding: 8px;
  margin: 10px 0;
  color: #f56c6c;
  background: #fef0f0;
  border-radius: 4px;
}

.class-tooltip .alert i {
  margin-right: 6px;
}

.data-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 12px;
}

.emotion-section h4,
.posture-section h4 {
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.emotion-bar {
  display: flex;
  justify-content: space-between;
  padding: 6px;
  margin-bottom: 4px;
  border-radius: 4px;
}

.emotion-bar.positive {
  color: #67c23a;
  background: #f0f9eb;
}

.emotion-bar.negative {
  color: #f56c6c;
  background: #fef0f0;
}

.posture-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  color: #606266;
}

.posture-item .value {
  font-weight: 500;
  color: #303133;
}
</style>
