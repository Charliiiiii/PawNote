const dateUtil = require("./date.js");

const KEYS = {
  pets: "paw_pets",
  weights: "paw_weight_records",
  vaccines: "paw_vaccine_records",
  poops: "paw_poop_records",
  user: "paw_user",
};

function initIfNeeded() {
  if (!wx.getStorageSync(KEYS.user)) {
    wx.setStorageSync(KEYS.user, {
      openId: "local_user",
      isVip: false,
      vipExpireDate: null,
      petLimit: 3,
      subscribeAccepted: false,
      createdAt: new Date().toISOString(),
    });
  }
  if (!wx.getStorageSync(KEYS.pets)) {
    wx.setStorageSync(KEYS.pets, []);
  }
  if (!wx.getStorageSync(KEYS.weights)) {
    wx.setStorageSync(KEYS.weights, []);
  }
  if (!wx.getStorageSync(KEYS.vaccines)) {
    wx.setStorageSync(KEYS.vaccines, []);
  }
  if (!wx.getStorageSync(KEYS.poops)) {
    wx.setStorageSync(KEYS.poops, []);
  }
}

function getUser() {
  return wx.getStorageSync(KEYS.user) || {};
}

function saveUser(u) {
  wx.setStorageSync(KEYS.user, { ...getUser(), ...u });
}

function getPets() {
  return wx.getStorageSync(KEYS.pets) || [];
}

function savePets(list) {
  wx.setStorageSync(KEYS.pets, list);
}

function genId() {
  return "id_" + Date.now() + "_" + Math.random().toString(36).slice(2, 9);
}

function addPet(pet) {
  const list = getPets();
  const user = getUser();
  const limit = user.isVip ? 999 : user.petLimit || 3;
  if (list.length >= limit) {
    return { ok: false, msg: "免费版最多添加 " + limit + " 只宠物，开通会员可无限添加" };
  }
  const row = {
    _id: genId(),
    userId: user.openId,
    name: pet.name,
    type: pet.type || "猫",
    breed: pet.breed || "",
    birthday: pet.birthday,
    gender: pet.gender || "",
    avatar: pet.avatar || "",
    weight: typeof pet.weight === "number" ? pet.weight : null,
    isNeutered: !!pet.isNeutered,
    createdAt: new Date().toISOString(),
  };
  list.push(row);
  savePets(list);
  if (!wx.getStorageSync("currentPetId")) {
    wx.setStorageSync("currentPetId", row._id);
  }
  return { ok: true, pet: row };
}

function updatePet(id, patch) {
  const list = getPets().map((p) =>
    p._id === id ? { ...p, ...patch } : p
  );
  savePets(list);
}

function deletePet(id) {
  savePets(getPets().filter((p) => p._id !== id));
  const w = getWeights().filter((x) => x.petId !== id);
  const v = getVaccines().filter((x) => x.petId !== id);
  const po = getPoops().filter((x) => x.petId !== id);
  saveWeights(w);
  saveVaccines(v);
  savePoops(po);
  if (wx.getStorageSync("currentPetId") === id) {
    const rest = getPets();
    wx.setStorageSync("currentPetId", rest[0] ? rest[0]._id : "");
  }
}

function getWeights() {
  return wx.getStorageSync(KEYS.weights) || [];
}

function saveWeights(list) {
  wx.setStorageSync(KEYS.weights, list);
}

function addWeight(rec) {
  const row = {
    _id: genId(),
    petId: rec.petId,
    weight: Number(rec.weight),
    date: rec.date || dateUtil.todayStr(),
    note: rec.note || "",
    createdAt: new Date().toISOString(),
  };
  const list = [row, ...getWeights()];
  saveWeights(list);
  const pets = getPets();
  const pi = pets.findIndex((p) => p._id === rec.petId);
  if (pi >= 0) {
    pets[pi].weight = row.weight;
    savePets(pets);
  }
  return row;
}

function deleteWeight(id) {
  saveWeights(getWeights().filter((x) => x._id !== id));
}

function getVaccines() {
  return wx.getStorageSync(KEYS.vaccines) || [];
}

function saveVaccines(list) {
  wx.setStorageSync(KEYS.vaccines, list);
}

function addVaccine(rec) {
  const row = {
    _id: rec._id || genId(),
    petId: rec.petId,
    type: rec.type,
    name: rec.name || "",
    lastDate: rec.lastDate,
    nextDate: rec.nextDate,
    interval: Number(rec.interval) || 30,
    note: rec.note || "",
    done: !!rec.done,
    createdAt: rec.createdAt || new Date().toISOString(),
  };
  const list = getVaccines().filter((x) => x._id !== row._id);
  list.push(row);
  saveVaccines(list);
  return row;
}

function deleteVaccine(id) {
  saveVaccines(getVaccines().filter((x) => x._id !== id));
}

function getPoops() {
  return wx.getStorageSync(KEYS.poops) || [];
}

function savePoops(list) {
  wx.setStorageSync(KEYS.poops, list);
}

function setPoopDay(petId, dateStr, status) {
  const list = getPoops().filter(
    (x) => !(x.petId === petId && x.date === dateStr)
  );
  list.push({
    _id: genId(),
    petId,
    date: dateStr,
    status,
    createdAt: new Date().toISOString(),
  });
  savePoops(list);
}

module.exports = {
  KEYS,
  initIfNeeded,
  getUser,
  saveUser,
  getPets,
  addPet,
  updatePet,
  deletePet,
  getWeights,
  addWeight,
  deleteWeight,
  getVaccines,
  addVaccine,
  deleteVaccine,
  getPoops,
  setPoopDay,
};
