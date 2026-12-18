/* 세 화면(손계산 · 마인드맵 · 실습설명서)이 같이 쓰는 뼈대.
   data/*.js 가 LAB.add({...}) 로 객체를 등록한다. 형식은 data/FORMAT.md 를 본다.
   손계산 실습지 그림 목록(PAPERS, SHEETS)은 assets/sheets.js 에 있다(tools/make_sheets.py 가 만든다). */
const LAB = {
  groups: [
    { id: "base",   name: "기초 재료",     one: "전부 바이트와 나머지 계산이다",              color: "#e8a23a" },
    { id: "hash",   name: "해시와 인증",    one: "지문을 찍고, 키로 도장을 찍는다",            color: "#d8452f" },
    { id: "sym",    name: "대칭 암호",     one: "같은 키로 잠그고 같은 키로 연다",            color: "#3b7dd8" },
    { id: "pubkey", name: "공개 키",       one: "처음 만난 사람과 비밀을 맞춘다",             color: "#8a5fd0" },
    { id: "sign",   name: "서명과 증명",    one: "누가 썼는지, 무엇을 아는지 보인다",          color: "#2f9e7a" },
    { id: "key",    name: "난수와 키",     one: "키는 어디서 오고 어떻게 나누나",             color: "#2aa3b8" },
    { id: "proto",  name: "프로토콜",      one: "부품을 조립해 실제 통신을 지킨다",           color: "#d2569a" },
    { id: "chain",  name: "해시 구조물",    one: "해시를 쌓아 기록을 굳힌다",                 color: "#7a8f2a" },
    { id: "edge",   name: "구현과 그다음",  one: "구현의 틈, 그리고 다음 세대 암호",           color: "#6b7689" },
  ],
  objs: [],
  byId: {},
  add(o) {
    if (this.byId[o.id]) throw new Error("객체 id 중복: " + o.id);
    o.needs = o.needs || [];
    o.mods.forEach((m, i) => { m.no = i + 1; m.obj = o; });
    this.objs.push(o);
    this.byId[o.id] = o;
  },
  group(id) { return this.groups.find(g => g.id === id); },
  inGroup(id) { return this.objs.filter(o => o.g === id); },
  usedBy(id) { return this.objs.filter(o => o.needs.includes(id)); },
  modCount() { return this.objs.reduce((n, o) => n + o.mods.length, 0); },
  /* 손계산 실습지 그림. [{img, cap, kind, paper}] */
  notesOf(id) { return (typeof SHEETS === "undefined" ? [] : SHEETS[id] || []).map(([img, cap, kind, paper]) => ({ img: NOTE_DIR + img, cap, kind, paper })); },
  noteCount() { return typeof SHEETS === "undefined" ? 0 : Object.values(SHEETS).reduce((n, a) => n + a.filter(x => !/커닝/.test(x[1])).length, 0); },
  /* 이 객체를 손으로 해 보는 실습 모듈들. [{no, title, one, sheet, nb, repo}] */
  papersOf(id) { return typeof PAPERS === "undefined" ? [] : Object.entries(PAPERS).sort((a, b) => a[0].localeCompare(b[0])).filter(([, p]) => p.objs.includes(id)).map(([no, p]) => Object.assign({ no }, p)); },
};
const NOTE_DIR = "sheets/";

/* ---------- 글자 도구 ---------- */
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

