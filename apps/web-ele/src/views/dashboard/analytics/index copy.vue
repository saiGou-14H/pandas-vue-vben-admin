<!-- 父组件中使用 -->
<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { ElCol, ElRow } from 'element-plus';

import {
  type ControlTimestamp,
  getByMinutesAgo,
} from '#/api/core/controltimestamp';

import ClassScoreChart from './class-score-chart.vue';
import AttitudeChart from './classroom-attitude-chart.vue';
import ExpressionChart from './classroom-expression-chart.vue';

interface FrameData {
  timestamp: number;
  faceBoxes: Array<{ expressionFeature: string }>;
  personBoxes: Array<{ attitudeFeature: string }>;
  controlTimestamp: ControlTimestamp;
}
const classData = ref<ControlTimestamp[]>([]);

// 响应式数据
const faceBoxes = ref<FrameData['faceBoxes']>([]);
const personBoxes = ref<FrameData['personBoxes']>([]);
// WebSocket消息处理示例
let ws: WebSocket;

// 初始化WebSocket
const initWebSocket = () => {
  ws = new WebSocket('ws://localhost:10001/ws/1907061613941358593');
  ws.onmessage = (event) => {
    try {
      const frameData = JSON.parse(event.data) as FrameData;
      const controltimestamp = frameData.controlTimestamp;
      if (validateData(frameData)) {
        faceBoxes.value = frameData.faceBoxes;
        personBoxes.value = frameData.personBoxes;
      }
      classData.value = [
        ...classData.value.slice(-599), // 保留最近600个点
        {
          ...controltimestamp,
        } as ControlTimestamp,
      ];
    } catch (error) {
      console.error('数据解析错误:', error);
    }
  };
};
// 数据验证
const validateData = (data: any): data is FrameData => {
  return Array.isArray(data?.faceBoxes) && Array.isArray(data?.personBoxes);
};
onMounted(() => {
  initWebSocket();
  const aa = getByMinutesAgo('1907061613941358593', 20);
  aa.then((res) => {
    classData.value = res;
  });
});
onBeforeUnmount(() => {
  ws?.close();
});
</script>

<template>
  <Page>
    <div class="m-4">
      <ElRow :gutter="24">
        <ElCol :span="24">
          <ClassScoreChart :history-data="classData" />
        </ElCol>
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
