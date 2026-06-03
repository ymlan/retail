import axios from "axios";
import printer from "src/utils/printer";
import txFinish from "src/utils/txfinish";
import eInv3Hash from "src/utils/einv3hash";
import log, { logger } from "src/utils/log";
import cropBase64JpegAsync from "src/utils/cropjpg";
import { useConfigStore } from "src/stores/config";
import { APP_CONFIG } from 'src/config/app.config'
import { createDateTime } from './date';
import type { QVueGlobals } from 'quasar'
import type { Ticket } from 'src/types/ticket'
import type { EInvoiceConfig, EInvoiceRequest, EInvoiceResponse } from 'src/types/einvoice'

type QuasarUi = Pick<QVueGlobals, 'dialog' | 'notify'>

/**
 * 核心執行函式
 */
export default async function eInv3(ticket: Ticket, q: QuasarUi | null = null): Promise<Ticket> {
  const configStore = useConfigStore();
  
  // 檢查設定
  if (!configStore.fanyu) {
    q?.dialog({ title: '錯誤', message: '找不到發票設定 (configStore.fanyu)' });
    throw new Error('找不到發票設定 (configStore.fanyu)');
  }

  const config = { ...(configStore.fanyu as unknown as EInvoiceConfig) };
  const isNative = !!window.NATIVE;
  const baseUrl = config.real ? APP_CONFIG.EINV_API_PROD_BASE : APP_CONFIG.EINV_API_TEST_BASE;

  // 封裝共用 Request 結構
  const buildReqObj = (ts: string, reqData: Record<string, unknown>): EInvoiceRequest => ({
    companyID: config.taxid,
    userID: config.uid,
    auth: btoa(config.pwd),
    createDateTime: ts,
    signatureValue: eInv3Hash(config.key, ts),
    reqData
  });

  // 內部請求函數：支援 Web axios 與 Native proxypost
  async function callApi(url: string, data: EInvoiceRequest): Promise<EInvoiceResponse> {
    if (isNative) {
      const headers = { "Content-type": "application/json" };
      if (!window.NATIVE?.proxypost) throw new Error('Native proxy is unavailable');
      const result = window.NATIVE.proxypost(url, JSON.stringify(data), JSON.stringify(headers));
      try {
        return JSON.parse(result);
      } catch (e) {
        logger.error("JSON 解析失敗", { res: result });
        throw new Error(`JSON 解析失敗: ${(e as Error).message}`);
      }
    }

    // Web 版本透過 Proxy 轉接
    const { data: respData } = await axios.post(APP_CONFIG.EINV_PROXY_URL, {
      url,
      postobj: JSON.stringify(data)
    });
    return respData;
  }

  // 取得 PDF 邏輯
  async function getPDF(invoiceData: NonNullable<EInvoiceResponse['respData']>): Promise<void> {
    try {
      const ts = createDateTime();
      const pdfUrl = `${baseUrl}/getInvoiceB2CPDF`;
      const cut = ticket.taxid ? 0 : 1;

      const pdfObj = buildReqObj(ts, {
        invNo: invoiceData.invNo,
        invDate: invoiceData.invDate,
        ranNo: invoiceData.randomNumber,
        sellerID: config.taxid,
        rtnType: "JPG"
      });

      const res = await callApi(pdfUrl, pdfObj);
      if (res.respData?.b2c_PDF) {
        const jpgStr = await cropBase64JpegAsync(res.respData.b2c_PDF, cut);
        const invImg = `<img src="${jpgStr}" style="width:110%;margin-left:auto;margin-right:auto"></img>`;
        await printer.printInvoice2(invImg, String(ticket.txid));
        await txFinish(ticket);
      } else {
        logger.error("無法取得發票圖檔 (b2c_PDF empty)", { ticket, res });
        throw new Error("無法取得發票圖檔 (b2c_PDF empty)");
      }
    } catch (e) {
      logger.error("PDF Error", { message: (e as Error).message, ticket });
      q?.notify({ type: 'negative', message: `發票已開立，但取得圖檔失敗：先印明細。${(e as Error).message}` });
      log({ type: "error", message: `PDF Error: ${(e as Error).message}`, ticket });
      await printer.printTicket(ticket);
      await txFinish(ticket); // 還是要結束交易，否則會卡住
    }
  }

  // 開立發票主循環
  async function startIssue(): Promise<Ticket> {
    const url = `${baseUrl}/openInvoice`;

    // 計算金額與明細
    let total = 0;
    const invDetail = ticket.orderContent
      .filter((o) => o.category !== 'payment')
      .map((o, idx) => {
        const qty = o.qty || 1;
        const realprice = o.price + (o.modifiers?.[0]?.price || 0);
        const unitPrice = Number((realprice / qty).toFixed(4));
        total += Math.round(unitPrice * qty);
        return {
          quantity: qty,
          unit: "份",
          unitprice: unitPrice,
          amount: realprice,
          sequenceNumber: idx + 1,
          description: o.item || '一般商品'
        };
      });

    for (let currentRetry = 0; currentRetry <= APP_CONFIG.MAX_RETRY; currentRetry++) {
      try {
        const ts = createDateTime();
        const reqObj = buildReqObj(ts, {
          orderID: `${ticket.txid}`,
          process_type: "C",
          sellerID: config.taxid,
          buyerID: ticket.taxid || "00000000",
          buyerName: ticket.taxid || "0000000000",
          invoiceType: "07",
          donateMark: "0",
          carrierType: ticket.carrier ? "3J0002" : "",
          carrierID1: ticket.carrier || "",
          carrierID2: ticket.carrier || "",
          printMark: ticket.carrier ? "N" : "Y",
          salesAmount: ticket.taxid ? Math.round(total / 1.05) : total,
          freetaxSalesamount: "0",
          zerotaxSalesamount: "0",
          taxType: "1",
          taxrate: "0.05",
          taxAmount: ticket.taxid ? total - Math.round(total / 1.05) : 0,
          totalAmount: total,
          Details: invDetail
        });

        const res = await callApi(url, reqObj);

        if (res.statusCode === '0' && res.respData) {
          ticket.invoice = { ...res.respData, source: "einv3" };
          if (!ticket.carrier) {
            await getPDF(res.respData);
          } else {
            q?.notify({ type: 'positive', message: '發票開立成功，已存載具' });
            await printer.printTicket(ticket, String(ticket.txid));
            await txFinish(ticket);
          }
          return ticket;
        } else {
          logger.error("發票開立失敗", { res });
          throw new Error(`${res.statusDesc} 錯誤碼: ${res.statusCode}`);
        }

      } catch (err) {
        logger.error("Issue Error", { message: (err as Error).message, ticket });

        if (currentRetry < APP_CONFIG.MAX_RETRY) {
          q?.notify({ message: `發票開立失敗，2秒後嘗試第 ${currentRetry + 1} 次重試...`, color: 'warning' });
          await new Promise(resolve => setTimeout(resolve, 2000));
        } else {
          // 最終失敗處理
          const message = (err as Error).message;
          q?.dialog({ title: '發票開立最終失敗', message: `原因：${message}。系統將先行結帳。` });
          const errorHtml = `<div style='width:380px'><h2>發票連線失敗，已記錄交易，請事後補開。</h2><p>${message}</p></div>`;
          await printer.printJob({
            printer: "ticket",
            ip: configStore.prtcfg?.ticketip || '0,0,0,0',
            port: Number(configStore.prtcfg?.ticketport) || 0,
            dataUrl: errorHtml
          });
          await printer.printTicket(ticket);
          await txFinish(ticket);
          return ticket;
        }
      }
    }

    return ticket;
  }

  await startIssue();
  return ticket;
}
