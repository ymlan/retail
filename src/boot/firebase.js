import { boot } from 'quasar/wrappers'
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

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
const firestore = getFirestore(firebaseApp)
// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async ({app}/* { app, router, ... } */) => {
  // something to do
  app.config.globalProperties.$firebase = firebaseApp
  app.config.globalProperties.$firestore = firestore
  window.firestore = firestore

})

export { firebaseApp, firestore }
