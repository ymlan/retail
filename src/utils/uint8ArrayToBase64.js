
export default function uint8ArrayToBase64(uint8Array) {
  // Convert the UInt8Array to a binary string
  const binaryString = Array.from(uint8Array, byte => String.fromCharCode(byte)).join('');
  // Convert the binary string to a base64-encoded string
  return btoa(binaryString);
}
