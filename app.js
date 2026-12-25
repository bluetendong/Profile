"use strict";
/* =====================================================================
   티스토리 위젯 스튜디오
   - 왼쪽 폼에서 값을 입력하면, 오른쪽 미리보기와 코드가 함께 바뀝니다.
   - "코드" 상자의 내용이 실제로 티스토리 글(HTML 모드)에 붙여 넣을 전부입니다.
   - 붙여 넣을 코드는 div / span / b / i / img 태그만 사용합니다.
     (티스토리 에디터가 h1~h6, p, ul, li, dl, em 같은 태그는 저장할 때
      마음대로 바꾸거나 지우는 경우가 있어서, 이 태그들만 안전하게 남습니다.)
   ===================================================================== */

/* ------------------------------------------------------------ 이스케이프/색 */

function escText(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escAttr(s) {
  return escText(s).replace(/"/g, "&quot;");
}

function clampByte(n) { return Math.max(0, Math.min(255, Math.round(n))); }

function hexToRgb(hex) {
  var m = String(hex || "").trim().replace(/^#/, "");
  if (m.length === 3) m = m.split("").map(function (c) { return c + c; }).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(m)) m = "5a5a5a";
  var n = parseInt(m, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(function (v) {
    return clampByte(v).toString(16).padStart(2, "0");
  }).join("");
}

function shade(hex, pct) {
  var c = hexToRgb(hex);
  var mix = pct > 0
    ? function (v) { return v + (255 - v) * pct; }
    : function (v) { return v * (1 + pct); };
  return rgbToHex(mix(c.r), mix(c.g), mix(c.b));
}

function deriveAccent(mainHex) {
  return { main: mainHex, hi: shade(mainHex, 0.78), lo: shade(mainHex, -0.42) };
}

/* 이미지가 깨졌을 때 대신 보여줄 무채색 자리표시 이미지 (매번 안전하게 인코딩) */
var FALLBACK_IMG = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
  '<rect width="100" height="100" fill="#ececec"/>' +
  '<path d="M28 66l14-18 10 12 8-10 12 16z" fill="#c6c6c6"/>' +
  '<circle cx="36" cy="34" r="7" fill="#c6c6c6"/>' +
  '<rect x="24" y="24" width="52" height="52" fill="none" stroke="#c6c6c6" stroke-width="2"/>' +
  '</svg>'
);

/* ------------------------------------------------------------ 기본 데이터 */

function defaultTPState() {
  return {
    lead: "✦ 한 줄 소개를 여기에 적어 주세요 ✦",
    info: [
      { k: "닉네임", v: "홍길동" },
      { k: "경력", v: "N년차" },
      { k: "주 시스템", v: "COC 7판, DnD 5E" },
      { k: "연락", v: "@아이디" }
    ],
    scales: [
      { l: "롤플레이", r: "룰 · 전투", v: 3 },
      { l: "시나리오 준수", r: "자유도", v: 3 },
      { l: "캐릭터 생존", r: "로스트 OK", v: 4 }
    ],
    prefs: {
      like: ["탐사 · 추리", "일상 · 힐링"],
      ok: ["전투 위주", "호러"],
      maybe: ["PvP (사전 합의 시)"],
      no: ["실존 인물 소재"]
    },
    books: [
      { name: "Call of Cthulhu 7판", items: [{ t: "키퍼 룰북", f: "실물" }, { t: "핸드북", f: "PDF" }] }
    ],
    records: [
      { date: "2026.01.01", title: "시나리오 제목", role: "PL", metas: ["시스템", "캐릭터 : ○○"], memo: "한 줄 후기" }
    ],
    recordsFold: true,
    stash: [
      { title: "시나리오 제목", tags: ["CoC 7판"], status: "GM 가능", players: "PL 2~4", time: "4~6시간", summary: "어떤 이야기인지 짧게 적어 주세요.", caution: "미리 알아야 할 소재나 주의할 점을 적어 주세요.", memo: "" }
    ],
    stashFold: true,
    rules: [
      { tag: "공통", lines: ["세션 전 미리 알려 두고 싶은 규칙을 적어 주세요."] }
    ],
    note: "세션 전에 하고 싶은 말을 적어 주세요.",
    updated: "2026.01.01"
  };
}

function defaultPFState() {
  return {
    name: "홍길동",
    meta: ["9n", "F"],
    lead: "주로 자캐 X 자캐 커플을 만들고 놉니다.",
    quote: "",
    quoteEm: "",
    tags: ["TRPG", "MOVIE", "BOOK"],
    rows: [
      { label: "Hobby", chips: [{ t: "다꾸", pick: false }, { t: "TRPG", pick: true }] },
      { label: "Anime", chips: [{ t: "작품명", pick: false }] }
    ]
  };
}

function defaultCGState() {
  return {
    title: "플레이 캐릭터 갤러리",
    items: [
      { img: "", name: "캐릭터 이름", tag: "시스템 / 시나리오" },
      { img: "", name: "캐릭터 이름", tag: "시스템 / 시나리오" },
      { img: "", name: "캐릭터 이름", tag: "" }
    ]
  };
}

function defaultState() {
  return { tab: "tp", accent: "#5a5a5a", tp: defaultTPState(), pf: defaultPFState(), cg: defaultCGState(), gl: defaultGLState(), custom: "" };
}

/* ------------------------------------------------------------ 저장/불러오기 */

var STORE_KEY = "tws-state-v1";
var STATE = loadState();

function loadState() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    var parsed = JSON.parse(raw);
    var d = defaultState();
    return {
      tab: parsed.tab || d.tab,
      accent: parsed.accent || d.accent,
      tp: Object.assign(d.tp, parsed.tp || {}),
      pf: Object.assign(d.pf, parsed.pf || {}),
      cg: Object.assign(d.cg, parsed.cg || {}),
      gl: Object.assign(d.gl, parsed.gl || {}),
      custom: typeof parsed.custom === "string" ? parsed.custom : ""
    };
  } catch (e) {
    return defaultState();
  }
}

var saveTimer = null;
function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function () {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(STATE)); } catch (e) {}
  }, 200);
}

/* ------------------------------------------------------------ 작은 DOM 헬퍼 */

