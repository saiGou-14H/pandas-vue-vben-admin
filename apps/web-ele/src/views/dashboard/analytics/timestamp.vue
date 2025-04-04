<!-- src/views/monitor/Analysis.vue -->
<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { ElCol, ElRow } from 'element-plus';

import AttitudeChart from './classroom-attitude-chart.vue';
import ExpressionChart from './classroom-expression-chart.vue';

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

interface FrameData {
  timestamp: number;
  faceBoxes: Array<{ expressionFeature: string }>;
  personBoxes: Array<{ attitudeFeature: string }>;
  ControlTimestamp: ControlTimestamp;
}

// 响应式数据
const faceBoxes = ref<FrameData['faceBoxes']>([]);
const personBoxes = ref<FrameData['personBoxes']>([]);
let ws: WebSocket;

// 初始化WebSocket
const initWebSocket = () => {
  ws = new WebSocket('ws://localhost:8765');

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data) as FrameData;
      if (validateData(data)) {
        faceBoxes.value = data.faceBoxes;
        personBoxes.value = data.personBoxes;
      }
    } catch (error) {
      console.error('数据解析失败:', error);
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket连接异常:', error);
  };
};

// 数据验证
const validateData = (data: any): data is FrameData => {
  return Array.isArray(data?.faceBoxes) && Array.isArray(data?.personBoxes);
};

onMounted(() => {
  initWebSocket();
  setTimeout(() => {
    ws?.send('start');
  }, 500);
});

onBeforeUnmount(() => {
  ws?.close();
});
</script>

<template>
  <Page>
    <div class="m-4">
      <ElRow :gutter="24">
        <ElCol :span="12">
          <ExpressionChart :face-boxes="faceBoxes" />
        </ElCol>
        <ElCol :span="12">
          <AttitudeChart :person-boxes="personBoxes" />
        </ElCol>
      </ElRow>
    </div>
  </Page>
</template>
