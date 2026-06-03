const returnHandler =  {

  basePrice : 0,
  tktdiscount : 0,

  getBasePrice: (tkt) => {
    if(!tkt) return 0;
    // item price 是已經加總過的

      // tbc is to be counted, 列入計算的項目
      const tbc = tkt.orderContent.filter(item => item.category != 'payment' && item.category != 'discount' );
      console.log("getbaseprice", tbc);
      const basePrice = tbc.reduce((acc, item) => {
        return acc + (item.price + (item.modifiers?.reduce((mSum, mod) => mSum + mod.price , 0) || 0)) ;
      }, 0);

      returnHandler.basePrice = basePrice;
      returnHandler.tktdiscount = tkt.orderContent.filter(item => item.category == 'discount' ).reduce((acc, item) => {
        return acc + item.price;
      }, 0);
      return basePrice;

    },

    getReturnPrice: (item) => {
      let rtPrice = 0;
      const basePrice = returnHandler.basePrice;
      const tktdiscount = returnHandler.tktdiscount;
      const itemprice = item.price + (item.modifiers?.reduce((mSum, mod) => mSum + mod.price , 0) || 0);
      if(basePrice === 0 || basePrice === null) {
        console.warn("basePrice is 0 or null, returning item.price");
        return item.price;
      }

      rtPrice = (itemprice + itemprice/basePrice * tktdiscount)/item.qty; // 退款的單價
      // console.log("itemprice", itemprice);
      // console.log("basePrice", basePrice);
      // console.log("tktdiscount", tktdiscount);
      // console.log("rtPrice", rtPrice);
      return Number(rtPrice.toFixed(0));
    }


}

export {returnHandler as default};