function el(tag, attrs) {
  var node = document.createElement(tag);
  attrs = attrs || {};
  Object.keys(attrs).forEach(function (k) {
    if (k === "text") node.textContent = attrs[k];
    else if (k === "html") node.innerHTML = attrs[k];
    else if (k.indexOf("on") === 0 && typeof attrs[k] === "function") node[k] = attrs[k];
    else if (k === "class") node.className = attrs[k];
    else node.setAttribute(k, attrs[k]);
  });
  for (var i = 2; i < arguments.length; i++) {
    var c = arguments[i];
    if (c == null) continue;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  return node;
}

function iconBtn(label, title, onClick, danger) {
  return el("button", {
    type: "button",
    class: "icon-btn" + (danger ? " danger" : ""),
    title: title,
    text: label,
    onclick: onClick
  });
}

function fieldWrap(labelText, inputNode) {
  var wrap = el("div", { class: "f-field" });
  if (labelText) wrap.appendChild(el("label", { text: labelText }));
  wrap.appendChild(inputNode);
  return wrap;
}

function textInput(value, placeholder, onInput, type) {
  var input = el("input", { type: type || "text", value: value || "", placeholder: placeholder || "" });
  input.addEventListener("input", function () { onInput(input.value); });
  return input;
}

function textArea(value, placeholder, onInput) {
  var input = el("textarea", { placeholder: placeholder || "" });
  input.value = value || "";
  input.addEventListener("input", function () { onInput(input.value); });
  return input;
}

function addBtn(label, onClick) {
  return el("button", { type: "button", class: "add-btn", onclick: onClick, text: "+ " + label });
}

function moveItem(arr, i, dir) {
  var j = i + dir;
  if (j < 0 || j >= arr.length) return;
  var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
}

/** 카드 헤더(제목 + 위/아래/삭제 버튼)를 만들어 붙입니다 */
function cardHead(card, title, arr, i, rerender) {
  var head = el("div", { class: "f-card-head" });
  head.appendChild(el("span", { class: "f-card-title", text: title }));
  var actions = el("div", { class: "f-mini-actions" });
  actions.appendChild(iconBtn("↑", "위로", function () { moveItem(arr, i, -1); rerender(); }));
  actions.appendChild(iconBtn("↓", "아래로", function () { moveItem(arr, i, 1); rerender(); }));
  actions.appendChild(iconBtn("✕", "삭제", function () { arr.splice(i, 1); rerender(); }, true));
  head.appendChild(actions);
  card.appendChild(head);
}

/** 칩 목록 편집기 : arr(문자열 배열)를 그대로 편집합니다 */
function chipListEditor(arr, placeholder, rerenderLight) {
  var wrap = el("div", { class: "chip-list" });
  arr.forEach(function (val, i) {
    var input = el("input", { type: "text", value: val, placeholder: placeholder || "" });
    var w = Math.max(3, val.length) + 1;
    input.style.width = w + "ch";
    input.addEventListener("input", function () {
      arr[i] = input.value;
      input.style.width = Math.max(3, input.value.length) + 1 + "ch";
      rerenderLight();
    });
    var chip = el("span", { class: "chip-edit" }, input,
      iconBtn("✕", "삭제", function () { arr.splice(i, 1); chipListRebuild(); }));
    wrap.appendChild(chip);
  });
  function chipListRebuild() {
    // 상위에서 다시 그리도록 신호만 보냄 (구조 변경이므로 전체 폼 재구성 필요)
    rerenderLight(true);
  }
  return wrap;
}

/* ------------------------------------------------------------ 공통 : 미리보기 문서 */

function wrapPreviewDoc(innerHtml) {
  return "<!doctype html><html><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
    "<style>html,body{margin:0;padding:0;background:#eef0f3;}" +
    "body{padding:22px 16px;font-family:-apple-system,'Malgun Gothic',sans-serif;}" +
    "</style></head><body>" + innerHtml + "</body></html>";
}

/* ======================================================================
   TP : TRPG 성향표
   ====================================================================== */

function tpCss(ac) {
  return [
    '<style>',
    '.tp {',
    '  --tp-accent: ' + ac.main + ';',
    '  --tp-accent-hi: ' + ac.hi + ';',
    '  --tp-accent-lo: ' + ac.lo + ';',
    '  --tp-ink: #2e2e2e; --tp-soft: #7d7d7d; --tp-line: #c9c9c9;',
    '  --tp-dots: 2px dotted #d8d8d8;',
    '  --tp-chrome: linear-gradient(180deg,#fff 0%,#e8e8e8 48%,#d0d0d0 52%,#ececec 100%);',
    '  --tp-gloss: linear-gradient(180deg,rgba(255,255,255,.4) 0 50%,rgba(255,255,255,0) 50% 100%);',
    '  --tp-dark: linear-gradient(180deg,var(--tp-accent),var(--tp-accent-lo));',
    '  margin:8px 0 28px; color:var(--tp-ink); font-size:13px; line-height:1.6;',
    '}',
    '.tp,.tp *{box-sizing:border-box;}',
    '.tp b{font-weight:bold;}',
    '.tp-lead{position:relative;margin:0 0 32px;padding:16px 20px;text-align:center;color:#555;line-height:1.7;background:linear-gradient(180deg,#fff,#f0f0f0);border:2px solid #fff;border-radius:24px;box-shadow:0 0 0 1px var(--tp-line),0 3px 0 #d9d9d9;}',
    '.tp-lead::after{content:"";position:absolute;left:50%;bottom:-9px;width:14px;height:14px;margin-left:-7px;background:#f0f0f0;border-right:1px solid var(--tp-line);border-bottom:1px solid var(--tp-line);transform:rotate(45deg);}',
    '.tp-sec{position:relative;margin:36px 0 0;padding:24px 20px 12px;background:#fbfbfb;border:2px solid #fff;border-radius:24px;box-shadow:0 0 0 1px var(--tp-line),0 4px 0 #dedede;}',
    '.tp-sec::after{content:"✧";position:absolute;right:20px;top:-12px;font-size:18px;line-height:1;color:#a8a8a8;}',
    '.tp-tab{position:absolute;top:-14px;left:20px;padding:3px 16px;font-size:12px;font-weight:bold;line-height:1.6;color:#333;background:var(--tp-chrome);border:1px solid #9c9c9c;border-radius:999px;box-shadow:0 2px 0 #b5b5b5,inset 0 1px 0 #fff;}',
    '.tp-tab::before{content:"✦ ";color:#8a8a8a;}',
    '.tp-hint{margin-bottom:4px;text-align:center;font-size:11px;color:var(--tp-soft);}',
    '.tp-kv,.tp-pref,.tp-sys,.tp-rec,.tp-rule{padding:12px 0;}',
    '.tp-kv+.tp-kv,.tp-pref+.tp-pref,.tp-sys+.tp-sys,.tp-rec+.tp-rec,.tp-rule+.tp-rule{border-top:var(--tp-dots);}',
    '.tp-k,.tp-tag,.tp-date{padding:3px 8px;text-align:center;font-size:11px;font-weight:bold;line-height:1.5;word-break:keep-all;color:#333;background:var(--tp-chrome);border:1px solid #a8a8a8;border-radius:14px;box-shadow:0 2px 0 #bdbdbd;}',
    '.tp-kv{display:flex;align-items:flex-start;gap:12px;}',
    '.tp-k{flex:0 0 88px;} .tp-v{flex:1;min-width:0;padding-top:2px;}',
    '.tp-scale{display:flex;align-items:center;gap:12px;padding:4px 0;}',
    '.tp-l,.tp-r{flex:0 0 92px;font-size:12px;line-height:1.3;} .tp-l{text-align:right;}',
    '.tp-track{position:relative;flex:1;min-width:0;height:26px;margin:0 4px;}',
    '.tp-track::before{content:"";position:absolute;left:0;right:0;top:50%;height:10px;margin-top:-5px;border-radius:999px;background:linear-gradient(180deg,#dcdcdc,#f3f3f3);box-shadow:inset 0 1px 2px rgba(0,0,0,.28),0 1px 0 #fff;}',
    '.tp-track::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,#9a9a9a 2px,transparent 2.6px) 0% 50%/18px 18px no-repeat,radial-gradient(circle,#9a9a9a 2px,transparent 2.6px) 25% 50%/18px 18px no-repeat,radial-gradient(circle,#9a9a9a 2px,transparent 2.6px) 50% 50%/18px 18px no-repeat,radial-gradient(circle,#9a9a9a 2px,transparent 2.6px) 75% 50%/18px 18px no-repeat,radial-gradient(circle,#9a9a9a 2px,transparent 2.6px) 100% 50%/18px 18px no-repeat;}',
    '.tp-track i{position:absolute;top:50%;z-index:1;width:18px;height:18px;margin-top:-9px;border:2px solid #fff;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,var(--tp-accent-hi) 20%,var(--tp-accent) 62%,var(--tp-accent-lo) 100%);box-shadow:0 0 0 1px var(--tp-accent-lo),0 2px 4px rgba(0,0,0,.35);font-style:normal;}',
    '.v1 .tp-track i{left:0;} .v2 .tp-track i{left:calc((100% - 18px)*.25);} .v3 .tp-track i{left:calc((100% - 18px)*.5);} .v4 .tp-track i{left:calc((100% - 18px)*.75);} .v5 .tp-track i{left:calc(100% - 18px);}',
    '.tp-pref,.tp-sys,.tp-rule{display:flex;align-items:flex-start;gap:12px;}',
    '.tp-tag{flex:0 0 100px;} .tp-chips{flex:1;display:flex;flex-wrap:wrap;gap:8px;min-width:0;}',
    '.tp-chips>span{padding:3px 12px;font-size:12px;line-height:1.5;background:linear-gradient(180deg,#fff,#efefef);border:1px solid #b5b5b5;border-radius:15px;box-shadow:0 2px 0 #d0d0d0;}',
    '.tp-pref.like .tp-chips>span{color:#fff;background:var(--tp-gloss),var(--tp-dark);border-color:var(--tp-accent-lo);box-shadow:0 2px 0 var(--tp-accent-lo);}',
    '.tp-pref.ok .tp-chips>span{border-color:#4a4a4a;}',
    '.tp-pref.maybe .tp-chips>span{border-style:dashed;border-color:#777;color:#555;box-shadow:none;}',
    '.tp-pref.no .tp-chips>span{color:#8a8a8a;background:#ececec;border-color:#d6d6d6;box-shadow:none;text-decoration:line-through;}',
    '.tp-chips>.bk{position:relative;padding-left:20px;border-radius:8px 15px 15px 8px;}',
    '.tp-chips>.bk::before{content:"";position:absolute;left:7px;top:6px;bottom:6px;width:4px;border-radius:3px;background:var(--tp-accent);}',
    '.tp-chips>.bk.pdf{border-style:dashed;box-shadow:none;} .tp-chips>.bk.web{border-style:dotted;box-shadow:none;}',
    '.tp-chips>.bk.pdf::before{background:#a8a8a8;} .tp-chips>.bk.web::before{background:#cfcfcf;}',
    '.bk .fmt{display:inline-block;margin-left:6px;padding:0 8px;font-size:10px;line-height:1.6;color:#666;background:#e9e9e9;border:1px solid #c4c4c4;border-radius:999px;}',
    '.tp-rec{display:flex;align-items:flex-start;gap:12px;}',
    '.tp-date{flex:0 0 88px;} .tp-rec-body{flex:1;min-width:0;padding-top:1px;}',
    '.tp-rec-title{font-weight:bold;}',
    '.tp-rec-meta{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 4px;}',
    '.tp-rec-meta span{padding:0 10px;font-size:11px;line-height:1.7;background:#f1f1f1;border:1px solid #d3d3d3;border-radius:999px;}',
    '.tp-rec-meta .role{color:#fff;background:var(--tp-gloss),var(--tp-dark);border-color:var(--tp-accent-lo);}',
    '.tp-rec-memo{font-size:12px;color:#666;}',
    '.tp-stash{padding:12px 0;display:flex;flex-direction:column;gap:12px;}',
    '.tp-item{padding:12px 16px;background:#fff;border:1px solid #c4c4c4;border-radius:16px;box-shadow:0 2px 0 #dcdcdc;}',
    '.tp-item-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px;}',
    '.tp-item-head>b{flex:1 1 150px;min-width:0;font-size:14px;}',
    '.tp-item-head>span{padding:0 9px;font-size:11px;line-height:1.7;color:#666;background:#fff;border:1px solid #d0d0d0;border-radius:999px;}',
    '.tp-item-head>.st{padding:0 11px;color:#fff;background:var(--tp-gloss),var(--tp-dark);border-color:var(--tp-accent-lo);}',
    '.tp-doc{margin-top:10px;border-top:var(--tp-dots);}',
    '.tp-field{display:flex;align-items:flex-start;gap:12px;padding-top:8px;}',
    '.tp-fk{flex:0 0 76px;font-size:11px;font-weight:bold;color:var(--tp-soft);line-height:1.9;}',
    '.tp-fv{flex:1;min-width:0;font-size:12.5px;word-break:keep-all;overflow-wrap:anywhere;}',
    '.tp-note{margin:12px 0;padding:16px 20px;line-height:1.7;background:#f4f4f4;border:2px dashed #cfcfcf;border-radius:20px;}',
    '.tp-updated{margin-top:20px;text-align:right;font-size:11px;color:var(--tp-soft);}',
    '.tp-fold{padding:0;}',
    '.tp-fold>summary{display:flex;align-items:center;padding:24px 20px 12px;cursor:pointer;list-style:none;user-select:none;-webkit-tap-highlight-color:transparent;}',
    '.tp-fold>summary::-webkit-details-marker{display:none;} .tp-fold>summary::marker{content:"";}',
    '.tp-more{flex:1;display:flex;align-items:center;gap:8px;font-size:11px;color:var(--tp-soft);}',
    '.tp-cnt{margin-right:auto;padding:0 10px;line-height:1.7;color:#666;background:#f1f1f1;border:1px solid #d3d3d3;border-radius:999px;}',
    '.tp-on{display:none;} .tp-fold[open] .tp-on{display:inline;} .tp-fold[open] .tp-off{display:none;}',
    '.tp-chev{position:relative;flex:none;width:24px;height:24px;background:var(--tp-chrome);border:1px solid #a8a8a8;border-radius:50%;box-shadow:0 2px 0 #bdbdbd;}',
    '.tp-chev::after{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-5px 0 0 -3px;border-right:2px solid #555;border-bottom:2px solid #555;transform:rotate(45deg);}',
    '.tp-fold[open] .tp-chev::after{margin-top:-1px;transform:rotate(225deg);}',
    '.tp-fold-body{margin:0 20px;padding-bottom:12px;border-top:var(--tp-dots);}',
    '.tp-lines>div{position:relative;padding-left:16px;} .tp-lines>div+div{margin-top:6px;}',
    '.tp-lines>div::before{content:"✦";position:absolute;left:0;top:2px;font-size:9px;line-height:1.6;color:#a8a8a8;}',
    '@media (max-width:640px){.tp-sec{padding:24px 16px 12px;} .tp-k{flex-basis:72px;} .tp-scale{flex-wrap:wrap;row-gap:4px;} .tp-l,.tp-r{flex:1 1 40%;order:1;text-align:left;} .tp-r{text-align:right;} .tp-track{flex:1 1 100%;order:2;} .tp-pref,.tp-sys,.tp-rule{flex-direction:column;gap:8px;} .tp-tag{flex-basis:auto;padding:3px 14px;} .tp-rec{flex-direction:column;gap:8px;} .tp-date{flex-basis:auto;padding:3px 14px;} .tp-fold>summary{padding:24px 16px 12px;} .tp-fold-body{margin:0 16px;}}',
    '</style>'
  ].join("\n");
}

/* 도토리 시나리오의 문서 항목 (두 성향표가 함께 씁니다) */
var STASH_FIELDS = [["players", "플레이 인원"], ["time", "플레이 시간"], ["summary", "개요"], ["caution", "주의사항"], ["memo", "메모"]];

/* 여러 줄 입력을 줄마다 div로 바꿈 (빈 줄도 유지) */
function textLines(v) {
  return String(v).replace(/\s+$/, "").split("\n").map(function (l) {
    return '<div>' + (l.trim() ? escText(l) : '&nbsp;') + '</div>';
  }).join('');
}

function stashFieldsHtml(it, prefix) {
  var rows = STASH_FIELDS.filter(function (f) { return String(it[f[0]] || "").trim(); }).map(function (f) {
    return '<div class="' + prefix + '-field"><span class="' + prefix + '-fk">' + f[1] + '</span>' +
      '<div class="' + prefix + '-fv">' + textLines(it[f[0]]) + '</div></div>';
  }).join('');
  return rows ? '<div class="' + prefix + '-doc">' + rows + '</div>' : '';
}

function buildTPHtml(s, ac) {
  var o = [];
  o.push(tpCss(ac));
  o.push('<div class="tp">');
  if (s.lead) o.push('  <div class="tp-lead">' + escText(s.lead) + '</div>');

  if (s.info && s.info.length) {
    o.push('  <div class="tp-sec">');
    o.push('    <div class="tp-tab">기본 정보</div>');
    s.info.forEach(function (row) {
      o.push('    <div class="tp-kv"><span class="tp-k">' + escText(row.k) + '</span><span class="tp-v">' + escText(row.v) + '</span></div>');
    });
    o.push('  </div>');
  }

  if (s.scales && s.scales.length) {
    o.push('  <div class="tp-sec">');
    o.push('    <div class="tp-tab">플레이 성향</div>');
    o.push('    <div class="tp-hint">1 = 왼쪽 끝 · 3 = 중간 · 5 = 오른쪽 끝</div>');
    s.scales.forEach(function (row) {
      var v = Math.max(1, Math.min(5, parseInt(row.v, 10) || 3));
      o.push('    <div class="tp-scale v' + v + '"><span class="tp-l">' + escText(row.l) + '</span><span class="tp-track"><i></i></span><span class="tp-r">' + escText(row.r) + '</span></div>');
    });
    o.push('  </div>');
  }

  var prefDefs = [["like", "◎ 선호"], ["ok", "○ 가능"], ["maybe", "△ 조건부"], ["no", "✕ NG"]];
  var hasPref = prefDefs.some(function (d) { return (s.prefs[d[0]] || []).length; });
  if (hasPref) {
    o.push('  <div class="tp-sec">');
    o.push('    <div class="tp-tab">호불호</div>');
    prefDefs.forEach(function (d) {
      var items = s.prefs[d[0]] || [];
      if (!items.length) return;
      o.push('    <div class="tp-pref ' + d[0] + '">');
      o.push('      <div class="tp-tag">' + escText(d[1]) + '</div>');
      o.push('      <div class="tp-chips">' + items.map(function (t) { return '<span>' + escText(t) + '</span>'; }).join('') + '</div>');
      o.push('    </div>');
    });
    o.push('  </div>');
  }

  if (s.books && s.books.length) {
    o.push('  <div class="tp-sec">');
    o.push('    <div class="tp-tab">보유책</div>');
    o.push('    <div class="tp-hint">실선 = 실물 · 파선 = PDF · 점선 = WEB</div>');
    s.books.forEach(function (sys) {
      o.push('    <div class="tp-sys">');
      o.push('      <div class="tp-tag">' + escText(sys.name) + '</div>');
      o.push('      <div class="tp-chips">' + (sys.items || []).map(function (b) {
        var cls = 'bk' + (b.f === 'PDF' ? ' pdf' : b.f === 'WEB' ? ' web' : '');
        return '<span class="' + cls + '"><b>' + escText(b.t) + '</b><span class="fmt">' + escText(b.f || '실물') + '</span></span>';
      }).join(' ') + '</div>');
      o.push('    </div>');
    });
    o.push('  </div>');
  }

  if (s.records && s.records.length) {
    var recBody = s.records.map(function (r) {
      var metas = '<span class="role">' + escText(r.role || 'PL') + '</span>' +
        (r.metas || []).map(function (m) { return '<span>' + escText(m) + '</span>'; }).join('');
      return '      <div class="tp-rec"><span class="tp-date">' + escText(r.date) + '</span>' +
        '<div class="tp-rec-body"><div class="tp-rec-title">' + escText(r.title) + '</div>' +
        '<div class="tp-rec-meta">' + metas + '</div>' +
        '<div class="tp-rec-memo">' + escText(r.memo || '-') + '</div></div></div>';
    }).join('\n');
    if (s.recordsFold) {
      o.push('  <details class="tp-sec tp-fold"' + (s.recordsOpen ? ' open' : '') + '>');
      o.push('    <summary><span class="tp-tab">플레이 시나리오 기록</span><span class="tp-more"><span class="tp-cnt">' + s.records.length + '건</span><span class="tp-off">펼치기</span><span class="tp-on">접기</span><span class="tp-chev"></span></span></summary>');
      o.push('    <div class="tp-fold-body">');
      o.push(recBody);
      o.push('    </div>');
      o.push('  </details>');
    } else {
      o.push('  <div class="tp-sec">');
      o.push('    <div class="tp-tab">플레이 시나리오 기록</div>');
      o.push(recBody);
      o.push('  </div>');
    }
  }

  if (s.stash && s.stash.length) {
    var stashBody = '      <div class="tp-stash">' + s.stash.map(function (it) {
      return '<div class="tp-item"><div class="tp-item-head"><b>' + escText(it.title) + '</b>' +
        (it.tags || []).map(function (t) { return '<span>' + escText(t) + '</span>'; }).join('') +
        (it.status ? '<span class="st">' + escText(it.status) + '</span>' : '') + '</div>' +
        stashFieldsHtml(it, 'tp') + '</div>';
    }).join('') + '</div>';
    if (s.stashFold) {
      o.push('  <details class="tp-sec tp-fold"' + (s.stashOpen ? ' open' : '') + '>');
      o.push('    <summary><span class="tp-tab">도토리 시나리오 목록</span><span class="tp-more"><span class="tp-cnt">' + s.stash.length + '건</span><span class="tp-off">펼치기</span><span class="tp-on">접기</span><span class="tp-chev"></span></span></summary>');
      o.push('    <div class="tp-fold-body">');
      o.push(stashBody);
      o.push('    </div>');
      o.push('  </details>');
    } else {
      o.push('  <div class="tp-sec">');
      o.push('    <div class="tp-tab">도토리 시나리오 목록</div>');
      o.push(stashBody);
      o.push('  </div>');
    }
  }

  if (s.rules && s.rules.length) {
    o.push('  <div class="tp-sec">');
    o.push('    <div class="tp-tab">공지</div>');
    s.rules.forEach(function (r) {
      o.push('    <div class="tp-rule">');
      o.push('      <div class="tp-tag">' + escText(r.tag) + '</div>');
      o.push('      <div class="tp-lines">' + (r.lines || []).map(function (l) { return '<div>' + escText(l) + '</div>'; }).join('') + '</div>');
      o.push('    </div>');
    });
    o.push('  </div>');
  }

  if (s.note) {
    o.push('  <div class="tp-sec">');
    o.push('    <div class="tp-tab">하고 싶은 말</div>');
    o.push('    <div class="tp-note">' + escText(s.note) + '</div>');
    o.push('  </div>');
  }

  if (s.updated) o.push('  <div class="tp-updated">✦ 최종 수정 ' + escText(s.updated) + '</div>');
  o.push('</div>');
  return o.join('\n') + '\n';
}

/* ======================================================================
   TN : TRPG 성향표 (노트) — STATE.tp 내용을 그대로 씁니다
   ====================================================================== */

function tnCss(ac) {
  return [
    '<style>',
    '.tn{--tn-accent:' + ac.main + ';--tn-mark:' + ac.hi + ';--tn-ink:#33302b;--tn-soft:#8a857c;--tn-rule:#e4ded2;',
    'max-width:680px;margin:8px auto 28px;padding:32px 28px 24px 48px;position:relative;color:var(--tn-ink);background:#fdfcf8;border:1px solid #ddd6c8;border-radius:3px;font-size:13px;line-height:1.8;text-align:left;word-break:keep-all;overflow-wrap:anywhere;}',
    '.tn,.tn *{box-sizing:border-box;}',
    '.tn::before{content:"";position:absolute;top:0;bottom:0;left:30px;width:1px;background:#e3b4ac;}',
    '.tn b{font-weight:bold;}',
    '.tn-lead{font-size:18px;font-weight:bold;line-height:1.6;padding-bottom:12px;border-bottom:2px solid var(--tn-ink);}',
    '.tn-sec{margin-top:30px;}',
    '.tn-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding-bottom:4px;font-size:14px;font-weight:bold;border-bottom:1px solid var(--tn-ink);}',
    '.tn-h>span{font-size:11px;font-weight:normal;color:var(--tn-soft);}',
    '.tn-row{display:flex;align-items:flex-start;gap:12px;padding:6px 0;border-bottom:1px solid var(--tn-rule);}',
    '.tn-k{flex:0 0 88px;color:var(--tn-soft);font-size:12px;}',
    '.tn-v{flex:1;min-width:0;}',
    '.tn-l,.tn-r{flex:0 0 88px;font-size:12px;} .tn-l{text-align:right;}',
    '.tn-track{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;height:23px;}',
    '.tn-track i{display:block;width:10px;height:10px;border:1px solid #a49e93;border-radius:50%;}',
    '.tn-track i.on{width:14px;height:14px;border-color:var(--tn-accent);background:var(--tn-accent);}',
    '.tn-words{display:flex;flex-wrap:wrap;column-gap:16px;}',
    '.tn-like .tn-words>span{background:linear-gradient(transparent 58%,var(--tn-mark) 58%);}',
    '.tn-maybe .tn-words>span{color:#6b665d;}',
    '.tn-no .tn-words>span{color:var(--tn-soft);text-decoration:line-through;}',
    '.tn-words small{margin-left:3px;font-size:10px;color:var(--tn-soft);}',
    '.tn-sub{font-size:12px;color:var(--tn-soft);}',
    '.tn-fold>summary{display:flex;align-items:baseline;gap:10px;font-size:14px;font-weight:bold;padding-bottom:4px;border-bottom:1px solid var(--tn-ink);cursor:pointer;list-style:none;}',
    '.tn-fold>summary::-webkit-details-marker{display:none;} .tn-fold>summary::marker{content:"";}',
    '.tn-count{font-size:11px;font-weight:normal;color:var(--tn-soft);}',
    '.tn-toggle{margin-left:auto;font-size:11px;font-weight:normal;color:var(--tn-soft);}',
    '.tn-toggle::after{content:"펼치기 +";} .tn-fold[open] .tn-toggle::after{content:"접기 −";}',
    '.tn-item{padding:14px 0;border-bottom:1px solid var(--tn-rule);}',
    '.tn-title{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:10px;}',
    '.tn-title>b{font-size:14px;}',
    '.tn-title>span{font-size:11px;color:var(--tn-soft);}',
    '.tn-title>.tn-st{margin-left:auto;padding:0 6px;color:var(--tn-accent);border:1px solid var(--tn-accent);border-radius:2px;line-height:1.6;}',
    '.tn-doc{margin-top:6px;}',
    '.tn-field{display:flex;align-items:flex-start;gap:12px;padding:3px 0;}',
    '.tn-fk{flex:0 0 76px;font-size:12px;color:var(--tn-soft);}',
    '.tn-fv{flex:1;min-width:0;}',
    '.tn-note{padding-top:8px;}',
    '.tn-updated{margin-top:24px;text-align:right;font-size:11px;color:var(--tn-soft);}',
    '@media (max-width:640px){.tn{padding:24px 16px 20px 32px;} .tn::before{left:18px;} .tn-k{flex-basis:68px;} .tn-l,.tn-r{flex-basis:68px;} .tn-field{flex-direction:column;gap:0;padding:5px 0;} .tn-fk{flex-basis:auto;} .tn-fv{width:100%;}}',
    '</style>'
  ].join('\n');
}

function buildTNHtml(s, ac) {
  var o = [tnCss(ac), '<div class="tn">'];
  function open(title, hint) {
    o.push('  <div class="tn-sec">');
    o.push('    <div class="tn-h">' + title + (hint ? '<span>' + hint + '</span>' : '') + '</div>');
  }
  function close() { o.push('  </div>'); }
  function row(cls, key, value) {
    o.push('    <div class="tn-row' + cls + '"><span class="tn-k">' + key + '</span><div class="tn-v">' + value + '</div></div>');
  }
  function fold(title, list, isOpen, body, folded) {
    if (!folded) { open(title); o.push(body); close(); return; }
    o.push('  <details class="tn-sec tn-fold"' + (isOpen ? ' open' : '') + '>');
    o.push('    <summary>' + title + '<span class="tn-count">' + list.length + '건</span><span class="tn-toggle"></span></summary>');
    o.push(body);
    o.push('  </details>');
  }
  function spans(list) { return (list || []).map(function (t) { return '<span>' + escText(t) + '</span>'; }).join(' '); }

  /* 노트 스타일에서는 소개 앞뒤의 장식 기호를 뺍니다 */
  var lead = String(s.lead || "").replace(/^[\s✦✧]+|[\s✦✧]+$/g, "");
  if (lead) o.push('  <div class="tn-lead">' + escText(lead) + '</div>');

  if (s.info && s.info.length) {
    open('기본 정보');
    s.info.forEach(function (r) { row('', escText(r.k), escText(r.v)); });
    close();
  }

  if (s.scales && s.scales.length) {
    open('플레이 성향');
    s.scales.forEach(function (r) {
      var v = Math.max(1, Math.min(5, parseInt(r.v, 10) || 3));
      var dots = [1, 2, 3, 4, 5].map(function (n) { return n === v ? '<i class="on"></i>' : '<i></i>'; }).join('');
      o.push('    <div class="tn-row"><span class="tn-l">' + escText(r.l) + '</span><span class="tn-track">' + dots + '</span><span class="tn-r">' + escText(r.r) + '</span></div>');
    });
    close();
  }

  var prefs = [["like", "선호"], ["ok", "가능"], ["maybe", "조건부"], ["no", "NG"]].filter(function (d) { return (s.prefs[d[0]] || []).length; });
  if (prefs.length) {
    open('호불호');
    prefs.forEach(function (d) { row(' tn-' + d[0], d[1], '<div class="tn-words">' + spans(s.prefs[d[0]]) + '</div>'); });
    close();
  }

  if (s.books && s.books.length) {
    open('보유책');
    s.books.forEach(function (sys) {
      row('', escText(sys.name), '<div class="tn-words">' + (sys.items || []).map(function (b) {
        return '<span>' + escText(b.t) + '<small>' + escText(b.f || '실물') + '</small></span>';
      }).join(' ') + '</div>');
    });
    close();
  }

  if (s.records && s.records.length) {
    var recs = s.records.map(function (r) {
      var sub = [r.role || 'PL'].concat(r.metas || []).map(escText).join(' / ');
      return '    <div class="tn-row"><span class="tn-k">' + escText(r.date) + '</span><div class="tn-v"><b>' + escText(r.title) + '</b>' +
        '<div class="tn-sub">' + sub + '</div>' + (r.memo && r.memo !== '-' ? '<div>' + escText(r.memo) + '</div>' : '') + '</div></div>';
    }).join('\n');
    fold('플레이 시나리오 기록', s.records, s.recordsOpen, recs, s.recordsFold);
  }

  if (s.stash && s.stash.length) {
    var stash = s.stash.map(function (it) {
      return '    <div class="tn-item"><div class="tn-title"><b>' + escText(it.title) + '</b>' + spans(it.tags) +
        (it.status ? '<span class="tn-st">' + escText(it.status) + '</span>' : '') + '</div>' +
        stashFieldsHtml(it, 'tn') + '</div>';
    }).join('\n');
    fold('도토리 시나리오 목록', s.stash, s.stashOpen, stash, s.stashFold);
  }

  if (s.rules && s.rules.length) {
    open('공지');
    s.rules.forEach(function (r) {
      row('', escText(r.tag), (r.lines || []).map(function (l) { return '<div>' + escText(l) + '</div>'; }).join(''));
    });
    close();
  }

  if (s.note) {
    open('하고 싶은 말');
    o.push('    <div class="tn-note">' + textLines(s.note) + '</div>');
    close();
  }

  if (s.updated) o.push('  <div class="tn-updated">최종 수정 ' + escText(s.updated) + '</div>');
  o.push('</div>');
  return o.join('\n') + '\n';
}

/* ======================================================================
   PF : 프로필 카드
   ====================================================================== */

function pfCss(ac) {
  return [
    '<style>',
    '.pf {',
    '  --pf-accent: ' + ac.main + '; --pf-accent-hi: ' + ac.hi + '; --pf-accent-lo: ' + ac.lo + ';',
    '  --pf-ink:#2e2e2e; --pf-line:#c9c9c9; --pf-dots:2px dotted #d8d8d8;',
    '  --pf-chrome: linear-gradient(180deg,#fff 0%,#e8e8e8 48%,#d0d0d0 52%,#ececec 100%);',
    '  --pf-gloss: linear-gradient(180deg,rgba(255,255,255,.4) 0 50%,rgba(255,255,255,0) 50% 100%);',
    '  max-width:450px;margin:8px auto 28px;padding:32px 28px 24px;color:var(--pf-ink);line-height:1.6;',
    '  background:linear-gradient(180deg,#fff,#f6f6f6);border:2px solid #fff;border-radius:28px;',
    '  box-shadow:0 0 0 1px var(--pf-line),0 6px 0 #dcdcdc,0 14px 26px rgba(0,0,0,.06);',
    '}',
    '.pf,.pf *{box-sizing:border-box;} .pf b{font-weight:bold;}',
    '.pf-head{margin-bottom:24px;padding:24px 16px 20px;text-align:center;background:radial-gradient(#e2e2e2 1px,transparent 1.4px) 0 0/12px 12px,linear-gradient(180deg,#fff,#f1f1f1);border:1px solid #dcdcdc;border-radius:22px;box-shadow:inset 0 1px 0 #fff;}',
    '.pf-name{display:flex;align-items:center;justify-content:center;gap:12px;font-size:24px;font-weight:800;letter-spacing:-.5px;line-height:1.3;text-shadow:1px 1px 0 #fff,2px 2px 0 #c4c4c4;}',
    '.pf-name::before,.pf-name::after{content:"✦";font-size:14px;line-height:1;color:#a8a8a8;text-shadow:none;}',
    '.pf-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px;}',
    '.pf-meta span{padding:2px 16px;font-size:12px;font-weight:bold;line-height:1.6;color:#333;background:var(--pf-chrome);border:1px solid #a8a8a8;border-radius:999px;box-shadow:0 2px 0 #bdbdbd;}',
    '.pf-bubble{position:relative;margin:0 0 32px;padding:16px 20px;text-align:center;font-size:13px;line-height:1.7;color:#555;background:linear-gradient(180deg,#fff,#f0f0f0);border:2px solid #fff;border-radius:24px;box-shadow:0 0 0 1px var(--pf-line),0 3px 0 #d9d9d9;}',
    '.pf-bubble::after{content:"";position:absolute;left:50%;bottom:-9px;width:14px;height:14px;margin-left:-7px;background:#f0f0f0;border-right:1px solid var(--pf-line);border-bottom:1px solid var(--pf-line);transform:rotate(45deg);}',
    '.pf-bubble b{color:#222;} .pf-bubble>div+div{margin-top:8px;}',
    '.pf-quote{font-size:12px;color:#777;}',
    '.pf-quote em{font-style:normal;display:inline-block;margin:0 2px;padding:0 10px;font-weight:bold;line-height:1.5;color:#fff;background:var(--pf-gloss),linear-gradient(180deg,var(--pf-accent),var(--pf-accent-lo));border:1px solid var(--pf-accent-lo);border-radius:999px;}',
    '.pf-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:20px;}',
    '.pf-tags span{padding:1px 11px 1px 12px;font-size:11px;letter-spacing:1px;line-height:1.8;color:#666;background:#fff;border:1px dashed #a8a8a8;border-radius:999px;}',
    '.pf-row{padding:20px 0;border-top:var(--pf-dots);}',
    '.pf-label{display:block;width:max-content;margin-bottom:12px;padding:2px 14px 2px 16px;font-size:11px;font-weight:bold;letter-spacing:1px;line-height:1.7;text-transform:uppercase;color:#333;background:var(--pf-chrome);border:1px solid #a8a8a8;border-radius:999px;box-shadow:0 2px 0 #bdbdbd;}',
    '.pf-label::before{content:"✦ ";color:#8a8a8a;}',
    '.pf-chips{display:flex;flex-wrap:wrap;gap:8px;}',
    '.pf-chips>span{padding:4px 14px;font-size:13px;line-height:1.5;color:#333;background:linear-gradient(180deg,#fff,#efefef);border:1px solid #b5b5b5;border-radius:16px;box-shadow:0 2px 0 #d0d0d0;}',
    '.pf-chips>span.pick{color:#fff;background:var(--pf-gloss),linear-gradient(180deg,var(--pf-accent),var(--pf-accent-lo));border-color:var(--pf-accent-lo);box-shadow:0 2px 0 var(--pf-accent-lo);}',
    '.pf-foot{padding-top:16px;border-top:var(--pf-dots);text-align:center;font-size:12px;line-height:1;letter-spacing:8px;text-indent:8px;color:#b0b0b0;}',
    '@media (max-width:480px){.pf{padding:24px 18px 20px;border-radius:24px;} .pf-head{padding:20px 12px 16px;margin-bottom:20px;} .pf-name{font-size:22px;} .pf-bubble{padding:14px 16px;margin-bottom:28px;}}',
    '</style>'
  ].join('\n');
}

function buildPFHtml(s, ac) {
  var o = [];
  o.push(pfCss(ac));
  o.push('<div class="pf">');
  o.push('  <div class="pf-head">');
  o.push('    <div class="pf-name">' + escText(s.name || '이름') + '</div>');
  if (s.meta && s.meta.length) {
    o.push('    <div class="pf-meta">' + s.meta.map(function (m) { return '<span>' + escText(m) + '</span>'; }).join('') + '</div>');
  }
  o.push('  </div>');

  if (s.lead || s.quote) {
    o.push('  <div class="pf-bubble">');
    if (s.lead) o.push('    <div>' + escText(s.lead) + '</div>');
    if (s.quote) {
      var q = escText(s.quote);
      if (s.quoteEm) q = q.split(escText(s.quoteEm)).join('<em>' + escText(s.quoteEm) + '</em>');
      o.push('    <div class="pf-quote">' + q + '</div>');
    }
    o.push('  </div>');
  }

  if (s.tags && s.tags.length) {
    o.push('  <div class="pf-tags">' + s.tags.map(function (t) { return '<span>' + escText(t) + '</span>'; }).join('') + '</div>');
  }

  (s.rows || []).forEach(function (row) {
    if (!row.label) return;
    o.push('  <div class="pf-row">');
    o.push('    <div class="pf-label">' + escText(row.label) + '</div>');
    o.push('    <div class="pf-chips">' + (row.chips || []).map(function (c) {
      return '<span' + (c.pick ? ' class="pick"' : '') + '>' + escText(c.t) + '</span>';
    }).join('') + '</div>');
    o.push('  </div>');
  });

  o.push('  <div class="pf-foot">✧ ✦ ✧</div>');
  o.push('</div>');
  return o.join('\n') + '\n';
}

/* ======================================================================
   CG : 캐릭터 갤러리 (가로 3칸)
   ====================================================================== */

function cgCss(ac) {
  return [
    '<style>',
    '.cg {',
    '  --cg-accent: ' + ac.main + '; --cg-line:#c9c9c9;',
    '  --cg-chrome: linear-gradient(180deg,#fff 0%,#e8e8e8 48%,#d0d0d0 52%,#ececec 100%);',
    '  margin:8px 0 28px; color:#2e2e2e; font-size:13px; line-height:1.6;',
    '}',
    '.cg,.cg *{box-sizing:border-box;}',
    '.cg-tab{display:inline-block;margin-bottom:16px;padding:3px 16px;font-size:12px;font-weight:bold;line-height:1.6;color:#333;background:var(--cg-chrome);border:1px solid #9c9c9c;border-radius:999px;box-shadow:0 2px 0 #b5b5b5,inset 0 1px 0 #fff;}',
    '.cg-tab::before{content:"✦ ";color:#8a8a8a;}',
    '.cg-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;}',
    '.cg-frame{position:relative;aspect-ratio:1/1;overflow:hidden;border-radius:18px;background:#ececec;border:2px solid #fff;box-shadow:0 0 0 1px var(--cg-line),0 4px 0 #dedede;}',
    '.cg-frame img{display:block;width:100%;height:100%;object-fit:cover;}',
    '.cg-name{margin-top:9px;text-align:center;font-weight:bold;font-size:12.5px;word-break:keep-all;}',
    '.cg-tagpill{display:block;width:max-content;max-width:100%;margin:5px auto 0;padding:1px 11px;font-size:10.5px;line-height:1.6;color:#333;background:var(--cg-chrome);border:1px solid #a8a8a8;border-radius:999px;box-shadow:0 2px 0 #bdbdbd;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '@media (max-width:480px){.cg-grid{grid-template-columns:repeat(2,1fr);}}',
    '</style>'
  ].join('\n');
}

function buildCGHtml(s, ac) {
  var o = [];
  o.push(cgCss(ac));
  o.push('<div class="cg">');
  if (s.title) o.push('  <div class="cg-tab">' + escText(s.title) + '</div>');
  o.push('  <div class="cg-grid">');
  (s.items || []).forEach(function (it) {
    var src = it.img ? escAttr(it.img) : FALLBACK_IMG;
    o.push('    <div class="cg-item">');
    o.push('      <div class="cg-frame"><img src="' + src + '" alt="' + escAttr(it.name || '') +
      '" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMG + '\';"></div>');
    if (it.name) o.push('      <div class="cg-name">' + escText(it.name) + '</div>');
    if (it.tag) o.push('      <div class="cg-tagpill">' + escText(it.tag) + '</div>');
    o.push('    </div>');
  });
  o.push('  </div>');
  o.push('</div>');
  return o.join('\n') + '\n';
}

/* ======================================================================
   폼 렌더링 — TP
   ====================================================================== */

function renderTPForm(root) {
  var s = STATE.tp;
  var n = 0;
  function sec(title, desc) {
    n++;
    var wrap = el("div", { class: "f-section" });
    var head = el("div", { class: "f-section-head" });
    head.appendChild(el("div", { class: "f-title" }, el("span", { class: "f-no", text: String(n).padStart(2, "0") }), title));
    wrap.appendChild(head);
    if (desc) wrap.appendChild(el("div", { class: "f-desc", text: desc }));
    root.appendChild(wrap);
    return wrap;
  }

  root.appendChild(el("div", { class: "f-desc", text: "01 성향표와 02 노트 성향표는 같은 내용을 씁니다. 여기서 고치면 양쪽에 반영돼요." }));

  // 한 줄 소개
  var s1 = sec("한 줄 소개");
  s1.appendChild(fieldWrap(null, textInput(s.lead, "한 줄 소개", function (v) { s.lead = v; scheduleUpdate(); })));

  // 기본 정보
  var s2 = sec("기본 정보", "항목 이름과 내용을 자유롭게 추가·삭제하세요.");
  s.info.forEach(function (row, i) {
    var card = el("div", { class: "f-card" });
    cardHead(card, row.k || "항목", s.info, i, function () { rerenderTP(); });
    var line = el("div", { class: "f-row2" });
    line.appendChild(textInput(row.k, "항목 이름", function (v) { row.k = v; scheduleUpdate(); }));
    line.appendChild(textInput(row.v, "내용", function (v) { row.v = v; scheduleUpdate(); }));
    card.appendChild(line);
    s2.appendChild(card);
  });
  s2.appendChild(addBtn("항목 추가", function () { s.info.push({ k: "항목", v: "" }); rerenderTP(); }));

  // 플레이 성향
  var s3 = sec("플레이 성향", "구슬은 1(왼쪽 끝) ~ 5(오른쪽 끝) 사이입니다.");
  s.scales.forEach(function (row, i) {
    var card = el("div", { class: "f-card" });
    cardHead(card, (row.l || "왼쪽") + " ↔ " + (row.r || "오른쪽"), s.scales, i, function () { rerenderTP(); });
    var line = el("div", { class: "f-row2" });
    line.appendChild(textInput(row.l, "왼쪽 끝", function (v) { row.l = v; scheduleUpdate(); }));
    line.appendChild(textInput(row.r, "오른쪽 끝", function (v) { row.r = v; scheduleUpdate(); }));
    card.appendChild(line);
    var rangeWrap = el("div", { class: "range-row" });
    var range = el("input", { type: "range", min: "1", max: "5", step: "1", value: String(row.v || 3) });
    var val = el("span", { class: "range-val", text: String(row.v || 3) });
    range.addEventListener("input", function () { row.v = parseInt(range.value, 10); val.textContent = range.value; scheduleUpdate(); });
    rangeWrap.appendChild(range); rangeWrap.appendChild(val);
    card.appendChild(rangeWrap);
    s3.appendChild(card);
  });
  s3.appendChild(addBtn("성향 항목 추가", function () { s.scales.push({ l: "왼쪽", r: "오른쪽", v: 3 }); rerenderTP(); }));

  // 호불호
  var s4 = sec("호불호", "칩을 입력하고 Enter나 다른 칸을 누르면 반영됩니다.");
  [["like", "◎ 선호"], ["ok", "○ 가능"], ["maybe", "△ 조건부"], ["no", "✕ NG"]].forEach(function (d) {
    var card = el("div", { class: "f-card" });
    card.appendChild(el("div", { class: "f-card-title", text: d[1] }));
    card.appendChild(chipListEditor(s.prefs[d[0]], "항목", function (structural) { structural ? rerenderTP() : scheduleUpdate(); scheduleUpdate(); }));
    card.appendChild(addBtn("칩 추가", function () { s.prefs[d[0]].push(""); rerenderTP(); }));
    s4.appendChild(card);
  });

  // 보유책
  var s5 = sec("보유책", "시스템별로 묶어서 정리합니다. 형식은 실물 · PDF · WEB 중 하나입니다.");
  s.books.forEach(function (sys, si) {
    var card = el("div", { class: "f-card" });
    cardHead(card, sys.name || "시스템", s.books, si, function () { rerenderTP(); });
    card.appendChild(fieldWrap("시스템 이름", textInput(sys.name, "예: Call of Cthulhu 7판", function (v) { sys.name = v; scheduleUpdate(); })));
    (sys.items || []).forEach(function (bk, bi) {
      var row = el("div", { class: "f-row3" });
      row.appendChild(textInput(bk.t, "책 제목", function (v) { bk.t = v; scheduleUpdate(); }));
      var sel = el("select");
      ["실물", "PDF", "WEB"].forEach(function (opt) {
        sel.appendChild(el("option", { value: opt, text: opt, selected: bk.f === opt ? "selected" : undefined }));
      });
      sel.value = bk.f || "실물";
      sel.addEventListener("change", function () { bk.f = sel.value; scheduleUpdate(); });
      row.appendChild(sel);
      row.appendChild(iconBtn("✕ 삭제", "이 책 삭제", function () { sys.items.splice(bi, 1); rerenderTP(); }, true));
      card.appendChild(row);
    });
    card.appendChild(addBtn("책 추가", function () { (sys.items = sys.items || []).push({ t: "책 제목", f: "실물" }); rerenderTP(); }));
    s5.appendChild(card);
  });
  s5.appendChild(addBtn("시스템 추가", function () { s.books.push({ name: "시스템 이름", items: [] }); rerenderTP(); }));

  // 시나리오 기록
  var s6 = sec("플레이 시나리오 기록", "최근 기록을 목록 맨 위에 추가하세요.");
  var foldRow = el("label", { class: "check-row" });
  var foldChk = el("input", { type: "checkbox" });
  foldChk.checked = !!s.recordsFold;
  foldChk.addEventListener("change", function () { s.recordsFold = foldChk.checked; scheduleUpdate(); });
  foldRow.appendChild(foldChk); foldRow.appendChild(document.createTextNode("접었다 펴는 상자로 보이기"));
  s6.appendChild(foldRow);
  s.records.forEach(function (r, i) {
    var card = el("div", { class: "f-card" });
    cardHead(card, r.title || "기록", s.records, i, function () { rerenderTP(); });
    var row1 = el("div", { class: "f-row2" });
    row1.appendChild(textInput(r.date, "날짜 (2026.01.01)", function (v) { r.date = v; scheduleUpdate(); }));
    row1.appendChild(textInput(r.title, "시나리오 제목", function (v) { r.title = v; scheduleUpdate(); }));
    card.appendChild(row1);
    var row2 = el("div", { class: "f-row2" });
    var roleSel = el("select");
    ["PL", "KP", "GM"].forEach(function (opt) { roleSel.appendChild(el("option", { value: opt, text: opt })); });
    roleSel.value = r.role || "PL";
    roleSel.addEventListener("change", function () { r.role = roleSel.value; scheduleUpdate(); });
    row2.appendChild(roleSel);
    row2.appendChild(el("div"));
    card.appendChild(row2);
    card.appendChild(fieldWrap("꼬리표 (쉼표로 구분 : 시스템, 캐릭터 등)", textInput((r.metas || []).join(", "), "시스템, 캐릭터 : ○○", function (v) {
      r.metas = v.split(",").map(function (x) { return x.trim(); }).filter(Boolean); scheduleUpdate();
    })));
    card.appendChild(fieldWrap("한 줄 후기", textInput(r.memo, "-", function (v) { r.memo = v; scheduleUpdate(); })));
    s6.appendChild(card);
  });
  s6.appendChild(addBtn("기록 추가", function () { s.records.unshift({ date: "", title: "", role: "PL", metas: [], memo: "-" }); rerenderTP(); }));

  // 도토리 시나리오 목록
  var s7 = sec("도토리 시나리오 목록", "아직 안 돌린 시나리오를 정리합니다. 비워 둔 항목은 코드에 나오지 않아요.");
  var peekRow = el("label", { class: "check-row" });
  var peekChk = el("input", { type: "checkbox" });
  peekChk.checked = previewOpen;
  peekChk.addEventListener("change", function () { previewOpen = peekChk.checked; updateOutput(); });
  peekRow.appendChild(peekChk); peekRow.appendChild(document.createTextNode("미리보기에서는 펼쳐 두기 (복사되는 코드는 접힌 상태)"));
  s7.appendChild(peekRow);
  var foldRow2 = el("label", { class: "check-row" });
  var foldChk2 = el("input", { type: "checkbox" });
  foldChk2.checked = !!s.stashFold;
  foldChk2.addEventListener("change", function () { s.stashFold = foldChk2.checked; scheduleUpdate(); });
  foldRow2.appendChild(foldChk2); foldRow2.appendChild(document.createTextNode("접었다 펴는 상자로 보이기"));
  s7.appendChild(foldRow2);
  s.stash.forEach(function (it, i) {
    var card = el("div", { class: "f-card" });
    cardHead(card, it.title || "시나리오", s.stash, i, function () { rerenderTP(); });
    card.appendChild(fieldWrap("제목", textInput(it.title, "시나리오 제목", function (v) { it.title = v; scheduleUpdate(); })));
    card.appendChild(fieldWrap("꼬리표 (쉼표로 구분 : 시스템, 인원, 시간 등)", textInput((it.tags || []).join(", "), "CoC 7판, PL 2~4", function (v) {
      it.tags = v.split(",").map(function (x) { return x.trim(); }).filter(Boolean); scheduleUpdate();
    })));
    card.appendChild(fieldWrap("상태", textInput(it.status, "KP 가능", function (v) { it.status = v; scheduleUpdate(); })));
    var two = el("div", { class: "f-row2" });
    two.appendChild(fieldWrap("플레이 인원", textInput(it.players, "PL 2~4", function (v) { it.players = v; scheduleUpdate(); })));
    two.appendChild(fieldWrap("플레이 시간", textInput(it.time, "4~6시간", function (v) { it.time = v; scheduleUpdate(); })));
    card.appendChild(two);
    card.appendChild(fieldWrap("개요", textArea(it.summary, "어떤 이야기인지", function (v) { it.summary = v; scheduleUpdate(); })));
    card.appendChild(fieldWrap("주의사항", textArea(it.caution, "소재, 로스트 여부 등", function (v) { it.caution = v; scheduleUpdate(); })));
    card.appendChild(fieldWrap("메모", textArea(it.memo, "준비물, 같이 가고 싶은 사람 등", function (v) { it.memo = v; scheduleUpdate(); })));
    s7.appendChild(card);
  });
  s7.appendChild(addBtn("시나리오 추가", function () { s.stash.push({ title: "", tags: [], status: "" }); rerenderTP(); }));

  // 공지 / 규칙
  var s8 = sec("공지 · 규칙", "분류별로 규칙 줄을 묶습니다. (예: 공통 / COC / DND)");
  s.rules.forEach(function (r, i) {
    var card = el("div", { class: "f-card" });
    cardHead(card, r.tag || "분류", s.rules, i, function () { rerenderTP(); });
    card.appendChild(fieldWrap("분류 이름", textInput(r.tag, "공통", function (v) { r.tag = v; scheduleUpdate(); })));
    card.appendChild(fieldWrap("규칙 (한 줄에 하나씩)", textArea((r.lines || []).join("\n"), "한 줄에 규칙 하나씩", function (v) {
      r.lines = v.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); scheduleUpdate();
    })));
    s8.appendChild(card);
  });
  s8.appendChild(addBtn("분류 추가", function () { s.rules.push({ tag: "", lines: [] }); rerenderTP(); }));

  // 메모 / 수정일
  var s9 = sec("자유 메모 · 수정일");
  s9.appendChild(fieldWrap("하고 싶은 말", textArea(s.note, "", function (v) { s.note = v; scheduleUpdate(); })));
  s9.appendChild(fieldWrap("최종 수정일", textInput(s.updated, "2026.01.01", function (v) { s.updated = v; scheduleUpdate(); })));
}

