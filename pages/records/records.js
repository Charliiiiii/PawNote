const app = getApp();
const storage = require("../../utils/storage.js");

Page({
  data: {
    tab: "w",
    pet: null,
  },

  onShow() {
    const pets = storage.getPets();
    let pid = app.globalData.currentPetId || wx.getStorageSync("currentPetId");
    const pet = pets.find((p) => p._id === pid) || null;
    this.setData({ pet });
  },

  switchTab(e) {
    const t = e.currentTarget.dataset.t;
    this.setData({ tab: t });
  },
});
