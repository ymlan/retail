import { getDocs, collection } from 'firebase/firestore';

/**
 * 取得指定 collection 裡所有 document 的資料
 * @param {Firestore} db - Firebase Firestore 實例
 * @param {string} collectionPath - Collection 的路徑
 * @returns {Promise<Array<Object>>} - 回傳一個包含所有文件資料的陣列
 */
export default async function getonedayticket(d) { // d 就是日期的數字
  try {
    const colRef = collection(window.firestore, `tickets/${window.store}/D${d}`);
    const snapshot = await getDocs(colRef);
    const docsArray = [];

    snapshot.forEach(doc => {
      docsArray.push({
        id: doc.id,
        ...doc.data()
      });
    });
console.log("docsArray", docsArray.length);
    return docsArray;
  } catch (error) {
    console.error('Error fetching documents:', error);
    return [];
  }
}