/* ======================================================================
   폼 렌더링 — PF
   ====================================================================== */

function renderPFForm(root) {
  var s = STATE.pf;
  var n = 0;
  function sec(title, desc) {
    n++;
    var wrap = el("div", { class: "f-section" });
    var head = el("div", { class: "f-section-head" });
    head.appendChild(el("div", { class: "f-title" }, el("span", { class: "f-no", text: String(n).padStart(2, "0") }), title));
    wrap.appendChild(head);
    if (desc) wrap.appendChild(el("div", { class: "f-desc", text: desc }));
    root.appendChild(wrap);
    return wrap;
  }

  var s1 = sec("머리말");
  s1.appendChild(fieldWrap("이름", textInput(s.name, "이름", function (v) { s.name = v; scheduleUpdate(); })));
  var s1b = el("div", { class: "f-card" });
  s1b.appendChild(el("div", { class: "f-card-title", text: "꼬리표 (나이 · 성별 등)" }));
  s1b.appendChild(chipListEditor(s.meta, "9n", function (structural) { structural && rerenderPF(); scheduleUpdate(); }));
  s1b.appendChild(addBtn("꼬리표 추가", function () { s.meta.push(""); rerenderPF(); }));
  s1.appendChild(s1b);

  var s2 = sec("한 줄 소개");
  s2.appendChild(fieldWrap("소개 문장", textInput(s.lead, "한 줄 소개", function (v) { s.lead = v; scheduleUpdate(); })));
  s2.appendChild(fieldWrap("인용구 (선택)", textInput(s.quote, "\"...\"의 담당", function (v) { s.quote = v; scheduleUpdate(); })));
  s2.appendChild(fieldWrap("인용구 중 강조할 낱말 (선택)", textInput(s.quoteEm, "인용구 안의 일부 글자와 똑같이", function (v) { s.quoteEm = v; scheduleUpdate(); })));

  var s3 = sec("관심사 태그");
  var s3card = el("div", { class: "f-card" });
  s3card.appendChild(chipListEditor(s.tags, "TRPG", function (structural) { structural && rerenderPF(); scheduleUpdate(); }));
  s3card.appendChild(addBtn("태그 추가", function () { s.tags.push(""); rerenderPF(); }));
  s3.appendChild(s3card);

  var s4 = sec("항목 (Hobby · Anime · Movie …)", "칩에 class=\"pick\"를 주고 싶으면 각 칩 옆 ★ 버튼을 누르세요.");
  s.rows.forEach(function (row, ri) {
    var card = el("div", { class: "f-card" });
    cardHead(card, row.label || "항목", s.rows, ri, function () { rerenderPF(); });
    card.appendChild(fieldWrap("항목 이름", textInput(row.label, "Hobby", function (v) { row.label = v; scheduleUpdate(); })));
    var chipWrap = el("div", { class: "chip-list" });
    (row.chips || []).forEach(function (c, ci) {
      var input = el("input", { type: "text", value: c.t });
      input.style.width = Math.max(3, (c.t || "").length) + 1 + "ch";
      input.addEventListener("input", function () { c.t = input.value; scheduleUpdate(); });
      var star = iconBtn(c.pick ? "★" : "☆", "강조 칩으로", function () { c.pick = !c.pick; rerenderPF(); });
      var del = iconBtn("✕", "삭제", function () { row.chips.splice(ci, 1); rerenderPF(); });
      chipWrap.appendChild(el("span", { class: "chip-edit" }, input, star, del));
    });
    card.appendChild(chipWrap);
    card.appendChild(addBtn("칩 추가", function () { row.chips = row.chips || []; row.chips.push({ t: "", pick: false }); rerenderPF(); }));
    s4.appendChild(card);
  });
  s4.appendChild(addBtn("항목 추가", function () { s.rows.push({ label: "", chips: [] }); rerenderPF(); }));
}

