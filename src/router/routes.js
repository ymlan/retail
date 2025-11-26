const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('pages/login.vue') },
      { path: '/pos', component: () => import('src/pages/pos.vue') },
      { path: '/config', component: () => import('pages/config.vue') },
      { path: '/stockaudit', component: () => import('pages/stockaudit.vue') },
      { path: '/config/prtcfg', component: () => import('pages/config/prtcfg.vue') },
      { path: '/config/stockaudit', component: () => import('pages/config/stockaudit.vue') },
      { path: '/config/return', component: () => import('pages/config/return.vue') },
      { path: '/config/invoice', component: () => import('pages/config/invoice.vue') },
      { path: '/config/receiving', component: () => import('pages/config/receiving.vue') },
      { path: '/config/reports', component: () => import('pages/config/reports.vue') },
      { path: '/config/processaudit', component: () => import('pages/config/processaudit.vue') },
      { path: '/config/processreturn', component: () => import('pages/config/processreturn.vue') },
      { path: '/config/changepassword', component: () => import('pages/config/changepassword.vue') },


    ]
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
