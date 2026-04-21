const app = getApp();
const storage = require("../../utils/storage.js");
const dateUtil = require("../../utils/date.js");

const TYPE_LABEL = {
  疫苗: "疫苗",
  体内驱虫: "体内驱虫",
  体外驱虫: "体外驱虫",
  内外同驱: "内外同驱",
};

Page({
  data: {
    pet: null,
    ageText: "",
    latestWeight: "—",
    weights: [],
    remindList: [],
    showQuick: false,
    quickDate: "",
    quickVal: "",
    today: "",
    presets: [2.5, 5.0, 10.0],
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const pets = storage.getPets();
    let pid = app.globalData.currentPetId || wx.getStorageSync("currentPetId");
    if (!pid && pets[0]) {
      pid = pets[0]._id;
      app.setCurrentPetId(pid);
    }
    const pet = pets.find((p) => p._id === pid) || null;
    const weights = storage.getWeights();
    const vaccines = storage.getVaccines();
    const today = dateUtil.todayStr();

    let ageText = "";
    let latestWeight = "—";
    if (pet) {
      const age = dateUtil.petAge(pet.birthday);
      ageText = age.years + "岁" + age.months + "个月";
      const pw = weights
        .filter((w) => w.petId === pet._id)
        .sort((a, b) => (a.date < b.date ? 1 : -1));
      if (pw.length) latestWeight = pw[0].weight + " kg";
      else if (pet.weight != null) latestWeight = pet.weight + " kg";
    }

    const remindList = this.buildRemindList(vaccines, pet && pet._id, today);

    this.setData({
      pet,
      ageText,
      latestWeight,
      weights,
      remindList,
      today,
      quickDate: today,
    });
  },

  buildRemindList(list, petId, today) {
    if (!petId) return [];
    const rows = list.filter((x) => x.petId === petId && !x.done && x.nextDate);
    rows.sort((a, b) => (a.nextDate > b.nextDate ? 1 : -1));
    return rows.map((r) => {
      const left = dateUtil.daysBetween(today, r.nextDate);
      const urgent = left <= 3;
      let daysText = "";
      if (left > 0) daysText = "还有 " + left + " 天";
      else if (left === 0) daysText = "今天到期";
      else daysText = "已逾期 " + Math.abs(left) + " 天";
      return {
        _id: r._id,
        typeLabel: TYPE_LABEL[r.type] || r.type,
        name: r.name || "未命名",
        lastDate: r.lastDate,
        nextDate: r.nextDate,
        daysText,
        urgent,
      };
    });
  },

  goAddPet() {
    wx.navigateTo({ url: "/pages/pet/pet-add" });
  },

  goPetList() {
    wx.navigateTo({ url: "/pages/pet/pet-list" });
  },

  goWeight() {
    wx.navigateTo({ url: "/pages/weight/weight" });
  },

  goVaccine() {
    wx.navigateTo({ url: "/pages/vaccine/vaccine" });
  },

  openQuickWeight() {
    if (!this.data.pet) {
      wx.showToast({ title: "请先添加宠物", icon: "none" });
      return;
    }
    this.setData({
      showQuick: true,
      quickDate: dateUtil.todayStr(),
      quickVal: "",
    });
  },

  closeQuick() {
    this.setData({ showQuick: false });
  },

  noop() {},

  onQuickDate(e) {
    this.setData({ quickDate: e.detail.value });
  },

  onQuickInput(e) {
    this.setData({ quickVal: e.detail.value });
  },

  applyPreset(e) {
    const w = e.currentTarget.dataset.w;
    this.setData({ quickVal: String(w) });
  },

  saveQuick() {
    const pet = this.data.pet;
    const w = parseFloat(this.data.quickVal);
    if (!pet || !this.data.quickDate) {
      wx.showToast({ title: "信息不完整", icon: "none" });
      return;
    }
    if (isNaN(w) || w <= 0 || w > 200) {
      wx.showToast({ title: "请输入合理体重", icon: "none" });
      return;
    }
    storage.addWeight({
      petId: pet._id,
      weight: w,
      date: this.data.quickDate,
    });
    wx.showToast({ title: "已保存", icon: "success" });
    this.setData({ showQuick: false });
    this.refresh();
  },
});
