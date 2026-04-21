const storage = require("../../utils/storage.js");

Page({
  data: {
    user: {},
    expireText: "",
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const user = storage.getUser();
    let expireText = "";
    if (user.isVip && user.vipExpireDate) {
      const d = new Date(user.vipExpireDate);
      if (d > new Date()) {
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const day = d.getDate();
        expireText = "会员至 " + y + "/" + m + "/" + day;
      }
    }
    this.setData({ user, expireText });
  },

  goMember() {
    wx.navigateTo({ url: "/pages/member/member" });
  },

  requestSubscribe() {
    const tmplIds = [];
    if (!tmplIds.length) {
      wx.showModal({
        title: "配置说明",
        content:
          "请在微信公众平台申请「订阅消息」模板，将模板 ID 填入 pages/mine/mine.js 的 tmplIds 数组后，即可向用户发起授权。",
        showCancel: false,
      });
      return;
    }
    wx.requestSubscribeMessage({
      tmplIds,
      success: () => {
        storage.saveUser({ subscribeAccepted: true });
        wx.showToast({ title: "感谢授权", icon: "success" });
        this.refresh();
      },
      fail: () => {
        wx.showToast({ title: "可稍后在设置中开启", icon: "none" });
      },
    });
  },

  goExport() {
    const user = storage.getUser();
    if (!user.isVip) {
      wx.showModal({
        title: "会员专属",
        content: "数据导出为 CSV 为会员权益，是否前往开通？",
        success: (res) => {
          if (res.confirm) this.goMember();
        },
      });
      return;
    }
    wx.showToast({ title: "v1.1 将支持导出到文件", icon: "none" });
  },
});
