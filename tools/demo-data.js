/* HOME 試玩版：假資料與存在瀏覽器裡的資料庫，取代正式版的 Firebase 登入。 */
(function () {
  const KEY = "homeDemo.v2";
  const pad = n => String(n).padStart(2, "0");
  const ds = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const day = k => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + k); return d; };
  const D = k => ds(day(k));
  function seed() {
    const tasks = {}, days = {}, gymlog = {};
    [["urgent", "交期末報告", D(2)], ["urgent", "改履歷第二版", D(4)], ["urgent", "報名多益", D(9)],
     ["nagging", "讀兩篇文獻", null], ["nagging", "整理作品集截圖", null], ["nagging", "準備面試自我介紹", null], ["nagging", "銀行 MA 說明會", D(20)],
     ["later", "整理相簿", null], ["later", "研究寒假旅遊", null]
    ].forEach(([b, t, due], i) => tasks["t" + i] = { id: "t" + i, bucket: b, title: t, due, done: false, createdAt: Date.now() - (20 - i) * 864e5 });
    tasks.t9 = { id: "t9", bucket: "urgent", title: "寄出實習申請信", due: D(-1), done: true, doneAt: day(-1).getTime(), createdAt: Date.now() - 30 * 864e5 };
    let n = 0;
    const plan = {
      "-3": [["論文", [["整理迴歸結果", 1], ["寫第三章", 1]]], ["求職準備", [["看三家公司職缺", 1]]]],
      "-2": [["論文", [["改圖表", 1], ["補文獻", 0]]], ["商業競賽", [["討論題目", 1]]]],
      "-1": [["論文", [["寫結論", 1]]], ["求職準備", [["履歷改寫經歷段", 1], ["練習自我介紹", 0]]]],
      "0": [["論文", [["檢查引用格式", 0], ["補文獻", 0]]], ["求職準備", [["模擬面試題目 5 題", 1], ["整理作品集", 0]]]],
      "1": [["商業競賽", [["分工表", 0], ["找產業資料", 0]]]],
      "2": [["論文", [["交期末報告", 0]]]],
      "3": [["求職準備", [["模擬面試", 0]]]]
    };
    for (const k in plan) {
      const d = D(+k);
      days[d] = { date: d, items: [], mood: 0, projects: plan[k].map(([name, its]) => ({ name, open: true, items: its.map(([t, x]) => ({ id: "i" + (++n), t, d: !!x, ...(x ? { dn: d } : {}) })) })) };
    }
    const routines = [
      { id: "push", name: "Push（胸、肩、三頭）", groups: [
        { id: "g1", name: "胸", ex: [["e1", "Incline dumbbell press", 22], ["e2", "Machine chest press", 45], ["e3", "Cable fly", 15]] },
        { id: "g2", name: "肩", ex: [["e4", "Dumbbell shoulder press", 18], ["e5", "Lateral raise", 8]] },
        { id: "g3", name: "三頭", ex: [["e6", "Rope pushdown", 20]] }] },
      { id: "pull", name: "Pull（背、二頭）", groups: [
        { id: "g4", name: "背", ex: [["e7", "Lat pulldown", 50], ["e8", "Seated cable row", 45], ["e9", "Dumbbell row", 24]] },
        { id: "g5", name: "二頭", ex: [["e10", "Barbell curl", 25]] }] },
      { id: "legs", name: "Legs（腿）", groups: [
        { id: "g6", name: "腿", ex: [["e11", "Barbell squat", 70], ["e12", "Romanian deadlift", 60], ["e13", "Leg press", 120]] }] }
    ];
    const fx = {}; for (let i = 1; i <= 30; i++) fx["fix" + i] = true;
    const gym = { plan: { ...fx, routines: routines.map(r => ({ id: r.id, name: r.name, groups: r.groups.map(g => ({ id: g.id, name: g.name, ex: g.ex.map(([id, name]) => ({ id, name })) })) })) } };
    let ln = 0;
    routines.forEach((r, ri) => {
      for (let w = 7; w >= 0; w--) {
        const dd = day(-w * 7 - ri * 2 - 1), d = ds(dd), m = d.slice(0, 7);
        r.groups.forEach(g => g.ex.forEach(([id, name, kg]) => {
          const wt = Math.round((kg * (1 + (7 - w) * 0.025)) * 2) / 2;
          (gymlog[m] = gymlog[m] || { entries: [] }).entries.push({ id: "gl" + (++ln), date: d, exId: id, exName: name, routineId: r.id, sets: (w % 3 ? "3×10" : "4×8"), weight: wt + " kg", rpe: "8", rest: "2 min", ts: dd.getTime() });
        }));
      }
    });
    const settings = { main: { projects: ["論文", "商業競賽", "求職準備", "其他"], categories: ["餐飲", "交通", "學習", "娛樂", "日用", "其他"], incomeCategories: ["打工", "獎學金", "其他"], dailyList: [{ id: "dl1", t: "背 20 個單字" }, { id: "dl2", t: "讀財經新聞" }] } };
    const m = D(0).slice(0, 7);
    const expenses = { [m]: { entries: [["餐飲", 120, "午餐"], ["交通", 40, "捷運"], ["學習", 350, "多益書"], ["餐飲", 85, "晚餐"]].map(([cat, amt, note], i) => ({ id: "x" + i, date: D(-i), cat, amt, note, type: "out" })) } };
    return { tasks, days, gym, gymlog, settings, expenses };
  }
  let DB;
  try { DB = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (_) { DB = null; }
  if (!DB) DB = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (_) {} };
  const subs = new Map();
  const fire = c => (subs.get(c) || []).forEach(f => f());
  const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
  const on = (c, f) => { subs.set(c, [...(subs.get(c) || []), f]); setTimeout(f, 0); return () => subs.set(c, (subs.get(c) || []).filter(x => x !== f)); };
  const db = {
    collection: c => ({ onSnapshot: cb => on(c, () => cb({ metadata: { fromCache: false }, docs: Object.entries(DB[c] || {}).map(([id, v]) => ({ id, data: () => clone(v) })) })) }),
    doc: p => {
      const [c, id] = p.split("/");
      return {
        set: async b => { (DB[c] = DB[c] || {})[id] = clone(b); save(); fire(c); },
        delete: async () => { if (DB[c]) delete DB[c][id]; save(); fire(c); },
        onSnapshot: cb => on(c, () => { const v = (DB[c] || {})[id]; cb({ exists: v != null, data: () => clone(v), metadata: { fromCache: false } }); })
      };
    }
  };
  window.claude = { use: async n => (n === "db" ? db : null) };
  try { if (!localStorage.getItem("home.lang")) localStorage.setItem("home.lang", "zh"); } catch (_) {}
  addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("div");
    b.id = "demo-bar";
    b.innerHTML = '<span>試玩版・資料是假的，只存在這個瀏覽器</span><button type="button">重設資料</button><a href="../#home">回作品集</a>';
    b.querySelector("button").addEventListener("click", () => { try { localStorage.removeItem(KEY); } catch (_) {} location.reload(); });
    document.body.appendChild(b);
  });
})();
