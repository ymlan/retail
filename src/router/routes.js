const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('src/pages/LoginPage.vue') },
      { path: '/pos', component: () => import('src/pages/PosPage.vue') },
      { path: '/pos2', component: () => import('src/pages/pos2.vue') },
      { path: '/config', component: () => import('src/pages/ConfigPage.vue') },
      { path: '/stockaudit', component: () => import('src/pages/StockAuditPage.vue') },
      
      // Configuration Sub-pages
      { path: '/config/prtcfg', component: () => import('src/pages/config/PrtCfgPage.vue') },
      { path: '/config/stockaudit', component: () => import('src/pages/config/StockAuditConfigPage.vue') },
      { path: '/config/return', component: () => import('src/pages/config/ReturnPage.vue') },
      { path: '/config/invoice', component: () => import('src/pages/config/InvoicePage.vue') },
      { path: '/config/receiving', component: () => import('src/pages/config/ReceivingPage.vue') },
      { path: '/config/reports', component: () => import('src/pages/config/ReportsPage.vue') },
      { path: '/config/processaudit', component: () => import('src/pages/config/ProcessAuditPage.vue') },
      { path: '/config/processreturn', component: () => import('src/pages/config/ProcessReturnPage.vue') },
      { path: '/config/changepassword', component: () => import('src/pages/config/ChangePasswordPage.vue') },
      { path: '/config/newproduct', component: () => import('src/pages/config/NewProductPage.vue') },
      { path: '/config/queryinventory', component: () => import('src/pages/config/QueryInventoryPage.vue') },
      { path: '/config/printlabel', component: () => import('src/pages/config/PrintLabelPage.vue') },
      { path: '/config/voided', component: () => import('src/pages/config/VoidedPage.vue') },
      { path: '/config/itemsold', component: () => import('src/pages/config/ItemSoldPage.vue') },
      { path: '/config/priceadj', component: () => import('src/pages/config/PriceAdjPage.vue') }
    ]
  },

  // Always leave this as last one
  {
    path: '/:catchAll(.*)*',
    component: () => import('src/pages/ErrorNotFound.vue')
  }
]

export default routes
