<script setup lang="ts">
import type { FormInstance } from 'element-plus';

import { computed, nextTick, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElOption,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTag,
} from 'element-plus';

import {
  deleteControl as apiDeleteControl,
  cancelControl,
  type ControlInfo,
  createControl,
  executeControl,
  getControlList,
} from '#/api/core/control';
import { getRoomList, type RoomInfo } from '#/api/core/room';
import { router } from '#/router';
// 状态管理
const loading = ref(false);
const dialogVisible = ref(false);
const rooms = ref<RoomInfo[]>([]);
const controls = ref<ControlInfo[]>([]);
const newControl = ref<Partial<ControlInfo>>({ fps: 15 });
const selectedRoom = ref<Partial<RoomInfo>>({});
const formRef = ref<FormInstance>();

// 表单验证规则
const rules = {
  roomId: [{ required: true, message: '请选择教室', trigger: 'change' }],
  url: [{ required: true, message: '请输入推流地址', trigger: 'blur' }],
  fps: [{ required: true, message: '请设置目标帧率', trigger: 'blur' }],
};

// 计算在线教室
const onlineRooms = computed(() =>
  rooms.value.filter((room) => room.id !== undefined),
);
// 获取教室列表
const fetchRooms = async () => {
  try {
    const data = await getRoomList();
    rooms.value = data;
  } catch {
    ElMessage.error('教室列表加载失败');
  }
};
const ControlInfo2RoomInfo = (info: ControlInfo) => {
  return {
    id: info.roomId,
    name: info.roomName,
    address: info.roomAddress,
    url: info.roomUrl,
    description: info.roomDescription,
    status: info.roomStatus,
  };
};
const formatCustom = function (date: Date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};
const handleView = (info: ControlInfo, url: string, controlStatus: string) => {
  if (url.includes('analyzer') && controlStatus === 'online') {
    router.push({
      path: '/video/play',
      query: { url, room: JSON.stringify(ControlInfo2RoomInfo(info)) },
    });
  } else if (url.includes('analyzer') === false) {
    router.push({
      path: '/video/play',
      query: { url, room: JSON.stringify(ControlInfo2RoomInfo(info)) },
    });
  } else {
    ElMessage.warning('算法实时分析未开启');
  }
};
// 获取布控列表
const fetchControls = async () => {
  try {
    loading.value = true;
    const data = await getControlList();
    controls.value = data.map((item) => ({
      ...item,
      roomStatus: item.status === 'active' ? 'online' : 'offline',
      createTime: formatCustom(new Date(item.createTime)),
    }));
  } catch {
    ElMessage.error('布控列表加载失败');
  } finally {
    loading.value = false;
  }
};

// 初始化加载
onMounted(async () => {
  await Promise.all([fetchRooms(), fetchControls()]);
});

// 显示弹窗
const showDialog = () => {
  dialogVisible.value = true;
  nextTick(() => {
    formRef.value?.resetFields();
    selectedRoom.value = {};
  });
};

// 教室选择处理
const handleRoomSelect = (roomId: string) => {
  const room = rooms.value.find((r) => r.id === roomId);
  selectedRoom.value = room || {};
  Object.assign(newControl.value, {
    roomName: room?.name,
    roomAddress: room?.address,
    roomUrl: room?.url,
  });
};

// 确认添加
const handleConfirm = async () => {
  try {
    await formRef.value?.validate();
    await createControl(newControl.value as ControlInfo);
    ElMessage.success('布控添加成功');
    dialogVisible.value = false;
    await fetchControls();
  } catch {
    ElMessage.error('添加失败，请检查输入');
  }
};

// 切换布控状态
const toggleControl = async (control: ControlInfo) => {
  try {
    const action = control.status === 'active' ? cancelControl : executeControl;
    await action(control.id);
    ElMessage.success(`已${control.status === 'active' ? '停止' : '开始'}布控`);
    await fetchControls();
  } catch {
    ElMessage.error('操作失败');
  }
};

