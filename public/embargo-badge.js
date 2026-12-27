/*!
 * 엠바고 배지 v4 (슬림 안내 칩) — 2026-12-27 대표님 지시 수리
 * · 이 사본: BIZAITO 전용 — 이 사이트 첫 화면 빈자리에 맞춘 안전 좌표(candidates) 적용 (기능·문구·언어·D-day·격침 가드·9초 자동 숨김·× 세션 유지 동일)
 *   <script src="/embargo-badge.js" data-embargo="2027-01-01" defer></script>
 *
 * ■ 2026-12-27 대표님 실폰 캡처(#205643 · #205673 · #205691) 수리 —
 *   1. 말풍선 안의 중복 작은 고래(구형 표정 스프라이트)를 완전히 삭제 →
 *      화면에는 우하단 메인 물결 호흡(리플) 오브 1개만 보인다.
 *   2. 너무 크고 높던 3줄 말풍선을 한 줄짜리 슬림 칩([D-5] 미리 설치 안내 보기 →)으로 축소.
 *   3. 우하단 5탭 도크·메인 오브 바로 위의 안전 위치에만 둔다.
 *      제목·칩·입력창·본문 글자를 1px도 가리지 않도록 겹침 검사(guard)를 거쳐
 *      가린다 싶으면 자리를 옮기고, 갈 곳이 없으면 숨긴다(스크롤·크기 변경 때 다시 검사).
 *   4. 9초 뒤 스스로 사라지고(부드러운 페이드 아웃), [×] 를 누르면 이번 세션 동안 다시 안 뜬다.
 *
 * ■ 그대로 유지한 기능 —
 *   · 방문자 현지 시간 기준 4단 인사(아침·점심·저녁·밤) + 현지 새해 인사 (aria-label·툴팁)
 *   · D-day 자동 계산(2027-01-01T00:00:00+09:00, KST) · 14개 언어
 *   · 클릭: https://dolpini.com/?install=1 새 창(target=_blank rel=noopener) + 비식별 sendBeacon
 *   · 다크 모드 자동(data-theme·class·prefers-color-scheme) · 드래그 이동(세션 저장)
 *   · 제외: 회원·파트너 개인 페이지(전화번호 추천코드 경로·파트너몰 호스트·관리/계정 경로)
 *   · 2027-01-01 00:00 KST: 자동으로 data-embargo="live" 전환 후 치운다.
 */
