
import dbHandler from "src/utils/dbhandler";
import printer from "src/utils/printer";

export default function txFinish(tkt = null, cb = null) {

	const ticket = tkt ?? window.ticket ?? null;

	if(!ticket) {
		console.error("txFinish called without ticket data");
		if(typeof cb === "function") cb(new Error("Missing ticket"));
		return;
	}

	ticket.staff = ticket.staff || window.user || "Frog Retail";
  ticket.status = 0;
	ticket.ts2 = (new Date()).getTime();
  // if("pgid" in ticket){
  //   ticket.fee = (ticket.invamount * 0.019 * 1.05).toFixed(2) * 1;
  // }

// printer.printTicket(ticket here)
//console.log("calling dbHandler");
// 有發票時候要從 eInv3 那邊來印東西
//console.log("tktfinish", ticket);
// if(!ticket.reversed)
//   printer.printTicket(ticket);

dbHandler.postOrder(ticket);

if(typeof cb === "function") cb(null, ticket);

}
