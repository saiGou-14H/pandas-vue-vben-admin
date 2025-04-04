import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'material-symbols:frame-person-outline',
      keepAlive: true,
      order: -1,
      title: $t('user.title'),
    },
    name: 'User',
    path: '/user',
    children: [
      {
        meta: {
          title: $t('demos.elementPlus'),
        },
        name: 'NaiveDemos',
        path: '/user/element',
        component: () => import('#/views/demos/element/index.vue'),
      },
      {
        meta: {
          title: $t('user.info'),
        },
        name: 'UserInfo',
        path: '/user/info',
        component: () => import('#/views/user/info/index.vue'),
      },
    ],
  },
];

export default routes;