/* ======================================================================
   폼 렌더링 — CG
   ====================================================================== */

function renderCGForm(root) {
  var s = STATE.cg;
  var n = 0;
  function sec(title, desc) {
    n++;
    var wrap = el("div", { class: "f-section" });
    var head = el("div", { class: "f-section-head" });
    head.appendChild(el("div", { class: "f-title" }, el("span", { class: "f-no", text: String(n).padStart(2, "0") }), title));
    wrap.appendChild(head);
    if (desc) wrap.appendChild(el("div", { class: "f-desc", text: desc }));
    root.appendChild(wrap);
    return wrap;
  }

  var s1 = sec("제목", "비워 두면 제목 없이 갤러리만 나옵니다.");
  s1.appendChild(fieldWrap(null, textInput(s.title, "플레이 캐릭터 갤러리", function (v) { s.title = v; scheduleUpdate(); })));

  var s2 = sec("캐릭터", "이미지 링크(URL)를 넣으면 가로 3칸 그리드로 배치됩니다. 순서는 위/아래 버튼으로 바꿀 수 있습니다.");
  s.items.forEach(function (it, i) {
    var card = el("div", { class: "f-card" });
    cardHead(card, it.name || "캐릭터", s.items, i, function () { rerenderCG(); });
    var thumb = el("img", { class: "img-thumb", src: it.img || FALLBACK_IMG, alt: "" });
    thumb.onerror = function () { thumb.onerror = null; thumb.src = FALLBACK_IMG; };
    card.appendChild(thumb);
    var imgInput = textInput(it.img, "이미지 링크 (https://...)", function (v) {
      it.img = v; thumb.src = v || FALLBACK_IMG; scheduleUpdate();
    }, "url");
    card.appendChild(fieldWrap("이미지 링크", imgInput));
    card.appendChild(fieldWrap("캐릭터 이름", textInput(it.name, "캐릭터 이름", function (v) { it.name = v; scheduleUpdate(); })));
    card.appendChild(fieldWrap("꼬리표 (선택 : 시스템, 시나리오 등)", textInput(it.tag, "시스템 / 시나리오", function (v) { it.tag = v; scheduleUpdate(); })));
    s2.appendChild(card);
  });
  s2.appendChild(addBtn("캐릭터 추가", function () { s.items.push({ img: "", name: "", tag: "" }); rerenderCG(); }));
}

