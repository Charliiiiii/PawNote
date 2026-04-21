const app = getApp();
const storage = require("../../utils/storage.js");

Page({
  data: {
    pets: [],
    currentId: "",
  },

  onShow() {
    const pets = storage.getPets();
    const currentId =
      app.globalData.currentPetId || wx.getStorageSync("currentPetId") || "";
    this.setData({ pets, currentId });
  },

  select(e) {
    const id = e.currentTarget.dataset.id;
    app.setCurrentPetId(id);
    this.setData({ currentId: id });
    wx.showToast({ title: "已切换", icon: "success" });
    setTimeout(() => wx.navigateBack(), 300);
  },

  add() {
    wx.navigateTo({ url: "/pages/pet/pet-add" });
  },

  editCurrent() {
    const id = this.data.currentId;
    if (!id) return;
    wx.navigateTo({ url: "/pages/pet/pet-edit?id=" + id });
  },
});
