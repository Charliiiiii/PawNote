const app = getApp();
const storage = require("../../utils/storage.js");
const dateUtil = require("../../utils/date.js");

const TYPES = ["疫苗", "体内驱虫", "体外驱虫", "内外同驱"];
const INTERVALS = [30, 60, 90];

Page({
  data: {
    pet: null,
    typeLabels: TYPES,
    typeIndex: 0,
    isVaccine: true,
    intervalLabels: ["30 天", "60 天", "90 天"],
    intervalIndex: 1,
    vName: "",
    vLast: "",
    vNext: "",
    vNote: "",
    today: "",
    vlist: [],
    editId: "",
    vLast: "",
    vNext: "",
  },

  onShow() {
    this.load();
  },

  load() {
    const pets = storage.getPets();
    let pid = app.globalData.currentPetId || wx.getStorageSync("currentPetId");
    const pet = pets.find((p) => p._id === pid) || null;
    const today = dateUtil.todayStr();
    const all = storage.getVaccines().filter((x) => x.petId === pid);
    const vlist = all
      .sort((a, b) => (a.nextDate < b.nextDate ? 1 : -1))
      .map((x) => ({
        ...x,
        overdue: dateUtil.daysBetween(x.nextDate, today) > 0,
      }));
    const vLast = this.data.editId ? this.data.vLast : this.data.vLast || today;
    this.setData(
      {
        pet,
        vlist,
        today,
        vLast,
      },
      () => {
        if (!this.data.editId) this.recalcNext();
      }
    );
  },

  onTypePick(e) {
    const typeIndex = Number(e.detail.value);
    const isVaccine = typeIndex === 0;
    this.setData({ typeIndex, isVaccine }, () => this.recalcNext());
  },

  onIntervalPick(e) {
    this.setData({ intervalIndex: Number(e.detail.value) }, () =>
      this.recalcNext()
    );
  },

  onName(e) {
    this.setData({ vName: e.detail.value });
  },

  onNote(e) {
    this.setData({ vNote: e.detail.value });
  },

  onLast(e) {
    this.setData({ vLast: e.detail.value }, () => this.recalcNext());
  },

  onNext(e) {
    this.setData({ vNext: e.detail.value });
  },

  recalcNext() {
    const { vLast, typeIndex, intervalIndex, isVaccine } = this.data;
    if (!vLast) return;
    let days = 365;
    if (!isVaccine) days = INTERVALS[intervalIndex] || 30;
    const next = dateUtil.addDays(vLast, days);
    this.setData({ vNext: next });
  },

  saveV() {
    const pet = this.data.pet;
    if (!pet) return;
    const type = TYPES[this.data.typeIndex];
    const interval = this.data.isVaccine
      ? 365
      : INTERVALS[this.data.intervalIndex] || 30;
    if (!this.data.vLast || !this.data.vNext) {
      wx.showToast({ title: "请完善日期", icon: "none" });
      return;
    }
    storage.addVaccine({
      _id: this.data.editId || undefined,
      petId: pet._id,
      type,
      name: this.data.vName.trim(),
      lastDate: this.data.vLast,
      nextDate: this.data.vNext,
      interval,
      note: this.data.vNote.trim(),
      done: false,
    });
    wx.showToast({ title: "已保存", icon: "success" });
    this.resetForm();
    this.load();
  },

  resetForm() {
    const today = dateUtil.todayStr();
    this.setData({
      editId: "",
      typeIndex: 0,
      isVaccine: true,
      intervalIndex: 1,
      vName: "",
      vNote: "",
      vLast: today,
      vNext: dateUtil.addDays(today, 365),
    });
  },

  cancelEdit() {
    this.resetForm();
    this.load();
  },

  onEdit(e) {
    const id = e.currentTarget.dataset.id;
    const row = storage.getVaccines().find((x) => x._id === id);
    if (!row) return;
    const typeIndex = TYPES.indexOf(row.type);
    const isVaccine = row.type === "疫苗";
    let intervalIndex = 1;
    if (!isVaccine) {
      const ii = INTERVALS.indexOf(row.interval);
      intervalIndex = ii >= 0 ? ii : 1;
    }
    this.setData({
      editId: id,
      typeIndex: typeIndex >= 0 ? typeIndex : 0,
      isVaccine,
      intervalIndex,
      vName: row.name,
      vLast: row.lastDate,
      vNext: row.nextDate,
      vNote: row.note || "",
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 200 });
  },

  onDone(e) {
    const id = e.currentTarget.dataset.id;
    const row = storage.getVaccines().find((x) => x._id === id);
    if (!row) return;
    const today = dateUtil.todayStr();
    const next = dateUtil.addDays(today, row.interval);
    storage.addVaccine({
      ...row,
      lastDate: today,
      nextDate: next,
      done: false,
    });
    wx.showToast({ title: "已更新下次日期", icon: "success" });
    this.load();
  },

  onDel(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: "删除",
      content: "确定删除这条记录？",
      success: (res) => {
        if (res.confirm) {
          storage.deleteVaccine(id);
          wx.showToast({ title: "已删除", icon: "none" });
          this.load();
        }
      },
    });
  },
});