/* ======================================================================
   전체 렌더 / 갱신 흐름
   ====================================================================== */

var formPane = null, previewFrame = null, codeBox = null;
var previewOpen = false; /* 미리보기에서만 접힌 상자를 펼쳐 보기 */

function currentBuilder() {
  var ac = deriveAccent(STATE.accent);
  if (STATE.tab === "tn") return { html: buildTNHtml(STATE.tp, ac) };
  if (STATE.tab === "pf") return { html: buildPFHtml(STATE.pf, ac) };
  if (STATE.tab === "cg") return { html: buildCGHtml(STATE.cg, ac) };
  if (STATE.tab === "gl") return { html: buildGLHtml(STATE.gl, ac) };
  return { html: buildTPHtml(STATE.tp, ac) };
}

var updateTimer = null;
function scheduleUpdate() {
  saveState();
  clearTimeout(updateTimer);
  updateTimer = setTimeout(updateOutput, 120);
}

function finalHtml() {
  var out = currentBuilder();
  return out.html + (STATE.custom && STATE.custom.trim() ? "\n" + STATE.custom + "\n" : "");
}
function updateOutput() {
  var html = finalHtml();
  codeBox.value = html;
  previewFrame.srcdoc = wrapPreviewDoc(previewOpen ? html.replace(/<details /g, "<details open ") : html);
}

