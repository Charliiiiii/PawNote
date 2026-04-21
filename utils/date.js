function pad(n) {
  return n < 10 ? "0" + n : "" + n;
}

function formatYMD(d) {
  const x = typeof d === "string" ? new Date(d.replace(/-/g, "/")) : d;
  return (
    x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate())
  );
}

function formatMD(d) {
  const x = typeof d === "string" ? new Date(d.replace(/-/g, "/")) : d;
  return pad(x.getMonth() + 1) + "/" + pad(x.getDate());
}

/** 宠物年龄：X岁X月 */
function petAge(birthday) {
  if (!birthday) return { years: 0, months: 0 };
  const b = new Date(
    typeof birthday === "string" ? birthday.replace(/-/g, "/") : birthday
  );
  const now = new Date();
  let years = now.getFullYear() - b.getFullYear();
  let months = now.getMonth() - b.getMonth();
  let days = now.getDate() - b.getDate();
  if (days < 0) months--;
  if (months < 0) {
    years--;
    months += 12;
  }
  if (years < 0) return { years: 0, months: 0 };
  return { years, months };
}

function daysBetween(a, b) {
  const da = new Date(formatYMD(a) + "T12:00:00");
  const db = new Date(formatYMD(b) + "T12:00:00");
  return Math.round((db - da) / 86400000);
}

function addDays(dateStr, n) {
  const d = new Date(
    typeof dateStr === "string" ? dateStr.replace(/-/g, "/") : dateStr
  );
  d.setDate(d.getDate() + n);
  return formatYMD(d);
}

function todayStr() {
  return formatYMD(new Date());
}

function isPast(dateStr) {
  return daysBetween(dateStr, todayStr()) > 0;
}

module.exports = {
  formatYMD,
  formatMD,
  petAge,
  daysBetween,
  addDays,
  todayStr,
  isPast,
};
