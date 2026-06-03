// this stamp the sequence number
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { firestore } from 'src/boot/firebase';
import { useConfigStore } from 'src/stores/config';

export default async function seq() {
  const configStore = useConfigStore();
  const seqRef = doc(firestore, `sequence/${configStore.store}`);

  const docSnap = await getDoc(seqRef);
  if (!docSnap.exists()) {
    await setDoc(seqRef, { seq: 1 });
    return 1;
  } else {
    const data = docSnap.data();
    const theSeq = (data.seq || 0) + 1;
    await updateDoc(seqRef, { seq: theSeq });
    return theSeq;
  }
}