function rerenderTP() { scheduleUpdate(); renderForm(); }
function rerenderPF() { scheduleUpdate(); renderForm(); }
function rerenderCG() { scheduleUpdate(); renderForm(); }

function renderCustomForm(root) {
  var wrap = el("div", { class: "f-section" });
  wrap.appendChild(el("div", { class: "f-section-head" }, el("div", { class: "f-title" }, el("span", { class: "f-no", text: "+" }), "내 코드 넣기")));
  wrap.appendChild(el("div", { class: "f-desc", text: "직접 만든 HTML·CSS를 붙여 넣으면 만들어진 코드의 맨 아래에 함께 들어가요. 모든 탭에 공통으로 적용돼요." }));
  wrap.appendChild(textArea(STATE.custom, "<style>\n  .my-class { color: red; }\n</style>", function (v) { STATE.custom = v; scheduleUpdate(); }));
  root.appendChild(wrap);
}
function renderForm() {
  formPane.innerHTML = "";
  if (STATE.tab === "tp" || STATE.tab === "tn") renderTPForm(formPane);
  else if (STATE.tab === "pf") renderPFForm(formPane);
  else if (STATE.tab === "gl") renderGLForm(formPane);
  else renderCGForm(formPane);
  renderCustomForm(formPane);
  updateOutput();
}

