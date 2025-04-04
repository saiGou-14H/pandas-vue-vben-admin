<script lang="ts" setup>
import type { FormInstance } from 'element-plus';

import { computed, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElTable,
  ElTableColumn,
} from 'element-plus';

import {
  createRoom,
  deleteRoom,
  getRoomList,
  type RoomInfo,
  updateRoom,
} from '#/api/core/room';
import { router } from '#/router';

// 状态管理
const loading = ref(false);
const tableData = ref<RoomInfo[]>([]);
const searchQuery = ref('');
const dialogVisible = ref(false);
const formRef = ref<FormInstance>();
const editForm = ref<Partial<RoomInfo>>({});

// 表单验证规则
const formRules = {
  name: [{ required: true, message: '请输入教室名称', trigger: 'blur' }],
  address: [{ required: true, message: '请输入教室地址', trigger: 'blur' }],
  url: [
    { required: true, message: '请输入视频流地址', trigger: 'blur' },
    {
      pattern:
        /^(rtmp|http):\/\/(\w+(?::\w*)?@)?(\S+)(:\d+)?(\/|\/([\w#!:.?+=&%@\-/]))?/,
      message: '请输入有效的视频流地址',
      trigger: 'blur',
    },
  ],
};

// 计算属性
const filteredData = computed(() =>
  tableData.value.filter((room) =>
    Object.values(room).some((value) =>
      String(value).toLowerCase().includes(searchQuery.value.toLowerCase()),
    ),
  ),
);

const dialogTitle = computed(() =>
  editForm.value.id ? '编辑教室信息' : '新增教室信息',
);
const formatCustom = function (date: Date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};
// 数据加载
const loadData = async () => {
  try {
    loading.value = true;
    const data = await getRoomList();
    tableData.value = data.map((item) => ({
      ...item,
      createTime: formatCustom(new Date(item.createTime)),
    }));
  } catch {
    ElMessage.error('数据加载失败');
  } finally {
    loading.value = false;
  }
};

// 操作处理
const handleEdit = (row: RoomInfo) => {
  editForm.value = { ...row };
  dialogVisible.value = true;
};

const handleAdd = () => {
  editForm.value = {
    name: '',
    address: '',
    url: '',
    description: '',
  };
  dialogVisible.value = true;
};

const handleSubmit = async () => {
  try {
    await formRef.value?.validate();
    if (editForm.value.id) {
      await updateRoom(editForm.value);
      ElMessage.success('修改成功');
    } else {
      await createRoom(editForm.value);
      ElMessage.success('添加成功');
    }
    dialogVisible.value = false;
    await loadData();
  } catch (error) {
    console.error('操作失败:', error);
  }
};

const handleDelete = async (row: RoomInfo) => {
  try {
    await ElMessageBox.confirm('确定删除该教室？', '警告', {
      type: 'warning',
      confirmButtonText: '确认',
      cancelButtonText: '取消',
    });
    await deleteRoom(row.id);
    ElMessage.success('删除成功');
    await loadData();
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败');
  }
};

const handleView = (room: RoomInfo, url: string) => {
  if (url === '') {
    ElMessage.warning('视频地址未配置');
  } else {
    router.push({
      path: '/video/play',
      query: { url, room: JSON.stringify(room) },
    });
  }
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <Page>
    <div class="control-container">
      <div class="header-actions">
        <ElButton type="primary" @click="handleAdd">新增教室</ElButton>
        <ElInput
          v-model="searchQuery"
          class="search-input"
          clearable
          placeholder="输入名称/地址/描述搜索"
        />
      </div>

      <ElTable
        :data="filteredData"
        border
        empty-text="暂无数据"
        style="width: 100%"
        v-loading="loading"
      >
        <ElTableColumn label="教室名称" prop="name" width="180" />
        <ElTableColumn label="教室地址" prop="address" width="240" />
        <ElTableColumn label="监控视频地址" prop="url" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="video-link" @click="handleView(row, row.url)">
              {{ row.url || '未配置' }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn
          label="教室描述"
          prop="description"
          show-overflow-tooltip
        />
        <ElTableColumn label="创建时间" prop="createTime" width="180" />

        <ElTableColumn fixed="right" label="操作" width="220">
          <template #default="{ row }">
            <ElButton size="small" @click="handleEdit(row)">编辑</ElButton>
            <ElButton size="small" type="danger" @click="handleDelete(row)">
              删除
            </ElButton>
            <ElButton
              :disabled="!row.url"
              size="small"
              type="success"
              @click="handleView(row, row.url)"
            >
              查看
            </ElButton>
          </template>
        </ElTableColumn>
      </ElTable>

      <ElDialog
        v-model="dialogVisible"
        :close-on-click-modal="false"
        :title="dialogTitle"
        width="600px"
      >
        <ElForm
          ref="formRef"
          :model="editForm"
          :rules="formRules"
          label-position="left"
          label-width="100px"
        >
          <ElFormItem label="教室名称" prop="name">
            <ElInput
              v-model="editForm.name"
              clearable
              placeholder="请输入教室名称"
            />
          </ElFormItem>
          <ElFormItem label="教室地址" prop="address">
            <ElInput
              v-model="editForm.address"
              clearable
              placeholder="请输入详细地址"
            />
          </ElFormItem>
          <ElFormItem label="监控视频流地址" prop="url">
            <ElInput
              v-model="editForm.url"
              clearable
              placeholder="rtmp/http开头的视频流地址"
            />
          </ElFormItem>
          <ElFormItem label="描述信息">
            <ElInput
              v-model="editForm.description"
              :rows="3"
              maxlength="200"
              placeholder="请输入教室描述信息"
              show-word-limit
              type="textarea"
            />
          </ElFormItem>
        </ElForm>
        <template #footer>
          <ElButton @click="dialogVisible = false">取消</ElButton>
          <ElButton type="primary" @click="handleSubmit">确认</ElButton>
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

.search-input {
  width: 300px;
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

  margin-top: 16px;
}

.el-button + .el-button {
  margin-left: 8px;
}
</style>
