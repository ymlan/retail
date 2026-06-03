
import sha256 from 'js-sha256';

const fromHexString = (hexString) =>
  Uint8Array.from(hexString.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)));

const toHexString = (bytes) =>
  bytes.reduce((str, byte) => str + byte.toString(16).padStart(2, '0'), '');
  
export default function eInv3Hash(key,data) {
    const hash = sha256.hmac.create(key);
    hash.update(data);
    const a = hash.hex();
    const str = String.fromCharCode.apply(null, new Uint8Array(fromHexString(a)));
   // console.log("atob",btoa(str));
    return btoa(str);
}
 
