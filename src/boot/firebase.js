import { boot } from 'quasar/wrappers'
import { initializeApp } from 'firebase/app'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyAs_-vl0wCndg5fPS2IQFEbVxIcRBRTn48",
  authDomain: "ipaddler.firebaseapp.com",
  databaseURL: "https://ipaddler.firebaseio.com",
  projectId: "ipaddler",
  storageBucket: "ipaddler.appspot.com",
  messagingSenderId: "475188947026",
  appId: "1:475188947026:web:7915367b8373f4494e578b",
  measurementId: "G-KJT4R428Q1"
};

const firebaseApp = initializeApp(firebaseConfig)

// 啟用持久化緩存 (Offline Persistence)
// 這會解決「第一筆查詢慢」的問題，因為 SDK 會在背景維持暖機並利用本地磁碟空間緩存數據
const firestore = initializeFirestore(firebaseApp, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
})

export default boot(async ({app}) => {
  app.config.globalProperties.$firebase = firebaseApp
  app.config.globalProperties.$firestore = firestore
  window.firestore = firestore
})

export { firebaseApp, firestore }
