import { getDocs, collection } from 'firebase/firestore';
import { firestore } from 'src/boot/firebase';
import { useConfigStore } from 'src/stores/config';

/**
 * 取得指定 collection 裡所有 document 的資料
 * @param {string} d - 日期的數字 (YYYYMMDD)
 * @returns {Promise<Array<Object>>} - 回傳一個包含所有文件資料的陣列
 */
export default async function getonedayticket(d) {
  const configStore = useConfigStore();
  try {
    const colRef = collection(firestore, `tickets/${configStore.store}/D${d}`);
    const snapshot = await getDocs(colRef);
    const docsArray = [];

    snapshot.forEach(doc => {
      docsArray.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    console.log(`Fetched ${docsArray.length} tickets for date ${d}`);
    return docsArray;
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return [];
  }
}