/* 짧은 글 표기: `코드`  **굵게**  ==형광펜==  !!빨간펜!! */
function fmt(s) {   // `코드` 안은 다른 표기를 적용하지 않는다 (x == y, a ** b 가 깨지지 않게). 형광펜 안에 코드가 있어도 된다
  const codes = [];
  return esc(String(s || "").replace(/`([^`]+)`/g, (_, c) => "\u0000" + (codes.push(c) - 1) + "\u0000"))
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/==((?:(?!==)[^\n])+)==/g, "<mark>$1</mark>")
    .replace(/!!((?:(?!!!)[^\n])+)!!/g, "<span class='pen'>$1</span>")
    .replace(/\u0000(\d+)\u0000/g, (_, i) => "<code>" + esc(codes[i]) + "</code>");
}

/* 예시 칸: 줄 단위 등폭. '→' '=' 뒤의 결과를 굵게, '#' 뒤는 흐리게 */
function fmtEx(s) {
  return String(s).replace(/^\n+|\s+$/g, "").split("\n").map(line => {
    let note = "";
    const i = line.indexOf("  #");
    if (i >= 0) { note = "<span class='exn'>" + esc(line.slice(i + 3).trim()) + "</span>"; line = line.slice(0, i); }
    let h = esc(line).replace(/(→|⇒)/g, "<span class='exa'>$1</span>");
    return "<div class='exl'><span>" + (h || "&nbsp;") + "</span>" + note + "</div>";
  }).join("");
}

const PY_KW = "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ");
function pyHi(src) {
  const re = /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|[frb]?"(?:\\.|[^"\\\n])*"|[frb]?'(?:\\.|[^'\\\n])*')|(\b\d[\d_]*\.?\d*(?:e[+-]?\d+)?\b)|(@?[A-Za-z_]\w*)/gm;
  let out = "", last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const t = m[0];
    if (m[1]) out += "<i class='c'>" + esc(t) + "</i>";
    else if (m[2]) out += "<i class='s'>" + esc(t) + "</i>";
    else if (m[3]) out += "<i class='n'>" + esc(t) + "</i>";
    else if (PY_KW.includes(t)) out += "<i class='k'>" + esc(t) + "</i>";
    else if (src[re.lastIndex] === "(") out += "<i class='f'>" + esc(t) + "</i>";
    else out += esc(t);
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}

/* 코드 + 줄별 해설.  code = [[코드, 해설], ...] */
function codeGrid(code) {
  if (!code || !code.length) return "";
  const rows = code.map(([c, n]) =>
    "<div class='cg-c'><pre>" + pyHi(String(c).replace(/^\n+|\s+$/g, "")) + "</pre></div>" +
    "<div class='cg-n'>" + (n ? fmt(n) : "") + "</div>").join("");
  return "<div class='cg'><button class='copy' title='코드 복사'>복사</button>" + rows + "</div>";
}
function codeText(code) { return code.map(([c]) => String(c).replace(/^\n+|\s+$/g, "")).join("\n"); }

/* 그림 도우미: 숫자 격자.  M([[1,2],[3,4]])  ·  M([1,2,3])  ·  옵션 {hi:[[r,c]..], cls:"a", cap:"(2, 2)"} */
function M(a, opt) {
  opt = opt || {};
  const rows = Array.isArray(a[0]) ? a : [a];
  const hi = (opt.hi || []).map(p => p.join(","));
  const tr = rows.map((r, i) => "<tr>" + r.map((v, j) =>
    "<td" + (hi.includes(i + "," + j) ? " class='hi'" : "") + ">" + esc(v) + "</td>").join("") + "</tr>").join("");
  return "<span class='mx " + (opt.cls || "") + "'><table>" + tr + "</table>" + (opt.cap ? "<em>" + esc(opt.cap) + "</em>" : "") + "</span>";
}
/* 가로로 늘어놓기.  ROW(M(..), "+", M(..), "=", M(..)) */
function ROW() {
  return "<div class='mrow'>" + [].map.call(arguments, x =>
    /^</.test(x) ? x : "<span class='op'>" + esc(x) + "</span>").join("") + "</div>";
}

/* 모듈 한 장 */
function modHTML(m, o) {
  const g = LAB.group(o.g);
  return "<article class='mod' id='" + o.id + "--" + m.id + "' style='--gc:" + g.color + "'>" +
    "<header><span class='mno'>" + o.name + " " + m.no + "/" + o.mods.length + "</span><h3>" + fmt(m.t) + "</h3></header>" +
    "<p class='key'>" + fmt(m.key) + "</p>" +
    (m.ex ? "<div class='ex'>" + fmtEx(m.ex) + "</div>" : "") +
    (m.fig ? "<div class='fig'>" + m.fig + "</div>" : "") +
    codeGrid(m.code) +
    (m.trap ? "<p class='trap'><b>착각 주의</b>" + fmt(m.trap) + "</p>" : "") +
    "</article>";
}

/* 만든 사람. 연락처는 어느 화면에서나 아래에 떠 있고, 문구는 맨 아래에 있다 */
const AUTHOR = {
  name: "JimProKing",
  say: "겸손하고 꾸준하게 공부해 나가겠습니다.<br>문의는 연락처로 부탁드립니다.",
  links: [
    { k: "GitHub", v: "JimProKing", h: "https://github.com/JimProKing",
      i: "<svg viewBox='0 0 16 16'><path fill='currentColor' d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z'/></svg>" },
    { k: "Blog", v: "디지털서당 (티스토리)", h: "https://jimmy1592.tistory.com/",
      i: "<svg viewBox='0 0 24 24'><g fill='#ff5a2c'><circle cx='3.6' cy='3.6' r='3.1'/><circle cx='12' cy='3.6' r='3.1'/><circle cx='20.4' cy='3.6' r='3.1'/><circle cx='12' cy='12' r='3.1'/><circle cx='12' cy='20.4' r='3.1'/></g></svg>" },
    { k: "YouTube", v: "디지털서당", h: "https://www.youtube.com/@%EB%94%94%EC%A7%80%ED%84%B8%EC%84%9C%EB%8B%B9-666",
      i: "<svg viewBox='0 0 24 24'><rect x='0' y='3.5' width='24' height='17' rx='5' fill='#ff0000'/><path d='M9.7 8.3v7.4l6.4-3.7z' fill='#fff'/></svg>" },
    { k: "Email", v: "caramel2516@naver.com", h: "", copy: "caramel2516@naver.com",
      i: "<svg viewBox='0 0 24 24'><rect x='1' y='1' width='22' height='22' rx='5' fill='#03c75a'/><path d='M14.2 12.4 9.7 6H6v12h3.8v-6.4l4.5 6.4H18V6h-3.8z' fill='#fff'/></svg>" },
    { k: "KakaoTalk", v: "caramel112", h: "", copy: "caramel112",
      i: "<svg viewBox='0 0 24 24'><rect x='1' y='1' width='22' height='22' rx='5' fill='#fee500'/><path d='M12 5.6c-3.9 0-7 2.45-7 5.5 0 1.95 1.3 3.66 3.25 4.63l-.7 2.6c-.06.23.2.42.4.28l3.1-2.06c.31.03.63.05.95.05 3.9 0 7-2.46 7-5.5s-3.1-5.5-7-5.5z' fill='#191919'/></svg>" },
  ],
};
function siteFooter() {
  return "<footer class='who'><small>만든 사람 · " + AUTHOR.name + "</small><p>" + AUTHOR.say + "</p></footer>";
}
function dockHTML() {   // 윗줄: 누르면 이동하는 곳 · 아랫줄: 누르면 복사되는 연락처
  const go = AUTHOR.links.filter(l => l.h), cp = AUTHOR.links.filter(l => !l.h);
  return "<div class='dock' id='dock'><div class='dock-go'>" + go.map(l =>
      "<a href='" + l.h + "' target='_blank' rel='noopener' aria-label='" + l.k + " " + esc(l.v) + "' data-tip='" + l.k + " · " + esc(l.v) + "'>" + l.i + "</a>").join("") +
    "<button type='button' class='dock-x' aria-label='연락처와 하단 가리기' data-tip='가리기'><svg viewBox='0 0 16 16'><path d='M3.5 6l4.5 4.5L12.5 6' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg></button>" +
    "</div><div class='dock-cp'>" + cp.map(l =>
      "<button type='button' data-copy='" + l.copy + "' aria-label='" + l.k + " " + l.copy + " 복사' data-tip='누르면 복사'>" + l.i + "<span>" + esc(l.v) + "</span></button>").join("") +
    "</div><button type='button' class='dock-open' aria-label='연락처와 하단 보이기'>연락처 보기</button></div>";
}
document.addEventListener("DOMContentLoaded", () => {
  document.body.insertAdjacentHTML("beforeend", dockHTML());
  const dock = document.getElementById("dock");
  // 가리기: 연락처 띠와 맨 아래 문구 띠를 함께 접는다. 다시 열 때까지 기억한다
  const hide = on => { dock.classList.toggle("off", on); document.body.classList.toggle("who-off", on); try { localStorage.setItem("dock-off", on ? "1" : ""); } catch (e) {} };
  try { if (localStorage.getItem("dock-off")) hide(true); } catch (e) {}
  dock.addEventListener("click", e => {
    if (e.target.closest(".dock-x")) return hide(true);
    if (e.target.closest(".dock-open")) return hide(false);
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const done = () => { b.dataset.tip = "복사됨"; b.classList.add("show"); setTimeout(() => { b.dataset.tip = "누르면 복사"; b.classList.remove("show"); }, 1500); };
    navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy).then(done, done) : done();
  });
});

function topbar(cur) {
  const items = [["index.html", "처음"], ["showcase.html", "손계산"], ["mindmap.html", "마인드맵"], ["lab.html", "실습설명서"]];
  return "<nav class='top'><a class='brand' href='index.html'>암호학<b>객체 사전</b></a><span class='sp'></span>" +
    items.map(([h, t]) => "<a href='" + h + "'" + (h === cur ? " class='on'" : "") + ">" + t + "</a>").join("") + "</nav>";
}

document.addEventListener("click", e => {
  const b = e.target.closest(".copy");
  if (!b) return;
  const pres = b.parentNode.querySelectorAll(".cg-c pre");
  const text = [].map.call(pres, p => p.textContent).join("\n");
  navigator.clipboard && navigator.clipboard.writeText(text).then(() => { b.textContent = "복사됨"; setTimeout(() => b.textContent = "복사", 1200); });
});
