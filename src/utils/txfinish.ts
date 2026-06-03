
import dbHandler from "src/utils/dbhandler";
import { useConfigStore } from "src/stores/config";
import { saleStore } from "src/stores/sales";
import type { Ticket } from "src/types/ticket";

type TxFinishCallback = (error: Error | null, ticket?: Ticket) => void

export default async function txFinish(tkt: Ticket | null = null, cb: TxFinishCallback | null = null): Promise<Ticket> {
  const configStore = useConfigStore();
  const store = saleStore();
  const ticket = tkt ?? (store.lastTicket as Ticket | null) ?? null;

  if (!ticket) {
    const error = new Error("Missing ticket");
    console.error("txFinish called without ticket data");
    if (typeof cb === "function") cb(error);
    throw error;
  }

  ticket.staff = ticket.staff || configStore.user || "Frog Retail";
  ticket.status = 0;
  ticket.ts2 = (new Date()).getTime();

  await dbHandler.postOrder(ticket);

  if (typeof cb === "function") cb(null, ticket);
  return ticket;
}
