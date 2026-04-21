const storage = require("./utils/storage.js");

App({
  globalData: {
    currentPetId: "",
  },

  onLaunch() {
    storage.initIfNeeded();
    const id = wx.getStorageSync("currentPetId") || "";
    this.globalData.currentPetId = id;
  },

  setCurrentPetId(id) {
    this.globalData.currentPetId = id;
    wx.setStorageSync("currentPetId", id || "");
  },
});