function renderTabs() {
  document.querySelectorAll(".rail-tab").forEach(function (btn) {
    btn.classList.toggle("is-active", btn.dataset.tab === STATE.tab);
  });
}

function showToast(msg) {
  var t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("is-show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(function () { t.classList.remove("is-show"); }, 1600);
}

/* ------------------------------------------------------------ 초기화 */

function init() {
  formPane = document.getElementById("form-pane");
  previewFrame = document.getElementById("preview-frame");
  codeBox = document.getElementById("code-box");

  document.getElementById("accent-input").value = STATE.accent;
  document.getElementById("accent-hex").value = STATE.accent;

  document.querySelectorAll(".rail-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      STATE.tab = btn.dataset.tab;
      renderTabs();
      renderForm();
      saveState();
    });
  });

  document.getElementById("accent-input").addEventListener("input", function (e) {
    STATE.accent = e.target.value;
    document.getElementById("accent-hex").value = e.target.value;
    scheduleUpdate();
  });
  document.getElementById("accent-hex").addEventListener("change", function (e) {
    var v = e.target.value.trim();
    if (!/^#?[0-9a-fA-F]{6}$/.test(v)) { showToast("#rrggbb 형식으로 입력해 주세요"); return; }
    if (v[0] !== "#") v = "#" + v;
    STATE.accent = v;
    document.getElementById("accent-input").value = v;
    scheduleUpdate();
  });

  function resetAll() {
    if (!confirm("이 화면의 모든 내용(내 코드 포함)을 예시 상태로 되돌릴까요?\n되돌리기 전에 JSON 내보내기로 백업해 두면 안전해요.")) return;
    var d = defaultState();
    STATE.tp = d.tp; STATE.pf = d.pf; STATE.cg = d.cg; STATE.gl = d.gl; STATE.accent = d.accent; STATE.custom = d.custom;
    document.getElementById("accent-input").value = STATE.accent;
    document.getElementById("accent-hex").value = STATE.accent;
    renderForm(); saveState(); showToast("초기화했습니다");
  }
  document.getElementById("btn-reset").addEventListener("click", resetAll);
  document.getElementById("btn-reset-top").addEventListener("click", resetAll);

  document.getElementById("btn-export").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(STATE, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "tistory-widget-studio.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  document.getElementById("btn-import").addEventListener("click", function () {
    document.getElementById("file-import").click();
  });
  document.getElementById("file-import").addEventListener("change", function (e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        var d = defaultState();
        STATE.tab = parsed.tab || d.tab;
        STATE.accent = parsed.accent || d.accent;
        STATE.tp = Object.assign(defaultTPState(), parsed.tp || {});
        STATE.pf = Object.assign(defaultPFState(), parsed.pf || {});
        STATE.cg = Object.assign(defaultCGState(), parsed.cg || {});
        STATE.gl = Object.assign(defaultGLState(), parsed.gl || {});
        STATE.custom = typeof parsed.custom === "string" ? parsed.custom : "";
        document.getElementById("accent-input").value = STATE.accent;
        document.getElementById("accent-hex").value = STATE.accent;
        renderTabs(); renderForm(); saveState();
        showToast("불러왔습니다");
      } catch (err) {
        showToast("JSON 파일을 읽지 못했습니다");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("btn-copy").addEventListener("click", function () {
    codeBox.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(codeBox.value).then(function () { showToast("코드를 복사했습니다"); });
    } else {
      showToast(ok ? "코드를 복사했습니다" : "복사에 실패했습니다. 직접 선택해서 복사해 주세요");
    }
  });

  document.getElementById("btn-open-preview").addEventListener("click", function () {
    var blob = new Blob([wrapPreviewDoc(finalHtml())], { type: "text/html" });
    var url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  });

  renderTabs();
  renderForm();
}

/* ======================================================================
   GL : 목표 달성치 (탭 04) — 연도 탭 + 목표마다 체크칸 N개
   ====================================================================== */

var GL_MAX = 8;        /* 월당 목표 최대 개수 */
var GL_MAX_CELLS = 20; /* 목표당 체크칸 최대 개수 */
var GL_MAX_YEARS = 10; /* 연도 탭 최대 개수 */

var GL_CSS = [
  ".gl-wrap{max-width:760px;margin:0 auto;padding:24px;background:#fff;border:1px solid #e6e6e6;border-radius:12px;",
  "color:#222;font-family:-apple-system,BlinkMacSystemFont,'Malgun Gothic','Apple SD Gothic Neo',sans-serif;line-height:1.5;text-align:left;}",
  ".gl-wrap div{margin:0;padding:0;}",
  ".gl-radio{position:absolute;opacity:0;pointer-events:none;width:0;height:0;}",
  ".gl-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px;}",
  ".gl-tabs label{padding:6px 14px;border:1.5px solid var(--gl-accent);border-radius:999px;font-size:13px;font-weight:700;color:var(--gl-accent);cursor:pointer;}",
  ".gl-panel{display:none;}",
  ".gl-wrap .gl-head{padding-bottom:14px;border-bottom:2px solid var(--gl-accent);}",
  ".gl-wrap .gl-title{font-size:24px;font-weight:800;line-height:1.3;}",
  ".gl-wrap .gl-sub{margin-top:4px;font-size:13px;color:#777;}",
  ".gl-wrap .gl-total{display:flex;align-items:center;gap:10px;margin-top:12px;font-size:12px;color:#666;}",
  ".gl-wrap .gl-bar{flex:1;height:6px;background:#eee;border-radius:3px;overflow:hidden;}",
  ".gl-wrap .gl-bar span{display:block;height:100%;background:var(--gl-accent);}",
  ".gl-wrap .gl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:18px 20px;margin-top:18px;}",
  ".gl-wrap .gl-card{padding-top:12px;border-top:1px solid #eee;}",
  ".gl-wrap .gl-mo{display:flex;align-items:baseline;gap:6px;margin-bottom:10px;}",
  ".gl-wrap .gl-mo-num{font-size:20px;font-weight:800;color:var(--gl-accent);}",
  ".gl-wrap .gl-mo-unit{font-size:12px;color:#777;}",
  ".gl-wrap .gl-mo-count{margin-left:auto;font-size:12px;color:#999;}",
  ".gl-wrap .gl-item{margin-bottom:12px;}",
  ".gl-wrap .gl-text{font-size:14px;margin-bottom:6px;word-break:keep-all;}",
  ".gl-wrap .gl-item.is-done .gl-text{color:#aaa;text-decoration:line-through;}",
  ".gl-wrap .gl-cells{display:flex;flex-wrap:wrap;gap:4px;}",
  ".gl-wrap .gl-cell{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border:1.5px solid var(--gl-accent);border-radius:4px;font-size:11px;font-weight:700;line-height:1;color:#fff;}",
  ".gl-wrap .gl-cell.on{background:var(--gl-accent);}",
  ".gl-wrap .gl-none{font-size:13px;color:#bbb;}",
  "@media (max-width:520px){.gl-wrap{padding:18px;}.gl-wrap .gl-title{font-size:20px;}}"
].join('');

function glEmptyMonths() {
  var m = [];
  for (var i = 0; i < 12; i++) m.push([]);
  return m;
}

function glNewYear(y) {
  return { year: y, title: "나의 " + y + " 목표", sub: "한 칸씩 채워 가는 달성 기록", months: glEmptyMonths() };
}

function defaultGLState() {
  return { active: 2026, years: [glNewYear(2026)] };
}

