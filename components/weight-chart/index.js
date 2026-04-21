const dateUtil = require("../../utils/date.js");

Component({
  properties: {
    petId: { type: String, value: "" },
    rawList: { type: Array, value: [] },
  },

  data: {
    range: 7,
    points: [],
    tip: "",
  },

  observers: {
    "petId, rawList, range"() {
      this.filterPoints();
    },
  },

  lifetimes: {
    ready() {
      this.filterPoints();
    },
  },

  methods: {
    onRange(e) {
      const r = Number(e.currentTarget.dataset.r) || 7;
      this.setData({ range: r, tip: "" }, () => this.filterPoints());
    },

    filterPoints() {
      const { petId, rawList, range } = this.data;
      if (!petId || !rawList || !rawList.length) {
        this.setData({ points: [] }, () => this.draw());
        return;
      }
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - (range - 1));
      const startStr = dateUtil.formatYMD(start);
      const list = rawList
        .filter((x) => x.petId === petId)
        .filter((x) => x.date >= startStr)
        .sort((a, b) => (a.date > b.date ? 1 : -1));
      const points = list.map((x) => ({
        date: x.date,
        weight: x.weight,
        md: dateUtil.formatMD(x.date),
      }));
      this.setData({ points }, () => {
        wx.nextTick(() => this.draw());
      });
    },

    draw() {
      const points = this.data.points;
      const query = this.createSelectorQuery();
      query
        .select("#cvs")
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0] || !res[0].node) return;
          const canvas = res[0].node;
          const ctx = canvas.getContext("2d");
          const wpx = res[0].width;
          const hpx = res[0].height;
          const dpr = wx.getSystemInfoSync().pixelRatio || 2;
          canvas.width = wpx * dpr;
          canvas.height = hpx * dpr;
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, wpx, hpx);

          if (!points.length) return;

          const weights = points.map((p) => p.weight);
          let min = Math.min(...weights);
          let max = Math.max(...weights);
          if (min === max) {
            min -= 0.5;
            max += 0.5;
          }
          const pad = { l: 36, r: 16, t: 16, b: 36 };
          const gw = wpx - pad.l - pad.r;
          const gh = hpx - pad.t - pad.b;

          ctx.strokeStyle = "rgba(139, 115, 85, 0.25)";
          ctx.lineWidth = 1;
          for (let i = 0; i <= 4; i++) {
            const y = pad.t + (gh * i) / 4;
            ctx.beginPath();
            ctx.moveTo(pad.l, y);
            ctx.lineTo(pad.l + gw, y);
            ctx.stroke();
            const val = max - ((max - min) * i) / 4;
            ctx.fillStyle = "#8b7355";
            ctx.font = "10px sans-serif";
            ctx.textAlign = "right";
            ctx.fillText(val.toFixed(1), pad.l - 6, y + 4);
          }

          const n = points.length;
          const xs = points.map((_, i) => pad.l + (gw * i) / Math.max(1, n - 1));

          ctx.strokeStyle = "#c45c3e";
          ctx.lineWidth = 2.5;
          ctx.lineJoin = "round";
          ctx.beginPath();
          points.forEach((p, i) => {
            const yn = pad.t + gh * (1 - (p.weight - min) / (max - min));
            if (i === 0) ctx.moveTo(xs[i], yn);
            else ctx.lineTo(xs[i], yn);
          });
          ctx.stroke();

          ctx.fillStyle = "#c45c3e";
          points.forEach((p, i) => {
            const yn = pad.t + gh * (1 - (p.weight - min) / (max - min));
            ctx.beginPath();
            ctx.arc(xs[i], yn, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.strokeStyle = "#c45c3e";
            ctx.lineWidth = 2.5;
          });

          ctx.fillStyle = "#8b7355";
          ctx.font = "10px sans-serif";
          ctx.textAlign = "center";
          points.forEach((p, i) => {
            if (n > 10 && i % 2 === 1 && i !== n - 1) return;
            ctx.fillText(p.md, xs[i], hpx - 12);
          });
        });
    },

    onTouchEnd(e) {
      const points = this.data.points;
      if (!points.length) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      const query = this.createSelectorQuery();
      query.select("#cvs").boundingClientRect();
      query.exec((res) => {
        const rect = res && res[0];
        if (!rect) return;
        const x = touch.clientX - rect.left;
        const n = points.length;
        const padL = 36;
        const gw = rect.width - padL - 16;
        const i = Math.round(((x - padL) / gw) * (n - 1));
        const idx = Math.max(0, Math.min(n - 1, i));
        const p = points[idx];
        this.setData({
          tip: p.md + "　" + p.weight + " kg",
        });
      });
    },
  },
});
