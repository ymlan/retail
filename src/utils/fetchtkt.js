
import { doc, getDoc } from 'firebase/firestore';

export default async function fetchtkt(dn,txid) {

  const docRef = doc(window.firestore,`tickets/${window.store}/D${dn}/TX${txid}`);
  const theDoc = await getDoc(docRef);
  if(theDoc.exists){
    return theDoc.data();
  } else {
    return null;
  }

}
