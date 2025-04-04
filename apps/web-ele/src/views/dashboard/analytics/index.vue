<!-- 父组件中使用 -->
<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';

import { ElCol, ElOption, ElRow, ElSelect } from 'element-plus';

import { type ControlInfo, getControlList } from '#/api/core/control';
import {
  type ControlTimestamp,
  getByMinutesAgo,
} from '#/api/core/controltimestamp';

import ClassScoreChart from './class-score-chart.vue';
import AttitudeChart from './classroom-attitude-chart.vue';
import ExpressionChart from './classroom-expression-chart.vue';

interface FrameData {
  timestamp: number;
  faceBoxes?: Array<{ expressionFeature: string }>;
  personBoxes?: Array<{ attitudeFeature: string }>;
  controlTimestamp: ControlTimestamp;
}

const classData = ref<ControlTimestamp[]>([]);
const faceBoxes = ref<Array<{ expressionFeature: string }>>([]);
const personBoxes = ref<Array<{ attitudeFeature: string }>>([]);
const controls = ref<ControlInfo[]>([]);
const selectedControlId = ref<string>('');
const isMounted = ref(true);

// 生成默认表情数据
const generateDefaultFaceBoxes = (distribution: Record<string, number>) => {
  return Object.entries(distribution).flatMap(([emotion, count]) =>
    Array.from({ length: count }, () => ({ expressionFeature: emotion })),
  );
};

// 生成默认姿态数据
const generateDefaultPersonBoxes = (distribution: Record<string, number>) => {
  return Object.entries(distribution).flatMap(([posture, count]) =>
    Array.from({ length: count }, () => ({ attitudeFeature: posture })),
  );
};

// 安全更新图表数据
const safeUpdateCharts = (latestData?: ControlTimestamp) => {
  if (!latestData || !isMounted.value) return;

  faceBoxes.value = generateDefaultFaceBoxes(latestData.emotionDistribution);
  personBoxes.value = generateDefaultPersonBoxes(
    latestData.postureDistribution,
  );
};

let ws: null | WebSocket = null;
let abortController: AbortController | null = null;

const initWebSocket = (controlId: string) => {
  if (ws) {
    ws.close();
    ws = null;
  }

  ws = new WebSocket(`ws://localhost:10001/ws/${controlId}`);

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  ws.onmessage = (event) => {
    if (!isMounted.value) return;

    try {
      const frameData = JSON.parse(event.data) as FrameData;
      const newData = frameData.controlTimestamp;

      // 优化数组更新逻辑
      if (classData.value.length >= 600) {
        classData.value.splice(0, classData.value.length - 599);
      }
      classData.value.push(newData);

      // 优先使用实时数据
      faceBoxes.value = frameData.faceBoxes
        ? frameData.faceBoxes
        : generateDefaultFaceBoxes(newData.emotionDistribution);

      personBoxes.value = frameData.personBoxes
        ? frameData.personBoxes
        : generateDefaultPersonBoxes(newData.postureDistribution);
    } catch (error) {
      console.error('数据解析错误:', error);
    }
  };
};

// 初始化获取布控列表
onMounted(() => {
  isMounted.value = true;
  getControlList().then((res) => {
    if (!isMounted.value) return;
    controls.value = res;
    if (res.length > 0) {
      selectedControlId.value = res[0].id;
    }
  });
});

// 监听布控ID变化
watch(selectedControlId, (newId, oldId) => {
  if (!newId || newId === oldId) return;

  // 取消未完成的请求
  if (abortController) {
    abortController.abort();
  }
  abortController = new AbortController();

  // 重置数据
  classData.value = [];
  faceBoxes.value = [];
  personBoxes.value = [];

  initWebSocket(newId);
  getByMinutesAgo(newId, 20, { signal: abortController.signal })
    .then((res) => {
      if (!isMounted.value) return;
      classData.value = res;
      safeUpdateCharts(res[res.length - 1]);
    })
    .catch((error) => {
      if (error.name !== 'AbortError') {
        console.error('获取历史数据失败:', error);
      }
    });
});

onBeforeUnmount(() => {
  isMounted.value = false;
  if (ws) {
    ws.close();
    ws = null;
  }
  if (abortController) {
    abortController.abort();
  }
});
</script>

<template>
  <Page>
    <div class="m-4">
      <ElRow :gutter="24">
        <ElCol :span="24" class="mb-4">
          <ElSelect
            v-model="selectedControlId"
            class="w-full"
            clearable
            filterable
            placeholder="请选择教室布控"
          >
            <ElOption
              v-for="control in controls"
              :key="control.id"
              :label="control.roomAddress || control.roomName || control.id"
              :value="control.id"
            />
          </ElSelect>
        </ElCol>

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
