/* global IminPrinter */
/* eslint-disable no-case-declarations */
import { boot } from 'quasar/wrappers'
import mitt from 'mitt'
import pqueueHandler from 'src/utils/pqueuehandler';
import emitter from 'src/utils/eventbus';
import { useConfigStore } from 'src/stores/config';

// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async ({app}/* { app, router, ... } */) => {
  // something to do
  const configStore = useConfigStore();
  if (configStore.store) {
    configStore.startItemsSync();
  }

 // const emitter = mitt();



  window.locals = {

        emitter: emitter,
        calledByNative: function(s) {
        //console.log("calledByNative",s);
          var parts = s.split("/");

          let loc = "zh";
          //console.log("called by native:" + s);
          var lastBT;
          //var tbpimg; // to be printed image
          switch(parts[0])
          {

            case "N3CPAY":
              // window.locals.emitter.emit("ALERT", { "message": s });
               console.log("N3CPAY:local:30",parts[1]);
              let n3c = s.slice(7);
              // console.log("N3CPAY", s);
               console.log("N3CPAY:33", n3c);
              emitter.emit("N3CPAY",{payresult:n3c});
              break;

              case "N3CREFUND":
                 console.log("N3CREFUND is received");
                 let n3cRefund = s.slice(10);
                 console.log("N3CREFUND", n3cRefund);
                 emitter.emit("N3CREFUND",{payresult:n3cRefund});
                 break;

            case "N3CSETTLE":
              console.log("N3CSETTLE",s);
              break;

            case "N3CDEBUG":
              console.log("N3CDEBUG",s);
              break;


            case "CARRIER":
              console.log("carrier",parts[1]);
              emitter.emit("CARRIER",{carrier:parts[1]}); // / 被拿掉，要補回來
              break;

            case "PAYCODE":
              console.log("paycode",parts[1]);
              emitter.emit("SCANPAY",{paycode:parts[1]});
              break;

            case "BTOK":
              window.hasSunmi = typeof window !== 'undefined' && window.NATIVE && typeof window.NATIVE.hasSunmi === 'function' ? window.NATIVE.hasSunmi() : false;
              break;

            case "PRTOK":
              pqueueHandler();
              break;

            case "TSBPAY":
                console.log("TSBPAY",parts[1]);
                emitter.emit("TSBPAY",{payresult: parts[1]});
                break;

            case "TSBREFUND":
                console.log("TSBREFUND",parts[1]);
                emitter.emit("TSBREFUND",{payresult: parts[1]});
                break;

            case "IMG":
            // console.log("img len", parts.length);

            // prepare data for printing
            var imgdata = `data:image/png;base64,${s.substring(4)}`;
            if (typeof IminPrinter !== 'undefined') {
              var iminP = new IminPrinter();
              iminP.connect().then(async (isConnected) => {
                  if(isConnected) {
                    await iminP.printSingleBitmap(imgdata);
                    await iminP.printAndFeedPaper(100)
                    await iminP.partialCut()
                  }
               });
            } else {
              console.warn('IminPrinter is not available');
            }
              break;

            case "BTF" :
             // lastBT = webix.storage.local.get("btused") || "";
              if( (parts[2] == "00:11:22:33:44:55" || parts[2] == window.btused) )
              {
                console.log("BTF+used",parts[2]);
                if (typeof window !== 'undefined' && window.NATIVE && typeof window.NATIVE.btConnect === 'function') {
                  console.log("do bt connect");
                  window.NATIVE.btConnect(parts[2]);
                } else {
                  console.warn('NATIVE.btConnect is not available');
                }
              }

              emitter.emit("BTF",{name:parts[1],addr:parts[2]});
              break;

            case "NOBT":
              console.log("this device has no bluetooth");
              //window.plugins.toast.showShortCenter(this.strings.NOBT[loc]);
              break;

            case "BTI":
              console.log("BT initialized");
              break;

            case "BTDISC":

              //window.plugins.toast.showShortCenter("藍牙斷線了");
              console.log("bluetooth disconnected");
              window.btConnected = false;

              break;

            case"BTCF":

              console.log("BT connect failed.");
              emitter.emit("BTCF",{message:"藍牙連線失敗！"});
              window.btConnected = false;
              //webix.storage.local.remove("btaddr");
              break;

            case "BTCN":
              console.log("locals:BTCN","bluetooth connected");
              window.btConnected = true;
              emitter.emit("BTCN",{message:"藍牙連線成功！"});
              break;

            case "SDPF":
              //window.plugins.toast.showShortCenter("藍牙掃描完成");

              emitter.emit("SDPF",{message:"藍牙掃描完成!"});
              break;

            case "SYSMSG":
              console.log(parts[1]);
              break;

            case "IPADDR":
              //webix.storage.local.put("ipaddr",parts[1]);
              console.log("ipaddr:" + parts[1]);
              break;
          }
        },

      };


  app.config.globalProperties.$locals = window.locals;

})


//{"Trans_Acct":"","Trans_Amount":52,"Trans_Hmac":"F1B138E57C5A2886A7685BFC9FEF9162C89AFD2682030EC2436D4D7F47F885EF","Trans_NFC_Type":"1","Trans_Orderid":"INV1724076078674","Trans_Orderid_Ori":"","Trans_Period":0,"Trans_Resp_Code":"0000","Trans_Resp_Msg":"交易完成","Trans_Timestamp":"20240819220118","Trans_Type":"01","Trans_Wallet_Code":"NFC","Trans_Wallet_Type":"03","cross_app_id":"net.mobiwinner.einv"}
