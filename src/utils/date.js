
let date = {

  // Order Number is the PGID
getLocalTS: () => {
  const ts = new Date();
  const y = ts.getFullYear();
  var m = ts.getMonth() + 1;
  if(m < 10) m = '0'+m;
  var d = ts.getDate();
  if(d < 10) d = '0' + d;
  var h = ts.getHours();
  if(h < 10) h = '0' + h;
  var mm = ts.getMinutes();
  if(mm < 10) mm = '0' + mm;
  var s = ts.getSeconds();
  if(s < 10) s = '0' + s;

  const dt = `${y}${m}${d}`;
  const ds = `${h}${mm}${s}`;
  return [dt,ds];

},


  createDateTime: () => {
    const t = new Date();
    const y = t.getFullYear();
    var m = t.getMonth() + 1;
    if(m < 10) m = '0' + m;
    var d = t.getDate();
    if(d < 10) d = '0' + d;
    var h = t.getHours();
    if(h < 10) h = '0' + h;
    var mm = t.getMinutes();
    if(mm < 10) mm = '0' + mm;
    var s = t.getSeconds();
    if(s < 10) s = '0' + s;

    return `${y}${m}${d}${h}${mm}${s}` ;

},
	d2Date: (d) => {
		let y = 2000 + Math.floor(d / 1000);
		let m = Math.floor((d % 1000)/32);
		if (m < 10 ) m = '0' + m;
		let d0 =  ( (d %1000) % 32);
		if( d0 < 10) d = '0' + d0;

		return `${y}-${m}-${d0}`;
	},

	getD: (y,m,d) => {
		// console.log(`Y:${y} M:${m} D:${d}`);
		return (y - 2000) * 1000 + (m * 32) + d;
	},


	getDN: function(d = null){
		if(d == null)
      d = (new Date());
    else
      d = new Date(d*1);

		let y = d.getFullYear();
		let m = d.getMonth() + 1;
		let dd = d.getDate();

		return this.getD(y,m,dd);
	},

	getMonth : (d = null) => {

		if((typeof d) == "object")
			return d.getMonth() + 1;

		let theDate = d ? new Date(d) : new Date();
		return theDate.getMonth() + 1;
	},

	getDate : (d = null) => {

		if((typeof d) == "object")
			return d.getDate();

		let theDate = d ? new Date(d) : new Date();

		return theDate.getDate();

	},

	getYear : (d = null) => {
		if((typeof d) == "object")
			return d.getFullYear();

		let theDate = d ? new Date(d) : new Date();
		return theDate.getFullYear();
	},

	getHours : () => {
		//console.log("date.js: 25 : " + d);
		// if((typeof d) == "object")
		// 	return d.getHours();
    return (new Date()).getHours();

	},

	getMinutes : (d = null) => {

		if((typeof d) == "object")
			return d.getMinutes();

		let theDate = d ? new Date(d) : new Date();
		return theDate.getMinutes();
	},

	getSeconds: (d = null) => {

		if((typeof d) == "object")
			return d.getSeconds();

		let theDate = d ? new Date(d) : new Date();
		return theDate.getSeconds();
	},

	getTimestamp: (ts = null) => {
		let d = new Date(ts);

		let h = d.getHours();
		if (h < 10) h = "0" + h;

		let m = d.getMinutes();
		if (m < 10 ) m = "0" + m;

		let s = d.getSeconds();
		if (s < 10) s = "0" + s;

		//console.log("date:93,before return:" + `${h}:${m}:${s}`);
		return `${h}:${m}:${s}`;
	},

	ts2Date: function(ts) {
		let d = new Date(ts);
		let dn = this.getDN(d);
		return this.d2Date(dn);
	},

	getTstr: function(ts)  {
		//let d = new Date(ts);
		return `${date.ts2Date(ts)} ${date.getTimestamp(ts)}`;
	}


};

export {date as default};

/*
private void sendCreditCardTransaction() {  // 信用卡交易
        YourAppRequest appRequest = getAppRequest();  // 你的app request
        ...
        // TODO 設定appRequest的參數
        ...
        appRequest.setPayModeId(Constant.PAY_MODE_ID_CREDIT_CARD);

        ActionDetails actionDetails = getTransactionActionDetails(appRequest);

        Intent intent = new Intent();
        intent.putExtra(Constant.INTENT_EXTRA_KEY_REQUEST_ACTION_DETAILS, actionDetails);
        intent.setClassName(PACKAGE_NAME, TARGET_ACTIVITY_NAME);
        this.startActivityForResult(intent, yourRequestCode);
    }


*/