// 删除处理
const handleDelete = async (id: string) => {
  try {
    await ElMessageBox.confirm('确认删除该布控？', '警告', { type: 'warning' });
    await apiDeleteControl(id);
    ElMessage.success('删除成功');
    await fetchControls();
  } catch {
    ElMessage.info('已取消删除');
  }
};
</script>

<template>
  <Page>
    <div class="control-container">
      <div class="header-actions">
        <div class="mb-4">
          <ElButton type="primary" @click="showDialog">新增布控</ElButton>
        </div>
      </div>
      <ElTable :data="controls" border style="width: 100%" v-loading="loading">
        <ElTableColumn label="教室名称" prop="roomName" width="150" />
        <ElTableColumn label="教室地址" prop="roomAddress" width="200" />
        <ElTableColumn
          label="监控视频地址"
          prop="roomUrl"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span
              class="video-link"
              @click="handleView(row, row.roomUrl, row.roomStatus)"
            >
              {{ row.roomUrl || '未配置' }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn
          label="实时分析视频地址"
          prop="url"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span
              class="video-link"
              @click="handleView(row, row.url, row.roomStatus)"
            >
              {{ row.url || '未配置' }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="流状态" width="100">
          <template #default="{ row }">
            <ElTag :type="row.roomStatus === 'online' ? 'success' : 'danger'">
              {{ row.roomStatus === 'active' ? '在线' : '离线' }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="帧率(FPS)" prop="fps" width="100" />
        <ElTableColumn label="布控状态" width="120">
          <template #default="{ row }">
            <ElTag :type="row.roomStatus === 'online' ? 'success' : 'danger'">
              {{ row.roomStatus === 'active' ? '执行中' : '已停止' }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="布控时间" prop="createTime" width="180" />
        <ElTableColumn fixed="right" label="操作" width="220">
          <template #default="{ row }">
            <ElButton
              :type="row.roomStatus === 'online' ? 'primary' : 'success'"
              size="small"
              @click="toggleControl(row)"
            >
              {{ row.roomStatus === 'online' ? '停止' : '执行' }}
            </ElButton>
            <ElButton size="small" type="danger" @click="handleDelete(row.id)">
              删除
            </ElButton>
          </template>
        </ElTableColumn>
      </ElTable>

      <ElDialog v-model="dialogVisible" title="新增布控" width="600px">
        <ElForm
          ref="formRef"
          :model="newControl"
          :rules="rules"
          label-width="120px"
        >
          <ElFormItem label="选择教室" prop="roomId">
            <ElSelect
              v-model="newControl.roomId"
              clearable
              filterable
              placeholder="选择教室"
              @change="handleRoomSelect"
            >
              <ElOption
                v-for="room in onlineRooms"
                :key="room.id"
                :label="room.address"
                :value="room.id"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="教室名称">
            <ElInput v-model="selectedRoom.name" clearable disabled />
          </ElFormItem>
          <ElFormItem label="教室描述">
            <ElInput v-model="selectedRoom.description" disabled />
          </ElFormItem>
          <ElFormItem label="监控预览地址">
            <ElInput v-model="selectedRoom.url" clearable disabled />
          </ElFormItem>
        </ElForm>
        <template #footer>
          <ElButton @click="dialogVisible = false">取消</ElButton>
          <ElButton type="primary" @click="handleConfirm">确认</ElButton>
        </template>
      </ElDialog>
    </div>
  </Page>
</template>

<style scoped>
.control-container {
  padding: 20px;
  background: var(--el-bg-color);
  border-radius: var(--el-border-radius-base);
}

.header-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.video-link {
  color: var(--el-color-primary);
  cursor: pointer;
  transition: color 0.2s;
}

.video-link:hover {
  color: var(--el-color-primary-light-3);
  text-decoration: underline;
}

.el-table {
  --el-table-border-color: var(--el-border-color-light);

  margin-top: 20px;
}

.el-button + .el-button {
  margin-left: 8px;
}

.el-select {
  width: 100%;
}
</style>
