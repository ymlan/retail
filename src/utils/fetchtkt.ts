
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from 'src/boot/firebase';
import { useConfigStore } from 'src/stores/config';

export default async function fetchtkt(dn, txid) {
  const configStore = useConfigStore();
  const docRef = doc(firestore, `tickets/${configStore.store}/D${dn}/TX${txid}`);
  const theDoc = await getDoc(docRef);
  if (theDoc.exists()) {
    return theDoc.data();
  } else {
    return null;
  }
}
