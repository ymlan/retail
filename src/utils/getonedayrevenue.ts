export default function getOneDayRevenue(orderArray) {
  const result = {
    date: null,
    revenue: 0,
    cash: 0,
    card: 0,
    yoyo: 0,
    discount: 0
  };

  if (!Array.isArray(orderArray) || orderArray.length === 0) {
    return result;
  }

  // 因為是多筆交易，取第一筆 txid 的日期即可（或你想改成最早/最晚都行）
  const firstDate = new Date(orderArray[0].txid);
  result.date = firstDate.toISOString().slice(0, 10); // 例如 2025-12-05

  let reversed = 0;
  //const TBC = orderArray.filter(order => order.status != -1 && !order.reversed);
  //console.log("TBC", orderArray.length - TBC.length , orderArray.length, TBC.length );
  for (const order of orderArray) {
    //  if(order.status == -1) console.log("skipped", order);
    if (order.reversed) reversed++;
    const items = order.orderContent || [];

    for (const item of items) {
      const category = item.category;

      if (category === "discount") {
        // 折扣金額 item.price 通常是負數 或 直接減額
        result.discount += item.price;
        result.revenue += item.price;
        continue;
      }

      if (category === "payment") {
        // P01 現金, P02 卡
        if (item.sku === "P01") {
          if (isNaN(item.price) || isNaN(order.change)) console.log(order)
          result.cash += item.price + (order.change || 0); // 找零是正值，支付是負值，最後才改正負
          result.revenue += item.price + (order.change || 0);
        } else if (item.sku === "P02") {
          result.card += item.price;
          result.revenue += item.price;
        } else if (item.sku === "P03") {
          //console.log("this is yoyocard");
          result.yoyo += item.price;
          result.revenue += item.price;
        }
        continue;
      }
      // 商品項目：price 已經是折後價，直接加總
      //result.revenue += order.saleAmt;
    }
    //if(order.saleAmt != order.invamount) console.log("帳不平",order)
    //result.revenue += order.saleAmt;
  }

  result.card = Math.abs(result.card);
  result.cash = Math.abs(result.cash);
  result.yoyo = Math.abs(result.yoyo);
  result.revenue = result.card + result.cash + result.yoyo; // Math.abs(result.revenue);
  result.tktcnt = orderArray.length - reversed * 2; // status == -1 也要扣
  //result.revenue = Math.abs(result.revenue) + result.discount ;
  return result;
}
