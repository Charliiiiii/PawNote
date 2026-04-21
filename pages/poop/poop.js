const app = getApp();
const storage = require("../../utils/storage.js");
const dateUtil = require("../../utils/date.js");

const STATUS = [
  { k: "ok", label: "成型", icon: "✓" },
  { k: "soft", label: "软便", icon: "~" },
  { k: "bad", label: "拉稀", icon: "!" },
  { k: "urgent", label: "带血", icon: "‼" },
];

Page({
  data: {
    pet: null,
    statuses: STATUS,
    todayStatus: "",
    ym: "",
    cells: [],
    warnText: "",
  },

  curYear: 0,
  curMonth: 0,

  onShow() {
    const d = new Date();
    this.curYear = d.getFullYear();
    this.curMonth = d.getMonth() + 1;
    this.reload();
  },

  reload() {
    const pets = storage.getPets();
    let pid = app.globalData.currentPetId || wx.getStorageSync("currentPetId");
    const pet = pets.find((p) => p._id === pid) || null;
    const today = dateUtil.todayStr();
    const poops = storage.getPoops().filter((x) => x.petId === pid);
    const todayRow = poops.find((x) => x.date === today);
    const warnText = this.checkDiarrhea(poops, pid);
    this.setData({
      pet,
      todayStatus: todayRow ? todayRow.status : "",
      warnText,
    });
    this.buildCalendar();
  },

  checkDiarrhea(poops, petId) {
    const today = new Date(dateUtil.todayStr().replace(/-/g, "/"));
    let streak = 0;
    for (let i = 0; i < 14; i++) {
      const ds = new Date(today);
      ds.setDate(ds.getDate() - i);
      const dsStr = dateUtil.formatYMD(ds);
      const hit = poops.find(
        (x) =>
          x.petId === petId &&
          x.date === dsStr &&
          (x.status === "bad" || x.status === "urgent")
      );
      if (hit) streak++;
      else break;
    }
    if (streak >= 3) return "连续异常排便，建议咨询兽医";
    return "";
  },

  setToday(e) {
    const k = e.currentTarget.dataset.k;
    const pet = this.data.pet;
    if (!pet) return;
    storage.setPoopDay(pet._id, dateUtil.todayStr(), k);
    wx.showToast({ title: "已记录", icon: "success" });
    this.reload();
  },

  onCell(e) {
    const d = e.currentTarget.dataset.d;
    if (!d) return;
    wx.showActionSheet({
      itemList: STATUS.map((s) => s.label),
      success: (res) => {
        const k = STATUS[res.tapIndex].k;
        storage.setPoopDay(this.data.pet._id, d, k);
        wx.showToast({ title: "已更新", icon: "success" });
        this.reload();
      },
    });
  },

  prevM() {
    this.curMonth--;
    if (this.curMonth < 1) {
      this.curMonth = 12;
      this.curYear--;
    }
    this.buildCalendar();
  },

  nextM() {
    this.curMonth++;
    if (this.curMonth > 12) {
      this.curMonth = 1;
      this.curYear++;
    }
    this.buildCalendar();
  },

  buildCalendar() {
    const pad = (n) => (n < 10 ? "0" + n : "" + n);
    const y = this.curYear;
    const m = this.curMonth;
    const ym = y + "年" + m + "月";
    const first = new Date(y, m - 1, 1).getDay();
    const lastDate = new Date(y, m, 0).getDate();
    const pid = app.globalData.currentPetId || wx.getStorageSync("currentPetId");
    const poops = storage.getPoops().filter((x) => x.petId === pid);
    const prefix = y + "-" + pad(m) + "-";
    const map = {};
    poops.forEach((p) => {
      if (p.date.startsWith(prefix)) map[p.date] = p.status;
    });
    const cells = [];
    for (let i = 0; i < first; i++) cells.push({ empty: true, d: "" });
    for (let day = 1; day <= lastDate; day++) {
      const d = prefix + pad(day);
      const st = map[d];
      let dot = "";
      if (st === "ok") dot = "dot-ok";
      else if (st === "soft") dot = "dot-soft";
      else if (st === "bad") dot = "dot-bad";
      else if (st === "urgent") dot = "dot-urgent";
      cells.push({ empty: false, day, d, dot });
    }
    this.setData({ ym, cells });
  },
});
