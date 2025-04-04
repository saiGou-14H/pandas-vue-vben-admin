import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'fluent:resize-video-24-regular',
      keepAlive: true,
      order: 1,
      title: $t('video.title'),
    },
    name: 'Video',
    path: '/video',
    children: [
      {
        meta: {
          title: $t('video.list'),
        },
        name: 'VideoList',
        path: '/video/list',
        component: () => import('#/views/video/index.vue'),
      },
      {
        meta: {
          title: $t('video.view'),
          hideInMenu: true,
        },
        name: 'VideoPlay',
        path: '/video/play',
        component: () => import('#/views/video/view/play.vue'),
      },
    ],
  },
];

export default routes;
