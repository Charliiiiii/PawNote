const app = getApp();
const storage = require("../../utils/storage.js");
const dateUtil = require("../../utils/date.js");

const CAT = ["英短", "美短", "布偶", "暹罗", "田园猫", "其他"];
const DOG = ["柯基", "金毛", "泰迪", "哈士奇", "田园犬", "其他"];

Page({
  data: {
    id: "",
    pet: null,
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

  onLoad(q) {
    const id = q.id;
    const pet = storage.getPets().find((p) => p._id === id);
    if (!pet) {
      wx.showToast({ title: "未找到", icon: "none" });
      return;
    }
    const typeIndex = pet.type === "狗" ? 1 : 0;
    const breeds = typeIndex === 0 ? CAT : DOG;
    let breedIndex = breeds.indexOf(pet.breed);
    if (breedIndex < 0) breedIndex = breeds.length - 1;
    const genders = this.data.genders;
    let genderIndex = genders.indexOf(pet.gender);
    if (genderIndex < 0) genderIndex = 0;
    this.setData({
      id,
      pet,
      typeIndex,
      breeds,
      breedIndex,
      genderIndex,
      name: pet.name,
      birthday: pet.birthday ? pet.birthday.slice(0, 10) : dateUtil.todayStr(),
      today: dateUtil.todayStr(),
      weight: pet.weight != null ? String(pet.weight) : "",
      isNeutered: !!pet.isNeutered,
      avatar: pet.avatar || "",
    });
  },

  onChooseAvatar(e) {
    this.setData({ avatar: e.detail.avatarUrl });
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

  save() {
    const { id, name, birthday, types, typeIndex, breeds, breedIndex, genders, genderIndex } =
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
    storage.updatePet(id, {
      name,
      type: types[typeIndex],
      breed: breeds[breedIndex],
      birthday,
      gender: genders[genderIndex],
      avatar: this.data.avatar,
      weight: w,
      isNeutered: this.data.isNeutered,
    });
    wx.showToast({ title: "已保存", icon: "success" });
    setTimeout(() => wx.navigateBack(), 400);
  },

  remove() {
    wx.showModal({
      title: "确认删除",
      content: "删除后所有记录将丢失，不可恢复",
      confirmColor: "#c94c4c",
      success: (res) => {
        if (res.confirm) {
          storage.deletePet(this.data.id);
          app.setCurrentPetId(wx.getStorageSync("currentPetId") || "");
          wx.showToast({ title: "已删除", icon: "none" });
          setTimeout(() => {
            wx.switchTab({ url: "/pages/index/index" });
          }, 400);
        }
      },
    });
  },
});