(function () {
  "use strict";
  var w = window;
  var d = document;
  if (w.__embargoBadge && w.__embargoBadge.__ready) return;

  var VERSION = "20261227a";
  var LAUNCH_AT = Date.parse("2027-01-01T00:00:00+09:00");
  var TARGET_URL = "https://dolpini.com/?install=1";
  var BEACON_URL = "https://dolpini.com/api/badge-click";
  var NUMBER_HASH = "1ad2fd78";
  var POS_KEY = "emb_badge_pos_v1";
  var CLOSED_KEY = "emb_bubble_closed_v1";
  var AUTO_HIDE_MS = 9000;

  var script = d.currentScript || (function () { var s = d.getElementsByTagName("script"); return s[s.length - 1]; })();
  var data = (script && script.dataset) || {};

  var host = null, shadow = null, linkEl = null, closeEl = null;
  var lang = "en", copy = null, greetingKey = "morning", ddayText = "D-5";
  var phase = "embargo";
  var timers = [];
  var observer = null;
  var dragged = false, posTimer = 0, autoHideTimer = 0, fadeTimer = 0;
  var faded = false, hiddenByGuard = false, hiddenByFocus = false;
  var shownOnce = false, evaluating = false;

  var api = (w.__embargoBadge = {
    __ready: true,
    version: VERSION,
    phase: "embargo",
    el: null,
    goLive: goLive,
    destroy: destroy,
    targetURL: function () { return TARGET_URL; },
  });

  /* ── 문구 (14개 언어) ─────────────────────────────────────────── */
  var TEXT = {
    ko: { g: ["좋은 아침이에요! 오늘도 반가워요", "안녕하세요! 좋은 하루 보내고 계세요?", "좋은 저녁이에요! 오늘 하루 수고 많으셨어요", "늦은 밤이에요. 편안한 밤 되세요"], ny: "새해 복 많이 받으세요! 2027년에도 함께해요", m: "세상에 없는 안내봇이 2027년 1월 1일 00시에 출시합니다", c: "미리 설치 안내 보기 →", x: "닫기", a: "출시 안내 · 미리 설치 안내 보기" },
    en: { g: ["Good morning! So happy to see you", "Hello! Hope your day is going well", "Good evening! You did great today", "Up late? I'm right here with you"], ny: "Happy New Year! Wishing you a wonderful 2027", m: "A guide bot unlike anything before launches Jan 1, 2027 at 00:00", c: "Preview the install guide →", x: "Close", a: "Launch notice · preview the install guide" },
    ja: { g: ["おはようございます！今日も会えてうれしいです", "こんにちは！いい一日をお過ごしですか？", "こんばんは！今日も一日お疲れさまでした", "夜更かしですか？そばにいますね"], ny: "あけましておめでとうございます！2027年もよろしくお願いします", m: "世界にない案内ボットが2027年1月1日0時に登場します", c: "インストール案内を見る →", x: "閉じる", a: "公開のお知らせ · インストール案内を見る" },
    zh: { g: ["早上好！今天也很高兴见到你", "你好！今天过得还顺利吗？", "晚上好！今天辛苦了", "夜深了，我陪着你，好梦"], ny: "新年快乐！祝你2027年一切顺利", m: "前所未有的导览机器人将于2027年1月1日0点上线", c: "查看安装指南 →", x: "关闭", a: "上线通知 · 查看安装指南" },
    de: { g: ["Guten Morgen! Schön, dich zu sehen", "Hallo! Ich hoffe, dein Tag läuft gut", "Guten Abend! Du hast heute toll durchgehalten", "Noch wach? Ich bin bei dir. Süße Träume"], ny: "Frohes neues Jahr! Ein wunderbares 2027 für dich", m: "Ein Guide-Bot wie kein anderer startet am 1. Januar 2027 um 00:00 Uhr", c: "Installationshilfe ansehen →", x: "Schließen", a: "Start-Ankündigung · Installationshilfe ansehen" },
    es: { g: ["¡Buenos días! Qué alegría verte", "¡Hola! ¿Cómo va tu día?", "¡Buenas noches! Hoy lo hiciste genial", "¿Trasnochando? Aquí estoy contigo"], ny: "¡Feliz Año Nuevo! Que 2027 te traiga lo mejor", m: "Un bot de guía como ningún otro llega el 1 de enero de 2027 a las 00:00", c: "Ver guía de instalación →", x: "Cerrar", a: "Aviso de lanzamiento · ver guía de instalación" },
    fr: { g: ["Bonjour ! Ravie de te voir", "Coucou ! Bonne journée ?", "Bonsoir ! Belle journée accomplie", "Encore éveillé ? Je reste avec toi"], ny: "Bonne année ! Une merveilleuse année 2027 à toi", m: "Un bot guide unique au monde arrive le 1er janvier 2027 à 00:00", c: "Voir l'aide à l'installation →", x: "Fermer", a: "Annonce de lancement · voir l'aide à l'installation" },
    pt: { g: ["Bom dia! Que bom te ver", "Olá! Seu dia está indo bem?", "Boa noite! Você foi incrível hoje", "Ainda acordado? Estou aqui com você"], ny: "Feliz Ano Novo! Um ótimo 2027 para você", m: "Um bot de guia como nenhum outro chega em 1º de janeiro de 2027 às 00:00", c: "Ver guia de instalação →", x: "Fechar", a: "Aviso de lançamento · ver guia de instalação" },
    id: { g: ["Selamat pagi! Senang sekali bertemu", "Halo! Semoga harimu menyenangkan", "Selamat malam! Kamu hebat hari ini", "Masih begadang? Aku temani ya"], ny: "Selamat Tahun Baru! Semoga 2027 menyenangkan", m: "Bot pemandu yang tak ada duanya hadir 1 Januari 2027 pukul 00.00", c: "Lihat panduan pemasangan →", x: "Tutup", a: "Pengumuman rilis · lihat panduan pemasangan" },
    vi: { g: ["Chào buổi sáng! Rất vui được gặp bạn", "Xin chào! Hôm nay của bạn ổn chứ?", "Chào buổi tối! Hôm nay bạn đã làm rất tốt", "Còn thức à? Mình ở bên bạn nhé"], ny: "Chúc mừng năm mới! Mong 2027 thật đẹp với bạn", m: "Trợ lý hướng dẫn chưa từng có sẽ ra mắt lúc 00:00 ngày 1 tháng 1 năm 2027", c: "Xem hướng dẫn cài đặt →", x: "Đóng", a: "Thông báo ra mắt · xem hướng dẫn cài đặt" },
    th: { g: ["สวัสดีตอนเช้า! ดีใจที่ได้เจอคุณ", "สวัสดี! วันนี้เป็นยังไงบ้าง", "สวัสดีตอนเย็น! วันนี้คุณเก่งมาก", "ยังไม่นอนเหรอ? ฉันอยู่เป็นเพื่อนนะ"], ny: "สวัสดีปีใหม่! ขอให้ปี 2027 เป็นปีที่ดี", m: "บอทผู้ช่วยที่ไม่เหมือนใครจะเปิดตัววันที่ 1 มกราคม 2027 เวลา 00:00 น.", c: "ดูวิธีติดตั้งล่วงหน้า →", x: "ปิด", a: "ประกาศเปิดตัว · ดูวิธีติดตั้งล่วงหน้า" },
    hi: { g: ["सुप्रभात! आपको देखकर बहुत अच्छा लगा", "नमस्ते! आपका दिन कैसा चल रहा है?", "शुभ संध्या! आज आपने बहुत अच्छा किया", "देर रात तक जाग रहे हैं? मैं आपके साथ हूँ"], ny: "नववर्ष की शुभकामनाएँ! 2027 आपके लिए शुभ हो", m: "अद्भुत गाइड बॉट 1 जनवरी 2027 को 00:00 बजे लॉन्च होगा", c: "इंस्टॉल गाइड देखें →", x: "बंद करें", a: "लॉन्च सूचना · इंस्टॉल गाइड देखें" },
    ru: { g: ["Доброе утро! Рад тебя видеть", "Привет! Как проходит день?", "Добрый вечер! Ты сегодня молодец", "Ещё не спишь? Я рядом"], ny: "С Новым годом! Пусть 2027-й будет чудесным", m: "Гид-бот, какого ещё не было, выходит 1 января 2027 года в 00:00", c: "Посмотреть инструкцию →", x: "Закрыть", a: "Объявление о запуске · посмотреть инструкцию" },
    ar: { g: ["صباح الخير! سعيد برؤيتك", "مرحباً! أتمنى أن يكون يومك جميلاً", "مساء الخير! أحسنت اليوم", "ما زلت مستيقظاً؟ أنا معك"], ny: "سنة جديدة سعيدة! أتمنى لك عام 2027 رائعاً", m: "بوت إرشاد لا مثيل له يطلق في 1 يناير 2027 الساعة 00:00", c: "عرض دليل التثبيت ←", x: "إغلاق", a: "إعلان الإطلاق · عرض دليل التثبيت" },
    it: { g: ["Buongiorno! Che piacere vederti", "Ciao! Come va la giornata?", "Buonasera! Oggi te la sei cavata", "Ancora sveglio? Sono qui con te"], ny: "Buon anno! Un meraviglioso 2027 per te", m: "Un bot guida senza precedenti arriva il 1° gennaio 2027 alle 00:00", c: "Vedi guida all'installazione →", x: "Chiudi", a: "Annuncio di lancio · vedi guida all'installazione" },
    tr: { g: ["Günaydın! Seni görmek çok güzel", "Merhaba! Günün nasıl gidiyor?", "İyi akşamlar! Bugün harika iş çıkardın", "Hâlâ ayakta mısın? Yanındayım"], ny: "Mutlu yıllar! 2027 sana güzellikler getirsin", m: "Eşi benzeri olmayan bir rehber bot 1 Ocak 2027 saat 00:00'da geliyor", c: "Kurulum rehberini gör →", x: "Kapat", a: "Lansman duyurusu · kurulum rehberini gör" },
  };
  var RTL = { ar: 1, he: 1, fa: 1, ur: 1 };
  var PERIODS = ["morning", "midday", "evening", "night"];

  /* ── 작은 도우미 ─────────────────────────────────────────────── */
  function safe(fn, fallback) { try { return fn(); } catch (e) { return fallback; } }
  function searchOf() { return safe(function () { return String(location.search || ""); }, ""); }
  function pathOf() { return safe(function () { return String(location.pathname || "/"); }, "/"); }
  function hostOf() { return safe(function () { return String(location.hostname || "").toLowerCase(); }, ""); }

  function fnv(value) {
    var t = 2166136261;
    for (var i = 0; i < value.length; i++) { t ^= value.charCodeAt(i); t = Math.imul(t, 16777619) >>> 0; }
    return ("0000000" + t.toString(16)).slice(-8);
  }

  function excluded() {
    if (data.off === "1" || /[?&]embargo_badge=0(&|$)/.test(searchOf())) return true;
    var h = hostOf();
    if (/(^|\.)neora\.(bizaito\.com|ceoportal\.net|bizaito\.kr)$/.test(h) || /^nr[0-9]+\.bizaito\.com$/.test(h) || /(^|\.)ceoportal\.net$/.test(h)) return true;
    var p = pathOf();
    var m = p.match(/^\/(0?1[0-9]{8,9})(?:\/|$)/);
    if (m) {
      var num = m[1].replace(/[^0-9]/g, "").replace(/^0/, "");
      if (fnv(num) !== NUMBER_HASH) return true;
    }
    return /^\/(admin|admin-preview|owner|partner|partners|center|center-preview|agency|mypage|my|account|login|signin|signup|register|apply|auth|seller|sponsor|sponsor-admin|command|command-center)(\/|$)/i.test(p);
  }

  function sendClick() {
    try {
      var raw = JSON.stringify({ v: 2, h: hostOf(), p: pathOf().replace(/0?1[0-9]{8,9}/g, "{id}").slice(0, 160), l: lang, g: greetingKey, t: Math.floor(Date.now() / 1e3), d: (w.innerWidth || 999) < 768 ? "m" : "pc" });
      var body = typeof Blob !== "undefined" ? new Blob([raw], { type: "text/plain;charset=UTF-8" }) : raw;
      if (navigator.sendBeacon && navigator.sendBeacon(BEACON_URL, body)) return;
    } catch (e) { /* 계측 실패는 조용히 넘긴다 */ }
  }

  function detectLang() {
    var raw = safe(function () { return String((d.documentElement && d.documentElement.lang) || ""); }, "");
    if (!raw) raw = safe(function () { return String(navigator.language || "en"); }, "en");
    lang = String(raw.toLowerCase().split(/[-_]/)[0] || "en");
    copy = TEXT[lang] || TEXT.en;
  }

  function isNewYear() {
    return safe(function () { return Date.now() >= new Date(2027, 0, 1, 0, 0, 0).getTime(); }, false);
  }
  function ddayCount() { return Math.ceil((LAUNCH_AT - Date.now()) / 864e5); }
  function periodOfHour(h) { return h >= 5 && h < 11 ? 0 : h >= 11 && h < 17 ? 1 : h >= 17 && h < 22 ? 2 : 3; }

  /* ── 스타일 ───────────────────────────────────────────────────── */
  var CSS_TEXT = [
    ":host{all:initial}",
    ".wrap{position:relative;display:inline-flex;align-items:center;font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR','Segoe UI',Roboto,sans-serif;line-height:1.35;direction:ltr}",
    ".wrap[dir='rtl']{direction:rtl}",
    "a.pill{display:inline-flex;align-items:center;gap:6px;margin:0;padding:6px 11px 6px 8px;border-radius:999px;background:#FFFFFF;color:#0B1B3F;border:1px solid rgba(11,27,63,.10);box-shadow:0 6px 16px rgba(10,30,70,.22),0 1px 3px rgba(10,30,70,.14);text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;box-sizing:border-box;white-space:nowrap;max-width:calc(100vw - 24px);transition:transform .15s ease,box-shadow .15s ease}",
    "a.pill:hover{box-shadow:0 10px 22px rgba(10,30,70,.28),0 2px 5px rgba(10,30,70,.18)}",
    "a.pill:active{transform:scale(.98)}",
    "a.pill:focus-visible{outline:3px solid #2563EB;outline-offset:3px}",
    ".dday{flex:0 0 auto;font-size:11px;font-weight:800;line-height:1.45;color:#1D4ED8;background:#EAF3FF;border:1px solid rgba(37,99,235,.18);padding:1px 7px;border-radius:999px;font-variant-numeric:tabular-nums}",
    ".txt{font-size:12.5px;font-weight:800;letter-spacing:-.01em;color:#0B1B3F;word-break:keep-all}",
    "button.x{position:absolute;top:-9px;right:-6px;width:22px;height:22px;padding:0;margin:0;border-radius:50%;border:1px solid rgba(11,27,63,.14);background:#FFFFFF;color:#4B5B7A;font-family:inherit;font-size:13px;font-weight:700;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(10,30,70,.22);-webkit-tap-highlight-color:transparent;box-sizing:border-box}",
    "button.x:hover{background:#F3F6FB;color:#0B1B3F}",
    "button.x:focus-visible{outline:2px solid #2563EB;outline-offset:2px}",
    ".wrap[dir='rtl'] button.x{right:auto;left:-6px}",
    ":host([data-dark='1']) a.pill{background:#16223C;color:#F4F8FF;border-color:rgba(255,255,255,.14);box-shadow:0 8px 22px rgba(0,0,0,.5)}",
    ":host([data-dark='1']) .txt{color:#F4F8FF}",
    ":host([data-dark='1']) .dday{color:#9CC4FF;background:rgba(59,130,246,.18);border-color:rgba(147,197,253,.3)}",
    ":host([data-dark='1']) button.x{background:#1C2B49;color:#C9D8F5;border-color:rgba(255,255,255,.16)}",
    "@media(prefers-reduced-motion:reduce){a.pill{transition:none}}",
    "@media print{.wrap{display:none}}",
  ].join("");

  function syncDark() {
    if (!host) return;
    try {
      var root = d.documentElement;
      var theme = String(root.getAttribute("data-theme") || "").toLowerCase();
      var dark = theme === "dark" || root.classList.contains("dark") || root.style.colorScheme === "dark";
      if (!theme && !root.classList.contains("dark") && w.matchMedia && w.matchMedia("(prefers-color-scheme: dark)").matches) dark = true;
      if (dark) host.setAttribute("data-dark", "1"); else host.removeAttribute("data-dark");
    } catch (e) { /* 무시 */ }
  }

  /* ── 만들기 ───────────────────────────────────────────────────── */
  function build() {
    if (host) return;
    detectLang();
    var now = new Date();
    var newYear = isNewYear();
    greetingKey = newYear ? "newyear" : PERIODS[periodOfHour(now.getHours())];
    var greeting = newYear ? copy.ny : copy.g[periodOfHour(now.getHours())];
    var days = ddayCount();
    ddayText = days > 0 ? "D-" + days : "D-DAY";

    host = d.createElement("div");
    host.id = "embargo-badge";
    host.setAttribute("data-embargo", "2027-01-01");
    host.setAttribute("data-version", VERSION);
    host.setAttribute("data-lang", lang);
    host.setAttribute("data-greeting", greetingKey);
    host.setAttribute("data-dday", days > 0 ? String(days) : "0");
    host.style.cssText = "all:initial;position:fixed;right:12px;bottom:198px;z-index:2147481500;max-width:calc(100vw - 24px);box-sizing:border-box;touch-action:manipulation;visibility:hidden;opacity:0;transition:opacity .22s ease;";

    shadow = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var style = d.createElement("style");
    style.textContent = CSS_TEXT;
    shadow.appendChild(style);

    var wrap = d.createElement("div");
    wrap.className = "wrap";
    if (RTL[lang]) wrap.setAttribute("dir", "rtl");

    linkEl = d.createElement("a");
    linkEl.className = "pill";
    linkEl.setAttribute("href", TARGET_URL);
    linkEl.setAttribute("target", "_blank");
    linkEl.setAttribute("rel", "noopener");
    linkEl.setAttribute("draggable", "false");
    linkEl.setAttribute("data-embargo", "2027-01-01");
    linkEl.setAttribute("aria-label", greeting + " — " + copy.m + " · " + copy.a);
    linkEl.setAttribute("title", copy.m);

    var dday = d.createElement("span");
    dday.className = "dday";
    dday.textContent = ddayText;
    var txt = d.createElement("span");
    txt.className = "txt";
    txt.textContent = copy.c;
    linkEl.appendChild(dday);
    linkEl.appendChild(txt);

    closeEl = d.createElement("button");
    closeEl.className = "x";
    closeEl.type = "button";
    closeEl.setAttribute("aria-label", copy.x);
    closeEl.textContent = "×";

    wrap.appendChild(linkEl);
    wrap.appendChild(closeEl);
    shadow.appendChild(wrap);

    syncDark();
    try {
      observer = new MutationObserver(syncDark);
      observer.observe(d.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
    } catch (e) { observer = null; }

    linkEl.addEventListener("dragstart", function (e) { e.preventDefault(); });
    linkEl.addEventListener("click", function (e) {
      if (dragMoved) { dragMoved = false; e.preventDefault(); e.stopPropagation(); return; }
      sendClick();
    }, true);
    closeEl.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      try { sessionStorage.setItem(CLOSED_KEY, "1"); } catch (err) { /* 무시 */ }
      phase = "dismissed";
      api.phase = "dismissed";
      destroy();
    });

    host.addEventListener("pointerdown", onPointerDown, true);
    w.addEventListener("pointermove", onPointerMove, true);
    w.addEventListener("pointerup", onPointerUp, true);
    w.addEventListener("pointercancel", onPointerUp, true);
    w.addEventListener("resize", onResize);
    w.addEventListener("scroll", onScroll, { passive: true });
    d.addEventListener("focusin", onFocusChange, true);
    d.addEventListener("focusout", onFocusChange, true);
    d.addEventListener("click", onDocClick, true);

    (d.body || d.documentElement).appendChild(host);
    api.el = host;

    restorePos();
    evaluate();
    // 늦게 그려지는 요소(폰트·광고·배너)가 자리를 차지한 뒤 한 번 더 확인한다.
    var delays = [400, 1200, 2600, 5000];
    for (var i = 0; i < delays.length; i++) {
      (function (ms) {
        timers.push(setTimeout(function () { if (phase === "embargo") evaluate(); }, ms));
      })(delays[i]);
    }
  }

  /* ── 자리 고르기 & 겹침 검사 ─────────────────────────────────────── */
  /* 우하단 5탭 도크(높이 70px+safe) 위 · 메인 오브(60px) 바로 위가 기본 자리.
     가릴 게 있으면 오브 옆 → 왼쪽 위 순으로 옮기고, 셋 다 안 되면 숨긴다. */
  function candidates() {
    var wide = (w.innerWidth || 390) >= 1024;
    if (wide) {
      return [
        { right: "24px", bottom: "148px" },
        { right: "100px", bottom: "148px" },
        { left: "288px", bottom: "148px" },
      ];
    }
    return [
      { right: "12px", bottom: "520px" },
      { right: "12px", bottom: "632px" },
      { right: "12px", bottom: "198px" },
    ];
  }

  function setAnchor(pos) {
    host.style.right = "auto";
    host.style.left = "auto";
    host.style.bottom = "auto";
    host.style.top = "auto";
    if (pos.right) host.style.right = pos.right;
    if (pos.left) host.style.left = pos.left;
    if (pos.bottom) host.style.bottom = pos.bottom;
    if (pos.top) host.style.top = pos.top;
  }

  var MEDIA_TAGS = { IMG: 1, PICTURE: 1, SVG: 1, VIDEO: 1, CANVAS: 1, IFRAME: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, BUTTON: 1 };

  function isContent(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = String(el.tagName || "").toUpperCase();
    if (MEDIA_TAGS[tag]) return true;
    if (tag === "A" && el.getAttribute && el.getAttribute("href")) return true;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" || tag === "NOSCRIPT" || tag === "META" || tag === "TITLE" || tag === "HEAD") return false;
    for (var i = 0; i < el.childNodes.length; i++) {
      var node = el.childNodes[i];
      if (node.nodeType === 3 && String(node.nodeValue || "").trim()) return true;
    }
    // 화면에 고정된 UI(도크·오브·헤더 따위)는 절대 가리지 않는다.
    for (var p = el; p && p !== d.body && p !== d.documentElement; p = p.parentElement) {
      var cs = w.getComputedStyle(p);
      if (cs && (cs.position === "fixed" || cs.position === "sticky")) return true;
    }
    return false;
  }

  /** 말풍선 사각형 안의 여러 지점에 글자·그림·버튼이 걸리는지 본다. 걸리면 "가린다". */
  function isFree(rect) {
    if (!d.elementsFromPoint) return true;
    var vw = w.innerWidth || d.documentElement.clientWidth || 390;
    var vh = w.innerHeight || d.documentElement.clientHeight || 844;
    if (rect.left < 0 || rect.right > vw || rect.top < 0 || rect.bottom > vh) return false;
    var x0 = rect.left + 1, x1 = rect.right - 1, y0 = rect.top + 1, y1 = rect.bottom - 1;
    var cx = (rect.left + rect.right) / 2, cy = (rect.top + rect.bottom) / 2;
    var pts = [[x0, y0], [cx, y0], [x1, y0], [x0, cy], [cx, cy], [x1, cy], [x0, y1], [cx, y1], [x1, y1]];
    for (var i = 0; i < pts.length; i++) {
      var px = pts[i][0], py = pts[i][1];
      if (px < 0 || py < 0 || px > vw || py > vh) continue;
      var stack = d.elementsFromPoint(px, py);
      for (var j = 0; j < stack.length; j++) {
        var el = stack[j];
        if (!el || el === host) continue;
        if (el === d.documentElement || el === d.body) break;
        if (isContent(el)) return false;
        break; // 맨 위 요소가 글자·그림이 아니면 그 지점은 비어 있다
      }
    }
    return true;
  }

  function show() {
    if (!host) return;
    hiddenByGuard = false;
    if (hiddenByFocus) { hideHost(); return; }
    host.style.visibility = "visible";
    host.style.pointerEvents = "auto";
    if (!shownOnce) {
      shownOnce = true;
      // 다음 프레임에 서서히 나타난다
      requestAnimationFrame(function () { if (host && !faded) host.style.opacity = "1"; });
      startAutoHide();
    } else if (!faded) {
      host.style.opacity = "1";
    }
  }

  function hideHost() {
    if (!host) return;
    host.style.visibility = "hidden";
    host.style.pointerEvents = "none";
  }

  function startAutoHide() {
    if (autoHideTimer || faded) return;
    autoHideTimer = setTimeout(function () {
      autoHideTimer = 0;
      if (!host || phase !== "embargo") return;
      faded = true;
      host.style.opacity = "0";
      fadeTimer = setTimeout(function () { if (host && faded) hideHost(); }, 260);
    }, AUTO_HIDE_MS);
  }

  function evaluate() {
    if (!host || phase !== "embargo" || evaluating) return;
    if (faded) return;
    evaluating = true;
    try {
      if (dragged) { show(); return; }
      var list = candidates();
      var placed = false;
      var keepInline = { right: host.style.right, left: host.style.left, bottom: host.style.bottom, top: host.style.top };
      for (var i = 0; i < list.length && !placed; i++) {
        setAnchor(list[i]);
        var rect = host.getBoundingClientRect();
        if (rect.width > 0 && isFree(rect)) placed = true;
      }
      if (placed) {
        show();
      } else {
        setAnchor(keepInline);
        hiddenByGuard = true;
        hideHost();
      }
    } finally {
      evaluating = false;
    }
  }

  function scheduleEvaluate() {
    if (posTimer) return;
    posTimer = setTimeout(function () {
      posTimer = 0;
      if (phase === "embargo") evaluate();
    }, 140);
  }

  function onScroll() { scheduleEvaluate(); }
  function onResize() {
    if (!host) return;
    if (dragged) {
      var r = host.getBoundingClientRect();
      var p = clampPos(r.left, r.top);
      host.style.left = p[0] + "px";
      host.style.top = p[1] + "px";
      return;
    }
    scheduleEvaluate();
  }

  /* ── 입력칸·대화상자에 가리지 않게 ───────────────────────────────── */
  function isTyping() {
    try {
      var el = d.activeElement;
      if (!el || el === d.body || el === d.documentElement) return false;
      var tag = String(el.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable) return true;
      if (el.closest && el.closest("[contenteditable='true'],[contenteditable=''],[role='textbox']")) return true;
    } catch (e) { /* 무시 */ }
    return false;
  }

  function dialogOpen() {
    try {
      if (!d.querySelectorAll) return false;
      var list = d.querySelectorAll("[role='dialog'][aria-modal='true'],dialog[open],[aria-modal='true']");
      var vw = w.innerWidth || 390, vh = w.innerHeight || 844;
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!el || el === host) continue;
        if (el.contains && host && el.contains(host)) continue;
        var cs = w.getComputedStyle(el);
        if (!cs || cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") continue;
        var r = el.getBoundingClientRect();
        if (r.width < 24 || r.height < 24) continue;
        if (r.width * r.height > vw * vh * 0.22) return true;
      }
    } catch (e) { /* 무시 */ }
    return false;
  }

  function syncFocus() {
    if (!host || phase !== "embargo" || dragged) return;
    hiddenByFocus = isTyping() || dialogOpen();
    if (hiddenByFocus) hideHost();
    else evaluate();
  }
  function onFocusChange() { setTimeout(syncFocus, 60); }
  function onDocClick() { setTimeout(syncFocus, 60); }

  /* ── 드래그 이동 ──────────────────────────────────────────────── */
  var drag = { on: false, moved: false, sx: 0, sy: 0, ox: 0, oy: 0 };
  var dragMoved = false;

  function clampPos(x, y) {
    var r = host.getBoundingClientRect();
    var vw = w.innerWidth || d.documentElement.clientWidth || 390;
    var vh = w.innerHeight || d.documentElement.clientHeight || 844;
    var maxX = Math.max(4, vw - r.width - 4);
    var maxY = Math.max(4, vh - r.height - 4);
    return [Math.min(Math.max(4, x), maxX), Math.min(Math.max(4, y), maxY)];
  }

  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    var path = e.composedPath ? e.composedPath() : [];
    if (path && path.length && path[0] === closeEl) return;
    var r = host.getBoundingClientRect();
    drag.on = true;
    drag.moved = false;
    drag.sx = e.clientX;
    drag.sy = e.clientY;
    drag.ox = r.left;
    drag.oy = r.top;
    try { host.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  }

  function onPointerMove(e) {
    if (!drag.on) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved) {
      if (Math.abs(dx) + Math.abs(dy) < 7) return;
      drag.moved = true;
      dragged = true;
      host.style.right = "auto";
      host.style.bottom = "auto";
      host.style.left = drag.ox + "px";
      host.style.top = drag.oy + "px";
    }
    var p = clampPos(drag.ox + dx, drag.oy + dy);
    host.style.left = p[0] + "px";
    host.style.top = p[1] + "px";
  }

  function onPointerUp() {
    if (!drag.on) return;
    drag.on = false;
    if (!drag.moved) return;
    dragMoved = true;
    setTimeout(function () { dragMoved = false; }, 150);
    try {
      var r = host.getBoundingClientRect();
      sessionStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) }));
    } catch (err) { /* 무시 */ }
  }

  function restorePos() {
    try {
      var raw = sessionStorage.getItem(POS_KEY);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (!p || typeof p.x !== "number" || typeof p.y !== "number") return;
      dragged = true;
      var c = clampPos(p.x, p.y);
      host.style.right = "auto";
      host.style.bottom = "auto";
      host.style.left = c[0] + "px";
      host.style.top = c[1] + "px";
    } catch (err) { /* 무시 */ }
  }

  /* ── 정리 · live 전환 ──────────────────────────────────────────── */
  function destroy() {
    if (posTimer) { clearTimeout(posTimer); posTimer = 0; }
    if (autoHideTimer) { clearTimeout(autoHideTimer); autoHideTimer = 0; }
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = 0; }
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    timers = [];
    if (observer) { try { observer.disconnect(); } catch (e) { /* 무시 */ } observer = null; }
    if (host && host.parentNode) host.parentNode.removeChild(host);
    host = null; shadow = null; linkEl = null; closeEl = null;
    api.el = null;
    w.removeEventListener("pointermove", onPointerMove, true);
    w.removeEventListener("pointerup", onPointerUp, true);
    w.removeEventListener("pointercancel", onPointerUp, true);
    w.removeEventListener("resize", onResize);
    w.removeEventListener("scroll", onScroll);
    d.removeEventListener("focusin", onFocusChange, true);
    d.removeEventListener("focusout", onFocusChange, true);
    d.removeEventListener("click", onDocClick, true);
  }

  function goLive() {
    if (phase === "live") return;
    phase = "live";
    api.phase = "live";
    if (host) host.setAttribute("data-embargo", "live");
    destroy();
    try { d.dispatchEvent(new CustomEvent("embargo-badge:live", { bubbles: true })); } catch (e) { /* 무시 */ }
    var src = data.liveSrc || "";
    if (src && src !== "0" && !w.__embargoLiveLoaded) {
      w.__embargoLiveLoaded = true;
      var s = d.createElement("script");
      s.src = src;
      s.defer = true;
      if (data.site) s.setAttribute("data-site", data.site);
      s.setAttribute("data-theme", "auto");
      (d.body || d.documentElement).appendChild(s);
    }
  }

  /* ── 시작 ─────────────────────────────────────────────────────── */
  function start() {
    if (excluded()) { phase = "skip"; api.phase = "skip"; return; }
    var closed = false;
    try { closed = sessionStorage.getItem(CLOSED_KEY) === "1"; } catch (e) { closed = false; }
    if (closed) { phase = "dismissed"; api.phase = "dismissed"; return; }
    if (Date.now() >= LAUNCH_AT) { goLive(); return; }
    build();
    var left = LAUNCH_AT - Date.now();
    if (left > 0) {
      timers.push(setTimeout(function () { if (Date.now() >= LAUNCH_AT) goLive(); }, Math.min(left, 2147483000)));
    }
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
