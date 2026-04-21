const app = getApp();
const storage = require("../../utils/storage.js");
const dateUtil = require("../../utils/date.js");

Page({
  data: {
    pet: null,
    list: [],
    stats: { count: 0, max: 0, min: 0, avg: "0" },
    formDate: "",
    formWeight: "",
    formNote: "",
    today: "",
  },

  onShow() {
    this.reload();
  },

  reload() {
    const pets = storage.getPets();
    let pid = app.globalData.currentPetId || wx.getStorageSync("currentPetId");
    const pet = pets.find((p) => p._id === pid) || null;
    const all = storage.getWeights().filter((x) => x.petId === pid);
    const list = all.sort((a, b) => (a.date < b.date ? 1 : -1));
    const weights = list.map((x) => x.weight);
    let stats = { count: 0, max: 0, min: 0, avg: "0" };
    if (weights.length) {
      const sum = weights.reduce((a, b) => a + b, 0);
      stats = {
        count: weights.length,
        max: Math.max(...weights),
        min: Math.min(...weights),
        avg: (sum / weights.length).toFixed(2),
      };
    }
    this.setData({
      pet,
      list,
      stats,
      today: dateUtil.todayStr(),
      formDate: dateUtil.todayStr(),
    });
  },

  onFormDate(e) {
    this.setData({ formDate: e.detail.value });
  },

  onFormWeight(e) {
    this.setData({ formWeight: e.detail.value });
  },

  onFormNote(e) {
    this.setData({ formNote: e.detail.value });
  },

  saveForm() {
    const pet = this.data.pet;
    const w = parseFloat(this.data.formWeight);
    if (!pet) return;
    if (isNaN(w) || w <= 0 || w > 200) {
      wx.showToast({ title: "请输入合理体重", icon: "none" });
      return;
    }
    storage.addWeight({
      petId: pet._id,
      weight: w,
      date: this.data.formDate,
      note: this.data.formNote.trim(),
    });
    wx.showToast({ title: "已保存", icon: "success" });
    this.setData({ formWeight: "", formNote: "" });
    this.reload();
  },

  confirmDel(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: "删除记录",
      content: "确定删除这条体重记录吗？",
      success: (res) => {
        if (res.confirm) {
          storage.deleteWeight(id);
          wx.showToast({ title: "已删除", icon: "none" });
          this.reload();
        }
      },
    });
  },
});
