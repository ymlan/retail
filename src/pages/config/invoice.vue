<template>
  <q-page padding class="q-pa-md">
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>發票資料</q-toolbar-title>
    </q-toolbar>

    <div>
      <div class="row items-center q-gutter-sm q-mb-md">
        <datebar @datepicked="doQuery" class="col" />
        <q-btn
          color="positive"
          icon="download"
          label="下載 Excel"
          @click="exportTable"
          :disable="invData.length === 0"
        />
      </div>

      <q-table
        style="height:560px;"
        :rows="invData"
        :columns="columns"
        row-key="seq"
        flat
        dense
        hide-bottom
        virtual-scroll
        v-model:pagination="pagination"
        :rows-per-page-options="[0]"
      >
        <template v-slot:body-cell-invamount="props">
          <q-td :props="props" align="right">
            {{ props.row.invamount }}<span v-if="props.row.status==-1" class="text-red">(已作廢)</span>
          </q-td>
        </template>

        <template v-slot:body-cell-actions="props">
          <q-td align="center">
            <q-btn
              dense
              color="primary"
              @click="reprint(props.row.seq)"
              label="補印"
              class="q-mr-xs"
            />
            <q-btn
              dense
              color="negative"
              @click="作廢(props.row.seq)"
              label="作廢"
            />
          </q-td>
        </template>
      </q-table>
    </div>

    <q-dialog v-model="counting">
      <q-card class="row flex flex-center items-center justify-center" style="border-radius:16px;height: 320px; width: 480px;">
        <q-spinner color="primary" size="3.5em" />
        <div class="text-h5 q-pl-md">資料處理中 ...</div>
      </q-card>
    </q-dialog>

    <q-dialog v-model="prompt" persistent position="top">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">授權密碼/發票隨機碼</div>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <q-input dense v-model="random4" autofocus @keyup.enter="prompt = false" />
        </q-card-section>
        <q-card-actions align="right" class="text-primary">
          <q-btn flat label="取消" v-close-popup />
          <q-btn flat label="作廢發票" v-close-popup @click="doVoid"/>
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { collection, query, getDocs, getDoc, doc } from "firebase/firestore";
import { exportFile, useQuasar } from "quasar"; // 引入匯出工具
import datebar from "src/components/datebar.vue";
import reprint from "src/utils/reprint";
import voidFanyu from "src/utils/voidfanyu";

const columns = [
  {
    name: "invdate",
    label: "發票日期",
    field: row => row.invoice?.invDate || "",
    align: "left"
  },
  {
    name: "invno",
    label: "發票號碼",
    field: row => row.invoice?.invNo || "",
    align: "left"
  },
  { name: "invamount", label: "發票金額", field: "invamount", align: "left" },
  { name: "actions", label: "操作", align: "center" },
];

export default {
  components: { datebar },
  data: () => {
    return {
      invData: [],
      counting: false,
      prompt: false,
      random4: "",
      columns: columns,
      theTkt: null,
      $q: null,
      startD: "",
      endD: "",
      pagination: {
        rowsPerPage: 0
      }
    };
  },
  methods: {
    // 匯出 Excel 功能
    exportTable() {
      // 定義 CSV 標題列
      const header = ['發票日期', '發票號碼', '發票金額', '狀態'];

      // 格式化資料列
      const rows = this.invData.map(row => [
        row.invoice?.invDate || '',
        row.invoice?.invNo || '',
        row.invamount,
        row.status === -1 ? '已作廢' : '正常'
      ]);

      // 合併標題與資料並轉為 CSV 字串
      const content = [header, ...rows]
        .map(e => e.join(","))
        .join("\r\n");

      // 使用 Quasar 工具進行匯出，加上 \ufeff (BOM) 防止中文亂碼
      const status = exportFile(
        `小青蛙發票匯出_${this.startD}-${this.endD}.csv`,
        "\ufeff" + content,
        "text/csv"
      );

      if (status !== true) {
        this.$q.notify({
          message: "下載失敗，請檢查瀏覽器權限",
          color: "negative",
          icon: "warning"
        });
      }
    },

    作廢(seq) {
      let found = this.invData.findIndex(t => t.seq == seq);
      this.theTkt = this.invData[found];
      this.prompt = true;
    },

    async doVoid() {
      let invoice = this.theTkt.invoice;
      if (this.random4 != invoice?.randomNumber) {
        this.$q.dialog({
          title: "授權失敗",
          message: "請確認有收回發票，請檢查發票上的授權碼"
        });
        return;
      }

      const d = this.theTkt.d;
      const tRef = doc(window.firestore, `tickets/${window.store}/D${d}/TX${this.theTkt.txid}`);
      const ticket = (await getDoc(tRef)).data();

      if (ticket.pgid) {
        switch (ticket.pgid) {
          case "machine":
            if (window.NATIVE) {
              window.NATIVE.setReceiptNo(ticket.pgid.receiptno);
              window.NATIVE.setApproveNo(ticket.pgid.approval);
              const result = JSON.parse(window.NATIVE.tapcard(ticket.pgid.saleamt, 2));
              if (result.resp == '0000') {
                voidFanyu(ticket, this.doQuery, this.$q);
              } else {
                this.$q.dialog({ title: "退款失敗", message: "請重新操作" });
              }
            } else {
              this.$q.dialog({ title: "無法操作", message: "本功能只有在有刷卡機的時候有作用" });
            }
            break;
          default: break;
        }
      } else {
        voidFanyu(ticket, this.doQuery, this.$q);
      }
    },

    reprint(seq) {
      let found = this.invData.findIndex(t => t.seq == seq);
      if (found != -1) {
        reprint(this.invData[found], this.$q);
      }
    },

    async _getOne(dn) {
      let q = query(collection(window.firestore, `tickets/${window.store}/D${dn}`));
      const querySnapshot = await getDocs(q);
      querySnapshot.forEach((doc) => {
        let data = doc.data();
        if (!data.reversed &&  data.status != -1) {
          this.invData.push(data);
        }
      });
     // this.invData = querySnapshot.docs.filter(doc => !doc.data().reversed  && doc.data().status != -1).map(doc => doc.data());
    },

    async doQuery(e) {
      if (e) {
        this.startD = e.startD;
        this.endD = e.endD;
      }
      this.counting = true;
      this.invData = [];
      const startD = e?.startD || this.startD;
      const endD = e?.endD || this.endD;
      for (var i = startD; i <= endD; i++) {
        if ((i % 1000) == 416) i += 617;
        await this._getOne(i);
      }
      this.counting = false;
    }
  },

  mounted: async function() {
    this.$q = useQuasar();
  }
}
</script>
