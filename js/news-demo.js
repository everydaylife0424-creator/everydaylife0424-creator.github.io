/* 重大訊息分類試玩：字眼清單和競賽網站（app/news.py）相同 */
{
  const RISK = ["違約", "跳票", "退票", "重整", "破產", "停工", "停業", "掏空", "背信", "虧損", "淨值", "減資", "下市", "停止買賣", "全額交割", "變更交易", "裁員", "資遣", "訴訟", "假扣押", "查封", "起訴", "搜索", "延遲", "無法如期", "會計師", "保留意見", "更換會計師", "董事長辭", "財務主管異動", "背書保證", "資金貸與", "逾期", "債務"];
  const OPP = ["擴廠", "擴建", "新廠", "興建", "擴產", "擴充產能", "資本支出", "取得不動產", "取得機器設備", "購置", "增資", "公司債", "聯合授信", "聯貸", "併購", "收購", "投資設立", "設立子公司", "轉投資", "合資", "策略聯盟", "重要契約", "訂單", "得標", "新產線", "海外布局"];
  const EXAMPLES = [
    "本公司董事會決議辦理現金增資發行新股",
    "公告本公司取得機器設備以擴充產能",
    "本公司因票據退票遭列為拒絕往來戶",
    "本公司董事會決議更換簽證會計師",
    "公告本公司前三季虧損收斂",
    "本公司董事會決議取消擴廠計畫",
    "公告本公司召開法人說明會"
  ];
  const $ = id => document.getElementById(id);
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // 較長的字眼先比，避免「更換會計師」被拆成「會計師」
  const hits = (t, list) => list.filter(w => t.includes(w)).sort((a, b) => b.length - a.length).filter((w, i, a) => !a.slice(0, i).some(x => x.includes(w)));
  function mark(t, r, o) {
    const all = [...r.map(w => [w, ""]), ...o.map(w => [w, "op"])].sort((a, b) => b[0].length - a[0].length);
    let out = "", i = 0;
    while (i < t.length) {
      const m = all.find(([w]) => t.startsWith(w, i));
      if (m) { out += `<mark class="${m[1]}">${esc(m[0])}</mark>`; i += m[0].length; }
      else { out += esc(t[i]); i++; }
    }
    return out;
  }
  function run() {
    const t = $("q").value.trim(), o = $("out");
    if (!t) { o.innerHTML = '<p class="note">輸入後這裡會顯示分類結果。</p>'; return; }
    const r = hits(t, RISK), p = hits(t, OPP);
    const v = r.length && p.length ? ["兩類都命中：同時列在「需留意」和「業務機會」", "risk"]
      : r.length ? ["需留意：授信上要先看原文", "risk"]
      : p.length ? ["業務機會：公司可能需要資金，可以安排接洽", ""]
      : ["沒有命中：不會出現在今日焦點", ""];
    const why = [r.length ? "需留意字眼：" + r.join("、") : "", p.length ? "業務機會字眼：" + p.join("、") : ""].filter(Boolean).join("；");
    o.innerHTML = `<p class="verdict ${v[1]}">${v[0]}</p><p class="hl">${mark(t, r, p)}</p>${why ? `<p class="note">${esc(why)}</p>` : ""}`;
  }
  $("ex").innerHTML = EXAMPLES.map((e, i) => `<button type="button" data-i="${i}">${esc(e)}</button>`).join("");
  $("ex").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $("q").value = EXAMPLES[+b.dataset.i]; run(); });
  $("q").addEventListener("input", run);
  run();
}
