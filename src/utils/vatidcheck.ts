

export default function vatidcheck(taxid) {
  if(taxid.length != 8) return false;

  const factors = [1,2,1,2,1,2,4,1];
  const valid = false;

  let checksum = 0;
  for(let i=0; i < 8; i++) {
      checksum += Math.floor(taxid[i] * factors[i]/10) + (taxid[i] * factors[i])%10;
  }

  if(checksum % 5 == 0){
      return true;
  } else if(taxid[6] == '7') {
      return (checksum + 1) % 5 == 0;
  } else
      return false;
}

// module.exports = vatidcheck;
