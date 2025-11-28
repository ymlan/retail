// this stamp the sequence number
import { doc, getDoc,setDoc,updateDoc } from 'firebase/firestore';

export default function seq(fdb) {

	let seqRef = doc(window.firestore,`sequence/${window.store}`);
	let theSeq = -1;

  return getDoc(seqRef).then(doc => {
    if(!doc.exists()) {
      setDoc(seqRef,{seq:1});
      return 1;
    } else {
      let data = doc.data();
				let theSeq = data.seq + 1;
				// if(theSeq == 10000) {
				// 	updateDoc(seqRef,{seq:0});
				// } else {
					updateDoc(seqRef,{seq:theSeq});
				//}
				return theSeq; //(theSeq < 10000) ? theSeq : 1;
    }
  });
	// return fdb.runTransaction(function(tx){
	// 	return tx.get(seqRef).then(doc => {
	// 		if(!doc.exists){
	// 			theSeq = 1;
	// 			tx.set(seqRef,{seq:theSeq});
	// 			theTkt.seq = theSeq;
	// 			return theSeq;
	// 		} else {
	// 			let data = doc.data();
	// 			theSeq = data.seq + 1;
	// 			if(theSeq == 10000) {
	// 				tx.update(seqRef,{seq:0});
	// 			} else {
	// 				tx.update(seqRef,{seq:theSeq});
	// 			}
	// 			return theSeq || 1;
	// 		}
	// 	});
	// }).then(s => {
	// 	return s || 1;
	// });

}
