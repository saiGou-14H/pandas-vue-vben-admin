<script setup lang="ts">
import type { RoomInfo } from '#/api/core/room';

import { onMounted, onUnmounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { Page } from '@vben/common-ui';

import { ElButton, ElCard } from 'element-plus';
import flvjs from 'flv.js';

import { getUserInfoApi } from '#/api';

const route = useRoute();
const room = JSON.parse(route.query.room as string) as RoomInfo;

const url = route.query.url as string;
const videotype = url.includes('analyzer') ? '算法分析视频' : '监控视频';
const flvPlayer: any = ref();
onMounted(() => {
  console.log(`isSupported: ${flvjs.isSupported()}`);
  console.log(`是否支持点播视频：${flvjs.getFeatureList().mseFlvPlayback}`);
  console.log(
    `是否支持httpflv直播流：${flvjs.getFeatureList().mseLiveFlvPlayback}`,
  );
  initFlv();
});
const userInfo = getUserInfoApi();
console.log(userInfo);
/**
 * 创建 flvjs 实例
 */
const initFlv = () => {
  const ele = document.querySelector('#video-container');
  flvPlayer.value = flvjs.createPlayer({
    type: 'flv', // 指定视频类型
    isLive: true, // 开启直播
    hasAudio: false, // 关闭声音
    cors: true, // 开启跨域访问
    // url: 'https://mister-ben.github.io/videojs-flvjs/bbb.flv', // 指定流链接
    url,
  });
  // 将flvjs对象和DOM对象绑定
  flvPlayer.value.attachMediaElement(ele);
  play();
  flvEvent();
};

const play = () => {
  flvPlayer.value.load();
  flvPlayer.value.play();
};

// flvjs播放器事件侦听
const flvEvent = () => {
  // 视频错误信息回调
  flvPlayer.value.on(
    flvjs.Events.ERROR,
    (errorType: any, errorDetail: any, errorInfo: any) => {
      console.log(
        `类型:${JSON.stringify(errorType)}`,
        `报错内容${errorDetail}`,
        `报错信息${errorInfo}`,
      );
    },
  );
  // 【重要事件监听】http 请求建立好后，该事件会一直监听 flvjs 实例
  flvPlayer.value.on(
    flvjs.Events.STATISTICS_INFO,
    (errorType: any, errorDetail: any, errorInfo: any) => {
      console.log(
        `类型:${JSON.stringify(errorType)}`,
        `报错内容${errorDetail}`,
        `报错信息${errorInfo}`,
      );
    },
  );
};

/**
 * 重新加载视频
 */
const load = () => {
  if (flvPlayer.value != null) {
    destory();
  }
  initFlv();
};
/**
 * 播放
 */
const start = () => flvPlayer.value.play();
/**
 * 暂停
 */
const pause = () => flvPlayer.value.pause();
/**
 * 销毁
 */
const destory = () => {
  if (flvPlayer.value === null) {
    return;
  }

  flvPlayer.value.pause();
  flvPlayer.value.unload();
  flvPlayer.value.detachMediaElement();
  flvPlayer.value.destroy();
  flvPlayer.value = null;
};
/**
 * 截图
 */
const screenshot = () => {
  const ele = document.querySelector('#video-container') as HTMLVideoElement;
  const canvas = document.createElement('canvas') as HTMLCanvasElement;
  canvas.width = ele.clientWidth;
  canvas.height = ele.clientHeight;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.drawImage(ele, 0, 0, ele.clientWidth, ele.clientHeight);
  viewPicture(canvas.toDataURL('image/jpeg'));
};
/**
 * 截图预览
 */
const viewPicture = (url: string) => {
  const id = `viewPicture${Date.now()}`;
  const container = document.createElement('div');
  container.id = id;
  container.style.cssText =
    'position: fixed;right:0;bottom:0;height:200px;width:300px;transition: 3s;';
  const img = document.createElement('img');
  img.style.cssText = 'width:100%;height:100%;object-fit: inherit;';
  img.src = url;
  container.append(img);
  document.body.append(container);

  setTimeout(() => {
    container.style.width = '0';
    container.style.height = '0';
  }, 3000);
  setTimeout(() => {
    (document.getElementById(id) as HTMLElement).remove();
  }, 5000);
};
/**
 * 缩放
 */
const zoom = () => {
  if (isFullscreen()) exitFullScreen();
  else requestFullScreen();
};

const isFullscreen = () => {
  const documentScreenElement = document as {
    mozFullScreenElement(): Promise<void>;
    msFullscreenElement(): Promise<void>;
    webkitFullscreenElement(): Promise<void>;
  } & Document;
  return (
    documentScreenElement.fullscreenElement ||
    documentScreenElement.msFullscreenElement ||
    documentScreenElement.mozFullScreenElement ||
    documentScreenElement.webkitFullscreenElement ||
    false
  );
};
const requestFullScreen = () => {
  let documentRequestScreenElement: any = null;
  documentRequestScreenElement = document.querySelector('#video-container') as {
    mozRequestFullScreen(): Promise<void>;
    msRequestFullScreen(): Promise<void>;
    webkitRequestFullScreen(): Promise<void>;
  } & HTMLElement;

  const requestMethod =
    documentRequestScreenElement.requestFullScreen ||
    documentRequestScreenElement.webkitRequestFullScreen ||
    documentRequestScreenElement.mozRequestFullScreen ||
    documentRequestScreenElement.msRequestFullScreen;
  if (requestMethod) {
    requestMethod.call(documentRequestScreenElement);
  }
};

const exitFullScreen = () => {
  const documentFullScreenElement = document as {
    mozCancelFullScreen(): Promise<void>;
    msExitFullscreen(): Promise<void>;
    webkitExitFullscreen(): Promise<void>;
  } & Document;
  const exitMethod =
    documentFullScreenElement.exitFullscreen ||
    documentFullScreenElement.mozCancelFullScreen ||
    documentFullScreenElement.webkitExitFullscreen ||
    documentFullScreenElement.msExitFullscreen;
  if (exitMethod) {
    exitMethod.call(documentFullScreenElement);
  }
};

onUnmounted(() => {
  console.log('页面销毁');
  destory();
});
</script>

<template>
  <Page>
    <ElCard class="md5">
      <template #header>
        <span>【{{ videotype }}】</span>
        <span>{{ room.address }}</span>
      </template>
      <video id="video-container" autoplay height="360" muted width="720">
        Your browser is too old which doesn't support HTML5 video.
      </video>
    </ElCard>
    <ElCard class="md5">
      <ElButton type="primary" @click="load">获取实时</ElButton>
      <ElButton type="success" @click="start">播放</ElButton>
      <ElButton type="info" @click="pause">暂停</ElButton>
      <ElButton type="warning" @click="destory">销毁</ElButton>
      <ElButton type="danger" @click="screenshot">截图</ElButton>
      <ElButton @click="zoom">全屏</ElButton>
    </ElCard>
  </Page>
</template>
<style scoped>
.md5 {
  margin-bottom: 20px; /* 上下卡片之间的间距 */
}

#video-container {
  height: 100%;
  border-radius: 4px; /* 可选：与 Element Plus 卡片圆角风格一致 */
}
</style>
