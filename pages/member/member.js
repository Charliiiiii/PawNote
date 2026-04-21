const storage = require("../../utils/storage.js");

function extendVip(days) {
  const u = storage.getUser();
  const now = new Date();
  let base = now;
  if (u.vipExpireDate) {
    const e = new Date(u.vipExpireDate);
    if (e > now) base = e;
  }
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  storage.saveUser({
    isVip: true,
    vipExpireDate: d.toISOString(),
  });
}

Page({
  buyMonth() {
    wx.showModal({
      title: "模拟支付",
      content: "真实小程序需接入微信支付统一下单。是否模拟开通 30 天会员？",
      success: (res) => {
        if (res.confirm) {
          extendVip(30);
          wx.showToast({ title: "已开通 30 天", icon: "success" });
          setTimeout(() => wx.navigateBack(), 500);
        }
      },
    });
  },

  buyYear() {
    wx.showModal({
      title: "模拟支付",
      content: "是否模拟开通 365 天年费会员？",
      success: (res) => {
        if (res.confirm) {
          extendVip(365);
          wx.showToast({ title: "已开通 1 年", icon: "success" });
          setTimeout(() => wx.navigateBack(), 500);
        }
      },
    });
  },
});
