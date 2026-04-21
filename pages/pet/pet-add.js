const app = getApp();
const storage = require("../../utils/storage.js");
const dateUtil = require("../../utils/date.js");

const CAT = ["英短", "美短", "布偶", "暹罗", "田园猫", "其他"];
const DOG = ["柯基", "金毛", "泰迪", "哈士奇", "田园犬", "其他"];

Page({
  data: {
    types: ["猫", "狗"],
    typeIndex: 0,
    breeds: CAT,
    breedIndex: 0,
    genders: ["未知", "公", "母"],
    genderIndex: 0,
    name: "",
    birthday: "",
    today: "",
    weight: "",
    isNeutered: false,
    avatar: "",
  },

  onLoad() {
    this.setData({
      today: dateUtil.todayStr(),
      birthday: dateUtil.todayStr(),
    });
  },

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail;
    this.setData({ avatar: avatarUrl });
  },

  onName(e) {
    this.setData({ name: e.detail.value.trim() });
  },

  onWeight(e) {
    this.setData({ weight: e.detail.value });
  },

  onType(e) {
    const typeIndex = Number(e.detail.value);
    const breeds = typeIndex === 0 ? CAT : DOG;
    this.setData({ typeIndex, breeds, breedIndex: 0 });
  },

  onBreed(e) {
    this.setData({ breedIndex: Number(e.detail.value) });
  },

  onBirth(e) {
    this.setData({ birthday: e.detail.value });
  },

  onGender(e) {
    this.setData({ genderIndex: Number(e.detail.value) });
  },

  onNeu(e) {
    this.setData({ isNeutered: e.detail.value });
  },

  submit() {
    const { name, birthday, types, typeIndex, breeds, breedIndex, genders, genderIndex } =
      this.data;
    if (!name) {
      wx.showToast({ title: "请填写名字", icon: "none" });
      return;
    }
    if (birthday > dateUtil.todayStr()) {
      wx.showToast({ title: "生日不能晚于今天", icon: "none" });
      return;
    }
    let w = this.data.weight ? parseFloat(this.data.weight) : null;
    if (this.data.weight && (isNaN(w) || w <= 0)) {
      wx.showToast({ title: "体重格式不对", icon: "none" });
      return;
    }
    const res = storage.addPet({
      name,
      type: types[typeIndex],
      breed: breeds[breedIndex],
      birthday,
      gender: genders[genderIndex],
      avatar: this.data.avatar,
      weight: w,
      isNeutered: this.data.isNeutered,
    });
    if (!res.ok) {
      wx.showToast({ title: res.msg, icon: "none" });
      return;
    }
    app.setCurrentPetId(res.pet._id);
    if (w != null) {
      storage.addWeight({ petId: res.pet._id, weight: w, date: dateUtil.todayStr() });
    }
    wx.showToast({ title: "已添加", icon: "success" });
    setTimeout(() => wx.navigateBack(), 400);
  },
});
