import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 2,
      title: $t('analysis.title'),
    },
    name: 'Analysis',
    path: '/analysis',
    children: [
      {
        meta: {
          title: $t('analysis.view'),
          hideInMenu: true,
        },
        name: 'AnalysisView',
        path: '/analysis/view',
        component: () => import('#/views/analysis/view/index.vue'),
      },
      {
        meta: {
          affixTab: true,
          title: $t('analysis.list'),
        },
        name: 'AnalysisView',
        path: '/analysis/list',
        component: () => import('#/views/analysis/index.vue'),
      },
    ],
  },
];

export default routes;