/* 예전 형식(연도 1개: 최상위 year/title/months)도 연도 목록으로 바꿔 읽음 */
function glNormalize(s) {
  if (!Array.isArray(s.years)) {
    var y = parseInt(s.year, 10) || 2026;
    s.years = [{
      year: y,
      title: s.title || "나의 한 해 목표",
      sub: s.sub || "",
      months: Array.isArray(s.months) ? s.months : glEmptyMonths()
    }];
    delete s.year; delete s.title; delete s.sub; delete s.months;
    s.active = y;
  }
  if (!s.years.length) s.years.push(glNewYear(2026));
  s.years.forEach(function (yr) {
    if (!Array.isArray(yr.months)) yr.months = glEmptyMonths();
    while (yr.months.length < 12) yr.months.push([]);
  });
  s.years.sort(function (a, b) { return a.year - b.year; });
  if (!s.years.some(function (yr) { return yr.year === s.active; })) s.active = s.years[0].year;
  return s;
}

function glActiveIndex(s) {
  for (var i = 0; i < s.years.length; i++) if (s.years[i].year === s.active) return i;
  return 0;
}

/* 칸 수 / 체크한 칸 수 (예전 저장 데이터 d:true/false 도 자동으로 맞춰 읽음) */
function glCells(g) {
  var n = Math.max(1, Math.min(GL_MAX_CELLS, parseInt(g.n, 10) || 1));
  var c = g.c != null ? g.c : (g.d ? n : 0);
  return { n: n, c: Math.max(0, Math.min(n, c)) };
}

function glValid(goals) {
  return goals.filter(function (g) { return (g.t || "").trim(); });
}

function glTotals(yr) {
  var all = 0, done = 0;
  yr.months.forEach(function (goals) {
    glValid(goals).forEach(function (g) {
      var k = glCells(g); all += k.n; done += k.c;
    });
  });
  return { all: all, done: done, pct: all ? Math.round(done / all * 100) : 0 };
}

function glYearPanelHtml(yr, i) {
  var t = glTotals(yr);
  var sub = escText((yr.sub || "").trim());
  var cards = yr.months.map(function (goals, mi) {
    var items = glValid(goals);
    var mAll = 0, mDone = 0;
    var body = items.map(function (g) {
      var k = glCells(g);
      mAll += k.n; mDone += k.c;
      var cells = '';
      for (var c = 0; c < k.n; c++) {
        cells += '<span class="gl-cell' + (c < k.c ? ' on' : '') + '">' + (c < k.c ? '✓' : '') + '</span>';
      }
      return '<div class="gl-item' + (k.c >= k.n ? ' is-done' : '') + '">' +
        '<div class="gl-text">' + escText(g.t.trim()) + '</div>' +
        '<div class="gl-cells">' + cells + '</div></div>';
    }).join('');
    return '<div class="gl-card">' +
      '<div class="gl-mo"><span class="gl-mo-num">' + (mi + 1) + '</span><span class="gl-mo-unit">월</span>' +
      (items.length ? '<span class="gl-mo-count">' + mDone + ' / ' + mAll + '</span>' : '') + '</div>' +
      (body || '<div class="gl-none">—</div>') + '</div>';
  }).join('');
  return '<div class="gl-panel gl-p' + i + '">' +
    '<div class="gl-head">' +
    '<div class="gl-title">' + escText((yr.title || "").trim() || "나의 " + yr.year + " 목표") + '</div>' +
    (sub ? '<div class="gl-sub">' + sub + '</div>' : '') +
    '<div class="gl-total"><div class="gl-bar"><span style="width:' + t.pct + '%"></span></div>' +
    '<span>' + t.done + ' / ' + t.all + ' 칸 · ' + t.pct + '%</span></div></div>' +
    '<div class="gl-grid">' + cards + '</div></div>';
}

function buildGLHtml(s, ac) {
  glNormalize(s);
  var act = glActiveIndex(s);
  var css = GL_CSS + s.years.map(function (_, i) {
    return "#gl-y" + i + ":checked ~ .gl-tabs label[for=gl-y" + i + "]{background:var(--gl-accent);color:#fff;}" +
      "#gl-y" + i + ":checked ~ .gl-panels .gl-p" + i + "{display:block;}";
  }).join('');
  var radios = s.years.map(function (_, i) {
    return '<input type="radio" name="gl-y" id="gl-y' + i + '" class="gl-radio"' + (i === act ? ' checked' : '') + '>';
  }).join('');
  var labels = s.years.map(function (yr, i) {
    return '<label for="gl-y' + i + '">' + escText(yr.year) + '</label>';
  }).join('');
  var panels = s.years.map(function (yr, i) { return glYearPanelHtml(yr, i); }).join('');
  return '<style>' + css + '</style>\n' +
    '<div class="gl-wrap" style="--gl-accent:' + ac.main + '">' +
    radios + '<div class="gl-tabs">' + labels + '</div>' +
    '<div class="gl-panels">' + panels + '</div></div>\n';
}

function rerenderGL() { scheduleUpdate(); renderForm(); }

/* 칸 버튼: 누르면 그 칸까지 체크, 이미 체크된 마지막 칸을 누르면 한 칸 해제 */
function glCellsEditor(g) {
  var wrap = el("div", { class: "gl-cells" });
  var k = glCells(g);
  var make = function (idx) {
    return function () {
      var cur = glCells(g).c;
      g.c = (cur === idx + 1) ? idx : idx + 1;
      rerenderGL();
    };
  };
  for (var i = 0; i < k.n; i++) {
    wrap.appendChild(el("button", {
      type: "button",
      class: "gl-cell" + (i < k.c ? " on" : ""),
      title: (i + 1) + "번째 칸",
      text: i < k.c ? "✓" : "",
      onclick: make(i)
    }));
  }
  return wrap;
}

function renderGLForm(root) {
  var s = glNormalize(STATE.gl);
  var yr = s.years[glActiveIndex(s)];
  var n = 0;
  function sec(title, desc) {
    n++;
    var wrap = el("div", { class: "f-section" });
    var head = el("div", { class: "f-section-head" });
    head.appendChild(el("div", { class: "f-title" }, el("span", { class: "f-no", text: String(n).padStart(2, "0") }), title));
    wrap.appendChild(head);
    if (desc) wrap.appendChild(el("div", { class: "f-desc", text: desc }));
    root.appendChild(wrap);
    return wrap;
  }

  /* 01 년도 탭 */
  var s1 = sec("년도 탭", "년도마다 탭이 생겨요. 탭을 눌러 편집할 년도를 고르세요.");
  var bar = el("div", { class: "gl-yearbar" });
  s.years.forEach(function (y) {
    bar.appendChild(el("button", {
      type: "button",
      class: "gl-ytab" + (y === yr ? " on" : ""),
      text: String(y.year),
      onclick: function () { s.active = y.year; rerenderGL(); }
    }));
  });
  if (s.years.length < GL_MAX_YEARS) {
    bar.appendChild(el("button", {
      type: "button",
      class: "gl-ytab gl-ytab-add",
      text: "+ 년도 추가",
      onclick: function () {
        var next = s.years[s.years.length - 1].year + 1;
        s.years.push(glNewYear(next));
        s.active = next;
        rerenderGL();
      }
    }));
  }
  s1.appendChild(bar);

  var row = el("div", { class: "f-row2" });
  row.appendChild(fieldWrap("연도", textInput(yr.year, "2026", function (v) {
    var y = parseInt(v, 10);
    var dup = s.years.some(function (o) { return o !== yr && o.year === y; });
    if (y > 1900 && y < 3000 && !dup) { yr.year = y; s.active = y; scheduleUpdate(); }
  }, "number")));
  row.appendChild(fieldWrap("제목", textInput(yr.title, "나의 " + yr.year + " 목표", function (v) { yr.title = v; scheduleUpdate(); })));
  s1.appendChild(row);
  s1.appendChild(fieldWrap("부제", textInput(yr.sub, "한 칸씩 채워 가는 달성 기록", function (v) { yr.sub = v; scheduleUpdate(); })));
  if (s.years.length > 1) {
    s1.appendChild(el("button", {
      type: "button",
      class: "gl-del-year",
      text: yr.year + "년 탭 삭제",
      onclick: function () {
        s.years.splice(s.years.indexOf(yr), 1);
        s.active = s.years[0].year;
        rerenderGL();
      }
    }));
  }

  /* 02 월별 목표 */
  var s2 = sec("월별 목표",
    "목표마다 체크칸 수를 정하세요. 예) 책 5권 읽기 → 칸 5개, 칸을 누르면 그만큼 체크돼요. (월당 최대 " + GL_MAX + "개)");
  var grid = el("div", { class: "gl-months" });
  yr.months.forEach(function (goals, mi) {
    var items = glValid(goals);
    var mAll = 0, mDone = 0;
    items.forEach(function (g) { var k = glCells(g); mAll += k.n; mDone += k.c; });
    var card = el("div", { class: "gl-mcard" });
    card.appendChild(el("div", { class: "gl-mcard-head" },
      el("span", { text: (mi + 1) + "월" }),
      el("span", { text: items.length ? mDone + " / " + mAll + " 칸" : "" })));
    if (!goals.length) card.appendChild(el("p", { class: "gl-empty-note", text: "아직 목표가 없어요" }));
    goals.forEach(function (g, j) {
      var k = glCells(g);
      var r = el("div", { class: "gl-row" });
      r.appendChild(textInput(g.t, "목표 (예: 책 5권 읽기)", function (v) { g.t = v; scheduleUpdate(); }));
      var cnt = el("input", { type: "number", class: "gl-n", min: "1", max: String(GL_MAX_CELLS), value: String(k.n) });
      cnt.addEventListener("change", function () {
        var v = Math.max(1, Math.min(GL_MAX_CELLS, parseInt(cnt.value, 10) || 1));
        g.n = v;
        if (glCells(g).c > v) g.c = v;
        rerenderGL();
      });
      r.appendChild(cnt);
      r.appendChild(el("span", { class: "gl-unit", text: "칸" }));
      r.appendChild(iconBtn("✕", "삭제", function () { goals.splice(j, 1); rerenderGL(); }, true));
      card.appendChild(r);
      card.appendChild(glCellsEditor(g));
    });
    card.appendChild(addBtn("목표 추가", function () {
      if (goals.length < GL_MAX) { goals.push({ t: "", n: 1, c: 0 }); rerenderGL(); }
    }));
    grid.appendChild(card);
  });
  s2.appendChild(grid);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

/* 코드 생성 함수를 노드/테스트 환경에서도 불러 쓸 수 있도록 노출합니다 */
if (typeof window !== "undefined") {
  window.TWS = {
    buildTPHtml: buildTPHtml, buildTNHtml: buildTNHtml, buildPFHtml: buildPFHtml, buildCGHtml: buildCGHtml,
    deriveAccent: deriveAccent, defaultTPState: defaultTPState, defaultPFState: defaultPFState, defaultCGState: defaultCGState
  };
}
