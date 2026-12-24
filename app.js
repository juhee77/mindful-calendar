/* ==========================================================================
   마음결 (Maumgyeol) — Interactive Prototype & Design System Logic
   Immutable state management, safe DOM rendering, zero external dependencies
   ========================================================================== */

(function () {
  "use strict";

  const TODAY = Object.freeze({ year: 2026, month: 12, day: 23 });
  const TODAY_KEY = formatDateKey(TODAY.year, TODAY.month, TODAY.day);
  const WEEKDAYS = Object.freeze(["일", "월", "화", "수", "목", "금", "토"]);
  const REMINDER_TIMES = Object.freeze(["오후 8:30", "오후 9:30", "오후 10:00", "오후 10:30", "오후 11:00"]);

  const MOODS = Object.freeze([
    {
      id: "calm",
      label: "평온",
      hex: "#8FB3A2",
      softVar: "var(--mood-calm-soft)",
      inkVar: "var(--mood-calm-ink)",
      title: "고요한 숨을 고른 하루네요",
      message: "이 편안한 온도가 오래 남을 수 있도록, 어깨에 힘을 풀고 천천히 한 번 더 들이쉬어 보세요."
    },
    {
      id: "joy",
      label: "기쁨",
      hex: "#F2C572",
      softVar: "var(--mood-joy-soft)",
      inkVar: "var(--mood-joy-ink)",
      title: "따뜻한 빛이 머문 하루였어요",
      message: "오늘 웃었던 작은 순간의 감각을 잠깐 떠올려 보세요. 이 기억은 지친 날의 좋은 쉼터가 됩니다."
    },
    {
      id: "neutral",
      label: "보통",
      hex: "#C7C1B8",
      softVar: "var(--mood-neutral-soft)",
      inkVar: "var(--mood-neutral-ink)",
      title: "무던하게 흘러간 하루도 소중해요",
      message: "큰일 없이 지나간 평범한 하루를 가만히 안아주며, 오늘 수고한 나에게 가볍게 인사해 주세요."
    },
    {
      id: "tired",
      label: "지침",
      hex: "#9CA9C9",
      softVar: "var(--mood-tired-soft)",
      inkVar: "var(--mood-tired-ink)",
      title: "오늘 정말 많이 애쓰셨어요",
      message: "더 잘하려 하지 않아도 괜찮습니다. 4초 들이쉬고 6초 길게 내쉬며 긴장을 바닥에 내려놓아 보세요."
    },
    {
      id: "anxious",
      label: "불안",
      hex: "#E6A17C",
      softVar: "var(--mood-anxious-soft)",
      inkVar: "var(--mood-anxious-ink)",
      title: "흔들리는 마음, 잠시 멈춰 숨 쉬어요",
      message: "아직 오지 않은 걱정 대신 지금 발바닥이 닿은 감각에 집중해 보세요. 내쉬는 숨을 조금 더 길게 가져갑니다."
    },
    {
      id: "heavy",
      label: "속상",
      hex: "#D17F7B",
      softVar: "var(--mood-heavy-soft)",
      inkVar: "var(--mood-heavy-ink)",
      title: "무거운 마음을 꺼내줘서 고마워요",
      message: "억지로 괜찮아지려 하지 않아도 됩니다. 숨결이 드나드는 속도에 맞춰 마음을 천천히 달래주세요."
    }
  ]);

  const MOOD_LOOKUP = Object.freeze(
    MOODS.reduce(function (acc, m) {
      acc[m.id] = m;
      return acc;
    }, {})
  );

  const TAGS = Object.freeze(["수면", "일", "관계", "운동", "휴식", "산책", "독서", "음악"]);
  const HEAVY_MOODS = Object.freeze(["tired", "anxious", "heavy"]);

  function createInitialComforts() {
    return [
      { id: "c1", type: "taste", text: "따뜻한 루이보스 차 한 잔 마시기", date: "", favorite: true },
      { id: "c2", type: "taste", text: "해 질 녘 이어폰 없이 15분 산책", date: "", favorite: false },
      { id: "c3", type: "taste", text: "비 오는 날 잔잔한 피아노 플레이리스트", date: "", favorite: true },
      { id: "c4", type: "taste", text: "갓 빨래한 이불에 얼굴 묻고 10분 쉬기", date: "", favorite: false },
      { id: "c5", type: "moment", text: "동짓날 따뜻한 팥죽을 함께 나눠 먹었다", date: "2026-12-21", favorite: true },
      { id: "c6", type: "moment", text: "팀원에게 고맙다는 짧은 메모를 받았다", date: "2026-12-15", favorite: false },
      { id: "c7", type: "moment", text: "러닝 3km 완주 후 마신 시원한 물 한 모금", date: "2026-12-11", favorite: false }
    ];
  }

  const COLOR_GROUPS = Object.freeze([
    {
      title: "Brand & Accent",
      note: "차분한 세이지 그린 메인 컬러와 따뜻한 테라코타 포인트",
      items: [
        { name: "Calm Sage", hex: "#5E7C6B", token: "--color-primary", role: "주요 버튼 · 활성 탭 · 선택 링", textDark: false },
        { name: "Sage Hover", hex: "#4E6A5A", token: "--color-primary-hover", role: "호버 · 프레스 상태", textDark: false },
        { name: "Sage Mist", hex: "#E7EFEA", token: "--color-primary-soft", role: "선택 배경 · 인사이트 카드", textDark: true },
        { name: "Warm Clay", hex: "#C97D60", token: "--color-accent", role: "강조 포인트 · 배지", textDark: false },
        { name: "Clay Blush", hex: "#F7EAE4", token: "--color-accent-soft", role: "보조 강조 배경", textDark: true }
      ]
    },
    {
      title: "Neutrals — Warm Paper",
      note: "눈부심을 줄인 따뜻한 종이 톤 배경과 본문 계층",
      items: [
        { name: "Paper Canvas", hex: "#FAF7F2", token: "--bg-canvas", role: "앱 전체 배경", textDark: true },
        { name: "Surface White", hex: "#FFFFFF", token: "--bg-surface", role: "달력 카드 · 바텀시트", textDark: true },
        { name: "Warm Subtle", hex: "#F3EEE6", token: "--bg-subtle", role: "칩 · 입력 필드 · 세그먼트", textDark: true },
        { name: "Soft Border", hex: "#E8E1D6", token: "--border-subtle", role: "카드 구분선 · 경계", textDark: true },
        { name: "Charcoal Ink", hex: "#2A2825", token: "--text-primary", role: "제목 · 핵심 본문", textDark: false },
        { name: "Stone Gray", hex: "#6D6860", token: "--text-secondary", role: "보조 텍스트 · 설명", textDark: false }
      ]
    },
    {
      title: "Emotion Palette (6 Mood Pebbles)",
      note: "채도를 낮춘 파스텔 조약돌 컬러 — 색각 다양성을 고려해 조약돌 형태도 다르게 설계",
      items: [
        { name: "평온 (Calm)", hex: "#8FB3A2", token: "--mood-calm", role: "안정 · 휴식 · 맑은 숨", textDark: true },
        { name: "기쁨 (Joy)", hex: "#F2C572", token: "--mood-joy", role: "감사 · 설렘 · 즐거움", textDark: true },
        { name: "보통 (Neutral)", hex: "#C7C1B8", token: "--mood-neutral", role: "무던함 · 평범한 일상", textDark: true },
        { name: "지침 (Tired)", hex: "#9CA9C9", token: "--mood-tired", role: "피곤 · 방전 · 쉼 필요", textDark: true },
        { name: "불안 (Anxious)", hex: "#E6A17C", token: "--mood-anxious", role: "긴장 · 걱정 · 초조", textDark: true },
        { name: "속상 (Heavy)", hex: "#D17F7B", token: "--mood-heavy", role: "우울 · 화남 · 무거움", textDark: false }
      ]
    },
    {
      title: "Cycle Semantic Colors (월경 주기 · 배란일)",
      note: "선택 기능 전용 — 감정 조약돌을 방해하지 않도록 달력 우상단 작은 점과 부드러운 틴트로 사용",
      items: [
        { name: "Period Rose", hex: "#D9868A", token: "--cycle-period", role: "생리 기록 · 생리 예정 점", textDark: false },
        { name: "Period Mist", hex: "#F9E8E9", token: "--cycle-period-soft", role: "생리 기간 배경 · 배지", textDark: true },
        { name: "Ovulation Wisteria", hex: "#9B8CC2", token: "--cycle-ovulation", role: "예상 배란일 · 가임기 점", textDark: false },
        { name: "Fertile Mist", hex: "#EFEBF8", token: "--cycle-ovulation-soft", role: "배란일 배경 · 배지", textDark: true }
      ]
    }
  ]);

  function createInitialEntries() {
    return {
      "2026-12-01": { mood: "calm", tags: ["휴식", "독서"], goodThing: "따뜻한 루이보스 차 한 잔", memo: "따뜻한 루이보스 차 마시며 12월 첫날을 차분히 시작했다." },
      "2026-12-02": { mood: "joy", tags: ["산책", "음악"], goodThing: "점심 햇살 속 15분 산책", memo: "점심시간 햇살이 좋아서 이어폰 없이 15분 걸었다." },
      "2026-12-03": { mood: "tired", tags: ["일"], memo: "회의가 연달아 있어 조금 지쳤지만 제시간에 퇴근 완료." },
      "2026-12-04": { mood: "neutral", tags: ["일", "수면"], memo: "무난하게 지나간 목요일. 일찍 이불 속에 들어갔다." },
      "2026-12-05": { mood: "joy", tags: ["관계", "휴식"], goodThing: "오랜 친구와 실컷 웃었던 저녁", memo: "오랜 친구와 저녁 먹으며 실컷 웃었다." },
      "2026-12-06": { mood: "calm", tags: ["운동", "휴식"], memo: "가벼운 스트레칭 후 주말 낮잠 30분." },
      "2026-12-07": { mood: "anxious", tags: ["일"], memo: "새 프로젝트 일정이 신경 쓰여 마음이 조금 조급했다." },
      "2026-12-08": { mood: "calm", tags: ["산책", "수면"], memo: "찬바람이 상쾌해서 생각이 깔끔히 정리됐다." },
      "2026-12-09": { mood: "tired", tags: ["일", "수면"], memo: "잠을 설쳐서 오후 내내 졸렸다. 오늘은 푹 자자." },
      "2026-12-10": { mood: "neutral", tags: ["독서"], memo: "자기 전 20분 책 읽기로 하루를 조용히 닫았다." },
      "2026-12-11": { mood: "joy", tags: ["운동", "음악"], goodThing: "러닝 3km 완주 후 마신 시원한 물", memo: "러닝 3km 완주! 끝나고 마신 물이 정말 달았다." },
      "2026-12-12": { mood: "heavy", tags: ["관계"], memo: "사소한 말 한마디가 계속 마음에 남았던 밤." },
      "2026-12-13": { mood: "calm", tags: ["휴식", "음악"], memo: "잔잔한 피아노 플레이리스트 틀어놓고 방 정리를 했다." },
      "2026-12-14": { mood: "neutral", tags: ["일"], memo: "밀렸던 메일 정리하니 마음이 한결 가벼워졌다." },
      "2026-12-15": { mood: "joy", tags: ["관계"], goodThing: "팀원에게 고맙다는 짧은 메모를 받았다", memo: "팀원한테 고맙다는 메모를 받아 기분이 좋았다." },
      "2026-12-16": { mood: "tired", tags: ["일"], memo: "집중이 잘 안 돼서 오늘은 일찍 마무리하기로." },
      "2026-12-17": { mood: "anxious", tags: ["일", "수면"], memo: "머릿속이 복잡했지만 4-6 호흡으로 조금 진정했다." },
      "2026-12-18": { mood: "calm", tags: ["산책", "휴식"], goodThing: "퇴근길 노을 색을 잠깐 멈춰 바라봤다", memo: "퇴근길 노을 색이 예뻐서 잠깐 멈춰 바라봤다." },
      "2026-12-19": { mood: "joy", tags: ["휴식", "독서"], memo: "아침에 여유롭게 커피 내리고 좋아하는 책 완독." },
      "2026-12-20": { mood: "calm", tags: ["운동", "수면"], memo: "요가 수업 후 몸도 마음도 부드러워진 느낌." },
      "2026-12-21": { mood: "joy", tags: ["관계", "산책"], goodThing: "동짓날 따뜻한 팥죽을 함께 나눠 먹었다", memo: "동짓날 따뜻한 팥죽 나누며 소소한 행복을 느꼈다." },
      "2026-12-22": { mood: "neutral", tags: ["일", "휴식"], memo: "큰 기복 없이 차분히 하루를 보냈다." },
      // November sample entries so prev-month navigation feels alive
      "2026-11-24": { mood: "calm", tags: ["독서", "휴식"], memo: "비 오는 저녁, 창밖 소리 들으며 휴식." },
      "2026-11-26": { mood: "joy", tags: ["관계"], memo: "좋은 소식을 듣고 기분 좋게 하루 마무리." },
      "2026-11-28": { mood: "tired", tags: ["일"], memo: "바쁜 한 주 끝! 주말엔 푹 쉬어야지." },
      "2026-11-29": { mood: "calm", tags: ["산책", "수면"], memo: "늦잠 자고 공원 산책한 완벽한 일요일." }
    };
  }

  function createYearPixelsData() {
    // Deterministic pseudo-random pattern for Year-in-Pixels preview
    const ids = MOODS.map(function (m) { return m.id; });
    const weights = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 5];
    const data = {};
    for (let m = 1; m <= 12; m++) {
      const daysInMonth = new Date(2026, m, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        if (m === 12 && d >= 23) continue;
        const seed = (m * 37 + d * 19 + (m * d) % 13) % weights.length;
        const key = formatDateKey(2026, m, d);
        data[key] = ids[weights[seed]];
      }
    }
    return data;
  }

  const YEAR_BASELINE = Object.freeze(createYearPixelsData());

  function createDefaultCycleState() {
    return {
      enabled: true,
      peekOpen: false,
      insightsCycleOpen: false,
      loggedStarts: ["2026-12-02"],
      cycleLength: 28,
      periodLength: 5
    };
  }

  let state = {
    theme: "light",
    activeTab: "calendar",
    calendarView: "month",
    year: 2026,
    month: 12,
    selectedDate: TODAY_KEY,
    entries: createInitialEntries(),
    comforts: createInitialComforts(),
    comfortDraftType: "taste",
    comfortFilter: "all",
    cycle: createDefaultCycleState(),
    cycleModal: {
      open: false,
      step: "optin",
      draftLastStart: "2026-12-02",
      draftCycleLength: 28,
      draftPeriodLength: 5
    },
    sheetOpen: false,
    sheetDate: TODAY_KEY,
    draft: { mood: "calm", tags: [], goodThing: "", syncComfort: true, memo: "", isPeriodStart: false },
    ritualMood: null,
    ritualComfortIndex: 0,
    reminderEnabled: true,
    reminderIdx: 1,
    biometricEnabled: false
  };

  let ritualIntervalId = null;
  let toastTimeoutId = null;

  function setState(updater) {
    const nextPatch = typeof updater === "function" ? updater(state) : updater;
    state = Object.assign({}, state, nextPatch);
    render();
  }

  /* Helpers */
  function pad2(num) {
    return num < 10 ? "0" + num : String(num);
  }

  function formatDateKey(y, m, d) {
    return y + "-" + pad2(m) + "-" + pad2(d);
  }

  function parseDateKey(key) {
    const parts = key.split("-");
    return {
      year: Number(parts[0]),
      month: Number(parts[1]),
      day: Number(parts[2])
    };
  }

  function formatKoreanDate(key) {
    const p = parseDateKey(key);
    const dt = new Date(p.year, p.month - 1, p.day);
    return p.year + "년 " + p.month + "월 " + p.day + "일 (" + WEEKDAYS[dt.getDay()] + ")";
  }

  /* Timezone-safe UTC Calendar Date Arithmetic for Cycle Calculation */
  function toUtcMs(dateKey) {
    const p = parseDateKey(dateKey);
    return Date.UTC(p.year, p.month - 1, p.day);
  }

  function fromUtcMs(ms) {
    const dt = new Date(ms);
    return formatDateKey(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  function addDaysToKey(dateKey, deltaDays) {
    return fromUtcMs(toUtcMs(dateKey) + deltaDays * 86400000);
  }

  function diffDays(fromKey, toKey) {
    return Math.round((toUtcMs(toKey) - toUtcMs(fromKey)) / 86400000);
  }

  function formatMonthDay(dateKey) {
    if (!dateKey) return "-";
    const p = parseDateKey(dateKey);
    return pad2(p.month) + "." + pad2(p.day);
  }

  function computeCycleSchedule(cycleState) {
    const empty = {
      enabled: false,
      latestStart: "",
      periodDays: {},
      predictedPeriodDays: {},
      ovulationDays: {},
      fertileDays: {},
      cycleDay: 0,
      nextPeriodStart: "",
      nextPeriodEnd: "",
      daysUntilNextPeriod: 0,
      currentOvulation: "",
      fertileStart: "",
      fertileEnd: ""
    };

    if (!cycleState || !cycleState.enabled) return empty;
    const starts = (cycleState.loggedStarts || []).slice().sort();
    if (starts.length === 0) return Object.assign({}, empty, { enabled: true });

    const cycleLen = Math.min(45, Math.max(21, Number(cycleState.cycleLength) || 28));
    const periodLen = Math.min(10, Math.max(2, Number(cycleState.periodLength) || 5));
    const latestStart = starts[starts.length - 1];

    const periodDays = {};
    starts.forEach(function (startKey) {
      for (let i = 0; i < periodLen; i++) {
        periodDays[addDaysToKey(startKey, i)] = i + 1;
      }
    });

    const predictedPeriodDays = {};
    const ovulationDays = {};
    const fertileDays = {};

    // Project 4 cycles forward from the latest logged start date
    for (let k = 1; k <= 4; k++) {
      const projStart = addDaysToKey(latestStart, cycleLen * k);
      for (let i = 0; i < periodLen; i++) {
        const pKey = addDaysToKey(projStart, i);
        if (!periodDays[pKey]) {
          predictedPeriodDays[pKey] = i + 1;
        }
      }
      const ovuKey = addDaysToKey(projStart, -14);
      ovulationDays[ovuKey] = true;
      for (let f = -5; f <= 1; f++) {
        const fKey = addDaysToKey(ovuKey, f);
        if (f !== 0) fertileDays[fKey] = true;
      }
    }

    // Determine next upcoming period start >= TODAY_KEY
    let nextPeriodStart = addDaysToKey(latestStart, cycleLen);
    let safety = 0;
    while (diffDays(TODAY_KEY, nextPeriodStart) < 0 && safety < 120) {
      nextPeriodStart = addDaysToKey(nextPeriodStart, cycleLen);
      safety += 1;
    }

    const nextPeriodEnd = addDaysToKey(nextPeriodStart, periodLen - 1);
    const daysUntilNextPeriod = diffDays(TODAY_KEY, nextPeriodStart);
    const currentOvulation = addDaysToKey(nextPeriodStart, -14);
    const fertileStart = addDaysToKey(currentOvulation, -5);
    const fertileEnd = addDaysToKey(currentOvulation, 1);
    const cycleDay = diffDays(latestStart, TODAY_KEY) + 1;

    return {
      enabled: true,
      latestStart: latestStart,
      periodDays: periodDays,
      predictedPeriodDays: predictedPeriodDays,
      ovulationDays: ovulationDays,
      fertileDays: fertileDays,
      cycleDay: cycleDay,
      nextPeriodStart: nextPeriodStart,
      nextPeriodEnd: nextPeriodEnd,
      daysUntilNextPeriod: daysUntilNextPeriod,
      currentOvulation: currentOvulation,
      fertileStart: fertileStart,
      fertileEnd: fertileEnd
    };
  }

  function getCycleDayStatus(dateKey, schedule) {
    if (!schedule || !schedule.enabled) return null;
    if (schedule.periodDays[dateKey]) {
      return { kind: "period", label: "생리 " + schedule.periodDays[dateKey] + "일차 · 기록됨" };
    }
    if (schedule.ovulationDays[dateKey]) {
      return { kind: "ovulation", label: "예상 배란일" };
    }
    if (schedule.fertileDays[dateKey]) {
      return { kind: "fertile", label: "가임기 예상" };
    }
    if (schedule.predictedPeriodDays[dateKey]) {
      return { kind: "predicted", label: "생리 예정 " + schedule.predictedPeriodDays[dateKey] + "일차" };
    }
    return { kind: "none", label: "주기 기록 없음" };
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimeoutId) clearTimeout(toastTimeoutId);
    toastTimeoutId = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2300);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(function () {});
    } else {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
      } catch (err) {
        /* ignore copy failure in restricted context */
      }
      document.body.removeChild(area);
    }
    showToast(text + " 복사됨");
  }

  /* Theme Handling */
  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    const icon = document.getElementById("themeToggleIcon");
    const text = document.getElementById("themeToggleText");
    const settingDark = document.getElementById("settingDarkMode");
    if (icon) icon.textContent = theme === "dark" ? "☀️" : "🌙";
    if (text) text.textContent = theme === "dark" ? "낮 모드" : "저녁 모드";
    if (settingDark) settingDark.checked = theme === "dark";
  }

  /* Breathing Ritual Timer */
  function stopRitualTimer() {
    if (ritualIntervalId) {
      clearInterval(ritualIntervalId);
      ritualIntervalId = null;
    }
  }

  function startRitualTimer() {
    stopRitualTimer();
    const phaseEl = document.getElementById("ritualPhase");
    const timerEl = document.getElementById("ritualTimer");
    const startMs = Date.now();

    function tick() {
      const elapsedSec = ((Date.now() - startMs) / 1000) % 10;
      if (elapsedSec < 4) {
        const left = Math.ceil(4 - elapsedSec);
        if (phaseEl) phaseEl.textContent = "천천히 들이쉬세요 · 4초";
        if (timerEl) timerEl.textContent = String(Math.max(1, left));
      } else {
        const left = Math.ceil(10 - elapsedSec);
        if (phaseEl) phaseEl.textContent = "부드럽게 내쉬세요 · 6초";
        if (timerEl) timerEl.textContent = String(Math.max(1, left));
      }
    }

    tick();
    ritualIntervalId = setInterval(tick, 200);
  }

  /* Render Functions */
  function renderLegend(container) {
    if (!container) return;
    container.textContent = "";
    MOODS.forEach(function (mood) {
      const item = el("span", "cal-legend-item");
      item.appendChild(el("span", "pebble pebble--xs pebble--" + mood.id));
      item.appendChild(document.createTextNode(mood.label));
      container.appendChild(item);
    });
  }

  function renderCycleSummary(schedule) {
    const card = document.getElementById("cycleSummaryCard");
    if (!card) return;
    const shouldShow = schedule.enabled && state.calendarView === "month";
    card.hidden = !shouldShow;
    if (!shouldShow) return;

    card.textContent = "";
    const metrics = el("div", "cycle-summary-metrics");

    if (schedule.latestStart) {
      const dayText = schedule.cycleDay >= 1 ? "주기 " + schedule.cycleDay + "일차" : "직전 " + formatMonthDay(schedule.latestStart);
      metrics.appendChild(el("span", "cycle-metric-pill cycle-metric-pill--day", dayText));
      const dLabel = schedule.daysUntilNextPeriod === 0
        ? "D-Day"
        : (schedule.daysUntilNextPeriod > 0 ? "D-" + schedule.daysUntilNextPeriod : "D+" + Math.abs(schedule.daysUntilNextPeriod));
      metrics.appendChild(el("span", "cycle-metric-pill cycle-metric-pill--period", "다음 생리 " + formatMonthDay(schedule.nextPeriodStart) + " · " + dLabel));
      metrics.appendChild(el("span", "cycle-metric-pill cycle-metric-pill--ovulation", "배란일 " + formatMonthDay(schedule.currentOvulation)));
    } else {
      metrics.appendChild(el("span", "cycle-metric-pill cycle-metric-pill--period", "직전 생리일을 입력해 주세요"));
    }

    const editBtn = el("button", "cycle-settings-link", "주기 설정");
    editBtn.type = "button";
    editBtn.addEventListener("click", function () { openCycleModal("config"); });

    card.appendChild(metrics);
    card.appendChild(editBtn);
  }

  function renderMonthGrid(schedule) {
    const label = document.getElementById("currentMonthLabel");
    const grid = document.getElementById("monthGrid");
    const cycleLegend = document.getElementById("cycleLegend");
    if (!label || !grid) return;

    if (cycleLegend) cycleLegend.hidden = !schedule.enabled;
    label.textContent = state.year + "년 " + state.month + "월";
    grid.textContent = "";

    const firstDay = new Date(state.year, state.month - 1, 1).getDay();
    const daysInMonth = new Date(state.year, state.month, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      grid.appendChild(el("div", "day-cell is-empty"));
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const key = formatDateKey(state.year, state.month, day);
      const entry = state.entries[key];
      const isToday = key === TODAY_KEY;
      const isSelected = key === state.selectedDate;
      const isFuture =
        state.year > TODAY.year ||
        (state.year === TODAY.year && state.month > TODAY.month) ||
        (state.year === TODAY.year && state.month === TODAY.month && day > TODAY.day);

      const cycleStatus = getCycleDayStatus(key, schedule);
      const classes = ["day-cell"];
      if (isToday) classes.push("is-today");
      if (isSelected) classes.push("is-selected");
      if (isFuture && (!cycleStatus || cycleStatus.kind === "none")) classes.push("is-future");
      if (cycleStatus && cycleStatus.kind === "period") classes.push("is-period-day");
      if (cycleStatus && cycleStatus.kind === "ovulation") classes.push("is-ovulation-day");

      const btn = el("button", classes.join(" "));
      btn.type = "button";
      const cycleAria = cycleStatus && cycleStatus.kind !== "none" ? ", " + cycleStatus.label : "";
      btn.setAttribute("aria-label", formatKoreanDate(key) + (entry ? " " + MOOD_LOOKUP[entry.mood].label : " 기록 없음") + cycleAria);

      if (cycleStatus && cycleStatus.kind !== "none") {
        btn.appendChild(el("span", "day-cycle-mark day-cycle-mark--" + cycleStatus.kind));
      }

      btn.appendChild(el("span", "day-num", String(day)));

      const slot = el("span", "day-pebble-slot");
      if (entry && MOOD_LOOKUP[entry.mood]) {
        slot.appendChild(el("span", "pebble pebble--sm pebble--" + entry.mood));
      } else if (isToday) {
        slot.appendChild(el("span", "day-dot-today", "+"));
      } else {
        slot.appendChild(el("span", "day-dot-empty"));
      }
      btn.appendChild(slot);

      btn.addEventListener("click", function () {
        if (isToday && !entry) {
          openCheckinSheet(key);
        } else {
          setState({ selectedDate: key });
        }
      });

      grid.appendChild(btn);
    }
  }

  function renderYearGrid() {
    const container = document.getElementById("yearGrid");
    if (!container) return;
    container.textContent = "";

    const headerRow = el("div", "year-header-row");
    headerRow.appendChild(el("span", "year-month-lbl", ""));
    for (let m = 1; m <= 12; m++) {
      headerRow.appendChild(el("span", "year-month-lbl", String(m)));
    }
    container.appendChild(headerRow);

    const rowsWrap = el("div", "year-rows");
    for (let d = 1; d <= 31; d++) {
      const row = el("div", "year-day-row");
      row.appendChild(el("span", "year-day-num", d % 5 === 1 ? String(d) : ""));

      for (let m = 1; m <= 12; m++) {
        const maxDays = new Date(2026, m, 0).getDate();
        if (d > maxDays) {
          row.appendChild(el("span", "pixel-cell is-invalid"));
          continue;
        }
        const key = formatDateKey(2026, m, d);
        const liveEntry = state.entries[key];
        const moodId = liveEntry ? liveEntry.mood : YEAR_BASELINE[key];
        const cell = el("span", "pixel-cell" + (key === TODAY_KEY ? " is-today" : ""));
        if (moodId && MOOD_LOOKUP[moodId]) {
          cell.style.backgroundColor = MOOD_LOOKUP[moodId].hex;
          cell.title = m + "월 " + d + "일 · " + MOOD_LOOKUP[moodId].label;
        } else {
          cell.title = m + "월 " + d + "일 · 기록 없음";
        }
        cell.addEventListener("click", function () {
          setState({ calendarView: "month", year: 2026, month: m, selectedDate: key });
        });
        row.appendChild(cell);
      }
      rowsWrap.appendChild(row);
    }
    container.appendChild(rowsWrap);
  }

  function buildCycleBar(key, schedule) {
    if (!schedule || !schedule.enabled) return null;
    const status = getCycleDayStatus(key, schedule);
    const isStart = state.cycle.loggedStarts.indexOf(key) >= 0;

    const bar = el("div", "memory-cycle-bar");
    const statusSpan = el("span", "memory-cycle-status memory-cycle-status--" + status.kind);
    if (status.kind !== "none") {
      statusSpan.appendChild(el("span", "cycle-legend-dot cycle-legend-dot--" + status.kind));
    }
    statusSpan.appendChild(document.createTextNode(status.label));

    const toggleBtn = el("button", "memory-cycle-toggle" + (isStart ? " is-active" : ""), isStart ? "시작일 해제" : "이 날 생리 시작");
    toggleBtn.type = "button";
    toggleBtn.addEventListener("click", function () { togglePeriodStart(key); });

    bar.appendChild(statusSpan);
    bar.appendChild(toggleBtn);
    return bar;
  }

  function renderDailyCard(schedule) {
    const card = document.getElementById("dailyCard");
    if (!card) return;
    card.textContent = "";

    const key = state.selectedDate;
    const entry = state.entries[key];
    const cycleBar = buildCycleBar(key, schedule);

    if (!entry) {
      const empty = el("div", "memory-empty-state");
      empty.appendChild(el("span", "pebble pebble--md pebble--neutral"));
      empty.appendChild(el("p", "memory-empty-title", formatKoreanDate(key)));
      empty.appendChild(el("p", "memory-empty-sub", "아직 담긴 마음 조약돌이 없어요. 3초 만에 남겨볼까요?"));
      const cta = el("button", "btn btn--primary btn--sm", "이 날의 마음 기록하기");
      cta.type = "button";
      cta.addEventListener("click", function () { openCheckinSheet(key); });
      empty.appendChild(cta);
      card.appendChild(empty);
      if (cycleBar) card.appendChild(cycleBar);
      return;
    }

    const mood = MOOD_LOOKUP[entry.mood] || MOODS[0];

    const top = el("div", "memory-card-top");
    const left = el("div", "memory-mood-group");
    left.appendChild(el("span", "pebble pebble--md pebble--" + mood.id));

    const meta = el("div");
    meta.appendChild(el("div", "memory-date", formatKoreanDate(key)));
    const titleRow = el("div", "memory-mood-title");
    titleRow.appendChild(document.createTextNode(mood.label));
    const badge = el("span", "memory-badge", key === TODAY_KEY ? "오늘" : "기록됨");
    badge.style.backgroundColor = mood.softVar;
    badge.style.color = mood.inkVar;
    titleRow.appendChild(badge);
    meta.appendChild(titleRow);
    left.appendChild(meta);

    const editBtn = el("button", "btn btn--secondary btn--sm", "수정");
    editBtn.type = "button";
    editBtn.addEventListener("click", function () { openCheckinSheet(key); });

    top.appendChild(left);
    top.appendChild(editBtn);
    card.appendChild(top);

    if (cycleBar) card.appendChild(cycleBar);

    if (entry.goodThing) {
      const goodBox = el("div", "memory-good-callout");
      goodBox.appendChild(el("span", "memory-good-dot"));
      const goodInner = el("div");
      goodInner.appendChild(el("span", "memory-good-label", "기분 좋아진 일 · 나를 편안하게 한 것"));
      goodInner.appendChild(el("span", "memory-good-text", entry.goodThing));
      goodBox.appendChild(goodInner);
      card.appendChild(goodBox);
    }

    if (entry.memo) {
      card.appendChild(el("p", "memory-memo", entry.memo));
    }

    if (entry.tags && entry.tags.length > 0) {
      const tagsWrap = el("div", "memory-tags");
      entry.tags.forEach(function (t) {
        tagsWrap.appendChild(el("span", "mini-tag", "#" + t));
      });
      card.appendChild(tagsWrap);
    }
  }

  function createStarIcon(filled) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "15");
    svg.setAttribute("height", "15");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", filled ? "currentColor" : "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linejoin", "round");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z");
    svg.appendChild(path);
    return svg;
  }

  function createCloseIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "13");
    svg.setAttribute("height", "13");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.1");
    svg.setAttribute("stroke-linecap", "round");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M18 6 6 18M6 6l12 12");
    svg.appendChild(path);
    return svg;
  }

  function formatShortDotDate(key) {
    if (!key) return "";
    return key.replace(/-/g, ".");
  }

  function renderComforts() {
    const input = document.getElementById("comfortInput");
    const list = document.getElementById("comfortList");
    if (!list) return;

    document.querySelectorAll("[data-comfort-type]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.comfortType === state.comfortDraftType);
    });
    document.querySelectorAll("[data-comfort-filter]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.comfortFilter === state.comfortFilter);
    });

    if (input) {
      input.placeholder = state.comfortDraftType === "taste"
        ? "나를 편안하게 하는 취향 적어두기"
        : "오늘 기분 좋아진 일 짧게 남기기";
    }

    const filtered = state.comforts.filter(function (item) {
      if (state.comfortFilter === "taste") return item.type === "taste";
      if (state.comfortFilter === "moment") return item.type === "moment";
      if (state.comfortFilter === "fav") return item.favorite;
      return true;
    });

    list.textContent = "";
    if (filtered.length === 0) {
      list.appendChild(el("div", "comfort-empty", "아직 담긴 항목이 없어요. 위 입력창에 작은 쉼표를 남겨보세요."));
      return;
    }

    filtered.forEach(function (item) {
      const isMoment = item.type === "moment";
      const card = el("div", "comfort-card" + (isMoment ? " comfort-card--moment" : ""));
      const body = el("div", "comfort-card-body");

      const meta = el("div", "comfort-card-meta");
      meta.appendChild(el("span", "comfort-badge" + (isMoment ? " comfort-badge--moment" : ""), isMoment ? "기분 좋아진 일" : "편안한 취향"));
      meta.appendChild(el("span", "comfort-date", isMoment && item.date ? formatShortDotDate(item.date) : "언제든 꺼내보기"));
      body.appendChild(meta);
      body.appendChild(el("p", "comfort-text", item.text));

      const actions = el("div", "comfort-actions");
      const starBtn = el("button", "comfort-star-btn" + (item.favorite ? " is-fav" : ""));
      starBtn.type = "button";
      starBtn.setAttribute("aria-label", item.favorite ? "즐겨찾기 해제" : "즐겨찾기 추가");
      starBtn.appendChild(createStarIcon(item.favorite));
      starBtn.addEventListener("click", function () { toggleComfortFav(item.id); });

      const delBtn = el("button", "comfort-del-btn");
      delBtn.type = "button";
      delBtn.setAttribute("aria-label", "항목 삭제");
      delBtn.appendChild(createCloseIcon());
      delBtn.addEventListener("click", function () { deleteComfort(item.id); });

      actions.appendChild(starBtn);
      actions.appendChild(delBtn);

      card.appendChild(body);
      card.appendChild(actions);
      list.appendChild(card);
    });
  }

  function renderInsights(schedule) {
    const subtitle = document.getElementById("insightsMonthSubtitle");
    const container = document.getElementById("insightsContainer");
    if (!container) return;
    if (subtitle) subtitle.textContent = state.year + "년 " + state.month + "월의 감정 흐름";
    container.textContent = "";

    const prefix = state.year + "-" + pad2(state.month) + "-";
    const monthEntries = Object.keys(state.entries)
      .filter(function (k) { return k.indexOf(prefix) === 0; })
      .map(function (k) { return state.entries[k]; });

    const total = monthEntries.length;
    const counts = MOODS.reduce(function (acc, m) {
      acc[m.id] = 0;
      return acc;
    }, {});
    const tagMoodCounts = {};

    monthEntries.forEach(function (entry) {
      if (counts[entry.mood] !== undefined) counts[entry.mood] += 1;
      (entry.tags || []).forEach(function (tag) {
        if (!tagMoodCounts[tag]) tagMoodCounts[tag] = {};
        tagMoodCounts[tag][entry.mood] = (tagMoodCounts[tag][entry.mood] || 0) + 1;
      });
    });

    const topMood = MOODS.reduce(function (best, m) {
      return counts[m.id] > counts[best.id] ? m : best;
    }, MOODS[0]);

    // Summary 2-col stats
    const statGrid = el("div", "stat-grid-2");
    const stat1 = el("div", "stat-card");
    stat1.appendChild(el("span", "stat-label", "기록한 날"));
    stat1.appendChild(el("div", "stat-value", total + "일"));
    stat1.appendChild(el("span", "stat-sub", state.month + "월 마음 발자취"));

    const stat2 = el("div", "stat-card");
    stat2.appendChild(el("span", "stat-label", "가장 많았던 마음"));
    const val2 = el("div", "stat-value");
    if (total > 0) {
      val2.appendChild(el("span", "pebble pebble--sm pebble--" + topMood.id));
      val2.appendChild(document.createTextNode(topMood.label));
    } else {
      val2.textContent = "-";
    }
    stat2.appendChild(val2);
    stat2.appendChild(el("span", "stat-sub", total > 0 ? Math.round((counts[topMood.id] / total) * 100) + "% 비중" : "기록을 시작해보세요"));

    statGrid.appendChild(stat1);
    statGrid.appendChild(stat2);
    container.appendChild(statGrid);

    // Mood distribution card
    const distCard = el("div", "report-card");
    distCard.appendChild(el("h3", "report-card-title", "감정 분포"));
    const distList = el("div", "dist-list");

    MOODS.forEach(function (mood) {
      const pct = total > 0 ? Math.round((counts[mood.id] / total) * 100) : 0;
      const row = el("div", "dist-row");

      const lbl = el("div", "dist-label");
      lbl.appendChild(el("span", "pebble pebble--xs pebble--" + mood.id));
      lbl.appendChild(document.createTextNode(mood.label));

      const track = el("div", "dist-track");
      const fill = el("div", "dist-fill");
      fill.style.width = pct + "%";
      fill.style.backgroundColor = mood.hex;
      track.appendChild(fill);

      row.appendChild(lbl);
      row.appendChild(track);
      row.appendChild(el("span", "dist-pct", pct + "%"));
      distList.appendChild(row);
    });
    distCard.appendChild(distList);
    container.appendChild(distCard);

    // Tag correlation card
    const tagCard = el("div", "report-card");
    tagCard.appendChild(el("h3", "report-card-title", "태그별 마음 패턴"));

    const tagSummaries = Object.keys(tagMoodCounts)
      .map(function (tag) {
        const moodMap = tagMoodCounts[tag];
        const sum = Object.keys(moodMap).reduce(function (s, id) { return s + moodMap[id]; }, 0);
        const topId = Object.keys(moodMap).reduce(function (a, b) {
          return moodMap[a] >= moodMap[b] ? a : b;
        });
        return { tag: tag, count: sum, mood: MOOD_LOOKUP[topId] };
      })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, 3);

    if (tagSummaries.length > 0) {
      const quote = el("div", "insight-quote");
      quote.appendChild(el("span", "pebble pebble--xs pebble--" + tagSummaries[0].mood.id));
      quote.appendChild(
        document.createTextNode(
          "#" + tagSummaries[0].tag + " 태그가 함께한 날은 주로 '" + tagSummaries[0].mood.label + "' 감정이 많았어요."
        )
      );
      tagCard.appendChild(quote);

      const list = el("div", "insight-pattern-list");
      tagSummaries.forEach(function (item) {
        const row = el("div", "insight-pattern-item");
        row.appendChild(el("strong", "", "#" + item.tag + " · " + item.count + "회"));
        const right = el("span", "");
        right.style.display = "inline-flex";
        right.style.alignItems = "center";
        right.style.gap = "5px";
        right.appendChild(el("span", "pebble pebble--xs pebble--" + item.mood.id));
        right.appendChild(document.createTextNode(item.mood.label + " 우세"));
        row.appendChild(right);
        list.appendChild(row);
      });
      tagCard.appendChild(list);
    } else {
      tagCard.appendChild(el("p", "memory-empty-sub", "태그와 함께 기록하면 나만의 패턴을 찾아드려요."));
    }
    container.appendChild(tagCard);

    // Cycle & mood insight drawer (collapsed by default for privacy)
    if (schedule && schedule.enabled && schedule.latestStart) {
      if (!state.cycle.insightsCycleOpen) {
        const drawerBtn = el("button", "cycle-drawer-btn");
        drawerBtn.type = "button";
        drawerBtn.appendChild(el("span", "cycle-drawer-title", "🌙 내 몸의 리듬 보기"));
        drawerBtn.appendChild(el("span", "cycle-drawer-hint", "탭해서 열기"));
        drawerBtn.addEventListener("click", function () {
          setState(function (prev) {
            return { cycle: Object.assign({}, prev.cycle, { insightsCycleOpen: true }) };
          });
        });
        container.appendChild(drawerBtn);
      } else {
        const cycleCard = el("div", "report-card");
        const head = el("div", "report-card-head");
        head.appendChild(el("h3", "report-card-title", "주기와 마음의 흐름"));
        const hideBtn = el("button", "cycle-settings-link", "접기");
        hideBtn.type = "button";
        hideBtn.addEventListener("click", function () {
          setState(function (prev) {
            return { cycle: Object.assign({}, prev.cycle, { insightsCycleOpen: false }) };
          });
        });
        head.appendChild(hideBtn);
        cycleCard.appendChild(head);

        const grid3 = el("div", "cycle-insight-grid");
        const items = [
          { lbl: "직전 생리일", val: formatMonthDay(schedule.latestStart), color: "var(--cycle-period-ink)" },
          { lbl: "예상 배란일", val: formatMonthDay(schedule.currentOvulation), color: "var(--cycle-ovulation-ink)" },
          { lbl: "다음 예상일", val: formatMonthDay(schedule.nextPeriodStart), color: "var(--cycle-period-ink)" }
        ];
        items.forEach(function (it) {
          const box = el("div", "cycle-insight-item");
          box.appendChild(el("span", "cycle-insight-lbl", it.lbl));
          const val = el("span", "cycle-insight-val", it.val);
          val.style.color = it.color;
          box.appendChild(val);
          grid3.appendChild(box);
        });
        cycleCard.appendChild(grid3);

        const noteText = schedule.daysUntilNextPeriod <= 7 && schedule.daysUntilNextPeriod >= 0
          ? "다음 생리가 " + schedule.daysUntilNextPeriod + "일 남았어요. 컨디션이 예민해질 수 있는 시기니 미리 따뜻한 쉼을 챙겨보세요."
          : "가임기(" + formatMonthDay(schedule.fertileStart) + "~" + formatMonthDay(schedule.fertileEnd) + ")와 감정 변화를 나란히 살펴볼 수 있어요.";
        const cycleQuote = el("div", "insight-quote");
        cycleQuote.style.backgroundColor = "var(--cycle-period-soft)";
        cycleQuote.style.color = "var(--cycle-period-ink)";
        cycleQuote.appendChild(document.createTextNode(noteText));
        cycleCard.appendChild(cycleQuote);

        container.appendChild(cycleCard);
      }
    }
  }

  function renderSheet() {
    const backdrop = document.getElementById("sheetBackdrop");
    const sheet = document.getElementById("checkinSheet");
    const dateLabel = document.getElementById("sheetDateLabel");
    const moodGrid = document.getElementById("sheetMoodGrid");
    const tagGrid = document.getElementById("sheetTagGrid");
    const quickRow = document.getElementById("sheetComfortQuickRow");
    const goodInput = document.getElementById("sheetGoodThingInput");
    const syncCheck = document.getElementById("sheetSyncComfort");
    const cycleWrap = document.getElementById("sheetCycleWrap");
    const periodStartCheck = document.getElementById("sheetPeriodStartCheck");
    const memoInput = document.getElementById("sheetMemoInput");
    const memoCount = document.getElementById("sheetMemoCount");
    const deleteBtn = document.getElementById("sheetDeleteBtn");

    if (!backdrop || !sheet) return;
    backdrop.classList.toggle("is-open", state.sheetOpen);
    sheet.classList.toggle("is-open", state.sheetOpen);

    if (!state.sheetOpen) return;

    dateLabel.textContent = formatKoreanDate(state.sheetDate);
    deleteBtn.hidden = !state.entries[state.sheetDate];

    // Mood choices
    moodGrid.textContent = "";
    MOODS.forEach(function (mood) {
      const btn = el("button", "mood-option" + (state.draft.mood === mood.id ? " is-selected" : ""));
      btn.type = "button";
      btn.appendChild(el("span", "pebble pebble--md pebble--" + mood.id));
      btn.appendChild(el("span", "mood-option-label", mood.label));
      btn.addEventListener("click", function () {
        setState(function (prev) {
          return { draft: Object.assign({}, prev.draft, { mood: mood.id }) };
        });
      });
      moodGrid.appendChild(btn);
    });

    // Tag pills
    tagGrid.textContent = "";
    TAGS.forEach(function (tag) {
      const active = state.draft.tags.indexOf(tag) >= 0;
      const btn = el("button", "tag-pill" + (active ? " is-selected" : ""), "#" + tag);
      btn.type = "button";
      btn.addEventListener("click", function () {
        setState(function (prev) {
          const exists = prev.draft.tags.indexOf(tag) >= 0;
          const nextTags = exists
            ? prev.draft.tags.filter(function (t) { return t !== tag; })
            : prev.draft.tags.concat([tag]);
          return { draft: Object.assign({}, prev.draft, { tags: nextTags }) };
        });
      });
      tagGrid.appendChild(btn);
    });

    // Quick-pick chips from saved comfort tastes
    if (quickRow) {
      quickRow.textContent = "";
      const tastes = state.comforts.filter(function (c) { return c.type === "taste"; });
      tastes.forEach(function (c) {
        const chip = el("button", "comfort-quick-chip", "+ " + c.text);
        chip.type = "button";
        chip.addEventListener("click", function () {
          setState(function (prev) {
            return { draft: Object.assign({}, prev.draft, { goodThing: c.text }) };
          });
        });
        quickRow.appendChild(chip);
      });
      quickRow.hidden = tastes.length === 0;
    }

    if (goodInput && goodInput.value !== state.draft.goodThing) {
      goodInput.value = state.draft.goodThing;
    }
    if (syncCheck) syncCheck.checked = Boolean(state.draft.syncComfort);

    if (cycleWrap) cycleWrap.hidden = !(state.cycle.enabled && state.cycle.peekOpen);
    if (periodStartCheck) periodStartCheck.checked = Boolean(state.draft.isPeriodStart);

    if (memoInput && memoInput.value !== state.draft.memo) {
      memoInput.value = state.draft.memo;
    }
    if (memoCount) memoCount.textContent = state.draft.memo.length + " / 80";
  }

  function getRitualComfortPool() {
    const tastes = state.comforts.filter(function (c) { return c.type === "taste"; });
    return tastes.length > 0 ? tastes : state.comforts;
  }

  function renderRitual() {
    const overlay = document.getElementById("ritualOverlay");
    const pebble = document.getElementById("ritualPebble");
    const title = document.getElementById("ritualTitle");
    const message = document.getElementById("ritualMessage");
    const comfortBox = document.getElementById("ritualComfortBox");
    const comfortText = document.getElementById("ritualComfortText");
    const shuffleBtn = document.getElementById("ritualShuffleBtn");
    if (!overlay) return;

    const open = Boolean(state.ritualMood);
    overlay.classList.toggle("is-open", open);

    if (!open) {
      stopRitualTimer();
      return;
    }

    const mood = MOOD_LOOKUP[state.ritualMood] || MOODS[0];
    pebble.className = "pebble pebble--xl pebble--" + mood.id;
    title.textContent = mood.title;
    message.textContent = mood.message;

    const pool = getRitualComfortPool();
    const shouldShowComfort = HEAVY_MOODS.indexOf(mood.id) >= 0 && pool.length > 0;
    if (comfortBox && comfortText) {
      comfortBox.hidden = !shouldShowComfort;
      if (shouldShowComfort) {
        const picked = pool[state.ritualComfortIndex % pool.length];
        comfortText.textContent = picked.text;
        if (shuffleBtn) shuffleBtn.hidden = pool.length < 2;
      }
    }

    startRitualTimer();
  }

  function renderCycleModal() {
    const backdrop = document.getElementById("cycleModalBackdrop");
    const modal = document.getElementById("cycleModal");
    const optinStep = document.getElementById("cycleStepOptin");
    const configStep = document.getElementById("cycleStepConfig");
    const dateInput = document.getElementById("cycleLastStartInput");
    const cycleLenVal = document.getElementById("cycleLenValue");
    const periodLenVal = document.getElementById("periodLenValue");
    const previewOvu = document.getElementById("previewOvulation");
    const previewNext = document.getElementById("previewNextPeriod");
    if (!backdrop || !modal) return;

    const open = state.cycleModal.open;
    backdrop.classList.toggle("is-open", open);
    modal.classList.toggle("is-open", open);
    if (!open) return;

    const isOptin = state.cycleModal.step === "optin";
    if (optinStep) optinStep.hidden = !isOptin;
    if (configStep) configStep.hidden = isOptin;

    if (!isOptin) {
      const startKey = state.cycleModal.draftLastStart || TODAY_KEY;
      if (dateInput && dateInput.value !== startKey) dateInput.value = startKey;
      if (cycleLenVal) cycleLenVal.textContent = state.cycleModal.draftCycleLength + "일";
      if (periodLenVal) periodLenVal.textContent = state.cycleModal.draftPeriodLength + "일";

      const preview = computeCycleSchedule({
        enabled: true,
        loggedStarts: [startKey],
        cycleLength: state.cycleModal.draftCycleLength,
        periodLength: state.cycleModal.draftPeriodLength
      });
      if (previewOvu) {
        previewOvu.textContent = formatMonthDay(preview.currentOvulation) +
          " (" + formatMonthDay(preview.fertileStart) + "~" + formatMonthDay(preview.fertileEnd) + ")";
      }
      if (previewNext) {
        const dStr = preview.daysUntilNextPeriod === 0
          ? "D-Day"
          : (preview.daysUntilNextPeriod > 0 ? "D-" + preview.daysUntilNextPeriod : "D+" + Math.abs(preview.daysUntilNextPeriod));
        previewNext.textContent = formatMonthDay(preview.nextPeriodStart) + " (" + dStr + ")";
      }
    }
  }

  function render() {
    applyTheme(state.theme);
    const schedule = computeCycleSchedule(state.cycle);
    const isCycleVisible = state.cycle.enabled && state.cycle.peekOpen;
    const visibleSchedule = isCycleVisible ? schedule : { enabled: false };

    // Secret rhythm (🌙) peek button
    const peekBtn = document.getElementById("cyclePeekBtn");
    if (peekBtn) {
      peekBtn.hidden = !(state.cycle.enabled && state.calendarView === "month");
      peekBtn.classList.toggle("is-active", Boolean(state.cycle.peekOpen));
      peekBtn.setAttribute("aria-pressed", String(Boolean(state.cycle.peekOpen)));
    }

    // Tab active state
    document.querySelectorAll(".tab-item").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.tab === state.activeTab);
    });
    document.getElementById("viewCalendar").classList.toggle("is-active", state.activeTab === "calendar");
    document.getElementById("viewComforts").classList.toggle("is-active", state.activeTab === "comforts");
    document.getElementById("viewInsights").classList.toggle("is-active", state.activeTab === "insights");
    document.getElementById("viewSettings").classList.toggle("is-active", state.activeTab === "settings");

    // Calendar view toggle
    document.querySelectorAll("[data-cal-view]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.calView === state.calendarView);
    });
    document.getElementById("monthCard").hidden = state.calendarView !== "month";
    document.getElementById("yearCard").hidden = state.calendarView !== "year";

    // Settings values
    const reminderToggle = document.getElementById("settingReminder");
    const bioToggle = document.getElementById("settingBiometric");
    const cycleToggle = document.getElementById("settingCycleEnabled");
    const cycleSummary = document.getElementById("settingCycleSummary");
    const reminderTimeLabel = document.getElementById("reminderTimeLabel");
    if (reminderToggle) reminderToggle.checked = state.reminderEnabled;
    if (bioToggle) bioToggle.checked = state.biometricEnabled;
    if (cycleToggle) cycleToggle.checked = state.cycle.enabled;
    if (cycleSummary) {
      cycleSummary.textContent = state.cycle.enabled && schedule.latestStart
        ? state.cycle.cycleLength + "일 주기 · 직전 " + formatMonthDay(schedule.latestStart)
        : "꺼짐 (설정에서 언제든 켤 수 있어요)";
    }
    if (reminderTimeLabel) reminderTimeLabel.textContent = REMINDER_TIMES[state.reminderIdx];

    renderCycleSummary(visibleSchedule);
    renderMonthGrid(visibleSchedule);
    renderYearGrid();
    renderDailyCard(visibleSchedule);
    renderComforts();
    renderInsights(schedule);
    renderSheet();
    renderRitual();
    renderCycleModal();
  }

  /* Actions */
  function addComfort() {
    const input = document.getElementById("comfortInput");
    if (!input) return;
    const text = input.value.trim();
    if (!text) {
      showToast("짧게라도 내용을 입력해 주세요");
      input.focus();
      return;
    }
    const newItem = {
      id: "c-" + Date.now(),
      type: state.comfortDraftType,
      text: text,
      date: state.comfortDraftType === "moment" ? TODAY_KEY : "",
      favorite: false
    };
    input.value = "";
    setState(function (prev) {
      return { comforts: [newItem].concat(prev.comforts) };
    });
    showToast(newItem.type === "taste" ? "편안한 취향을 담았어요" : "기분 좋아진 일을 담았어요");
  }

  function toggleComfortFav(id) {
    setState(function (prev) {
      return {
        comforts: prev.comforts.map(function (item) {
          return item.id === id ? Object.assign({}, item, { favorite: !item.favorite }) : item;
        })
      };
    });
  }

  function deleteComfort(id) {
    setState(function (prev) {
      return {
        comforts: prev.comforts.filter(function (item) { return item.id !== id; })
      };
    });
    showToast("보관함에서 삭제했어요");
  }

  function togglePeriodStart(dateKey) {
    setState(function (prev) {
      const exists = prev.cycle.loggedStarts.indexOf(dateKey) >= 0;
      const nextStarts = exists
        ? prev.cycle.loggedStarts.filter(function (d) { return d !== dateKey; })
        : prev.cycle.loggedStarts.concat([dateKey]).sort();
      return {
        cycle: Object.assign({}, prev.cycle, { enabled: true, loggedStarts: nextStarts })
      };
    });
    const isNowStart = state.cycle.loggedStarts.indexOf(dateKey) >= 0;
    showToast(isNowStart ? formatMonthDay(dateKey) + " 생리 시작일로 기록했어요" : "생리 시작일 기록을 해제했어요");
  }

  function openCycleModal(step) {
    const starts = state.cycle.loggedStarts.slice().sort();
    const latest = starts.length > 0 ? starts[starts.length - 1] : "2026-12-02";
    setState({
      cycleModal: {
        open: true,
        step: step || "optin",
        draftLastStart: latest,
        draftCycleLength: state.cycle.cycleLength,
        draftPeriodLength: state.cycle.periodLength
      }
    });
  }

  function closeCycleModal() {
    setState(function (prev) {
      return { cycleModal: Object.assign({}, prev.cycleModal, { open: false }) };
    });
  }

  function saveCycleConfig() {
    const startKey = state.cycleModal.draftLastStart;
    if (!startKey || !/^\d{4}-\d{2}-\d{2}$/.test(startKey)) {
      showToast("직전 생리 시작일을 선택해 주세요");
      return;
    }
    setState(function (prev) {
      const otherStarts = prev.cycle.loggedStarts.filter(function (d) { return d !== startKey; });
      const nextStarts = otherStarts.concat([startKey]).sort();
      return {
        cycle: {
          enabled: true,
          peekOpen: true,
          insightsCycleOpen: prev.cycle.insightsCycleOpen,
          loggedStarts: nextStarts,
          cycleLength: prev.cycleModal.draftCycleLength,
          periodLength: prev.cycleModal.draftPeriodLength
        },
        cycleModal: Object.assign({}, prev.cycleModal, { open: false })
      };
    });
    showToast("달력에 반영했어요 · 상단 🌙 버튼으로 언제든 숨길 수 있어요");
  }

  function openCheckinSheet(dateKey) {
    const existing = state.entries[dateKey];
    const isStart = state.cycle.loggedStarts.indexOf(dateKey) >= 0;
    const draft = existing
      ? {
          mood: existing.mood,
          tags: existing.tags.slice(),
          goodThing: existing.goodThing || "",
          syncComfort: true,
          memo: existing.memo || "",
          isPeriodStart: isStart
        }
      : { mood: "calm", tags: [], goodThing: "", syncComfort: true, memo: "", isPeriodStart: isStart };
    setState({ sheetOpen: true, sheetDate: dateKey, selectedDate: dateKey, draft: draft });
  }

  function closeCheckinSheet() {
    setState({ sheetOpen: false });
  }

  function saveCheckin() {
    const memo = state.draft.memo.trim();
    const goodThing = (state.draft.goodThing || "").trim();
    const newEntry = {
      mood: state.draft.mood,
      tags: state.draft.tags.slice(),
      goodThing: goodThing,
      memo: memo
    };
    const nextEntries = Object.assign({}, state.entries);
    nextEntries[state.sheetDate] = newEntry;

    let nextComforts = state.comforts;
    if (goodThing && state.draft.syncComfort) {
      const exists = state.comforts.some(function (c) {
        return c.text.trim() === goodThing;
      });
      if (!exists) {
        nextComforts = [{
          id: "c-" + Date.now(),
          type: "moment",
          text: goodThing,
          date: state.sheetDate,
          favorite: false
        }].concat(state.comforts);
      }
    }

    const favPoolIndex = nextComforts
      .filter(function (c) { return c.type === "taste"; })
      .findIndex(function (c) { return c.favorite; });

    let nextCycle = state.cycle;
    if (state.cycle.enabled) {
      const currentlyStart = state.cycle.loggedStarts.indexOf(state.sheetDate) >= 0;
      if (state.draft.isPeriodStart && !currentlyStart) {
        nextCycle = Object.assign({}, state.cycle, {
          loggedStarts: state.cycle.loggedStarts.concat([state.sheetDate]).sort()
        });
      } else if (!state.draft.isPeriodStart && currentlyStart) {
        nextCycle = Object.assign({}, state.cycle, {
          loggedStarts: state.cycle.loggedStarts.filter(function (d) { return d !== state.sheetDate; })
        });
      }
    }

    setState({
      entries: nextEntries,
      comforts: nextComforts,
      cycle: nextCycle,
      selectedDate: state.sheetDate,
      sheetOpen: false,
      ritualMood: newEntry.mood,
      ritualComfortIndex: favPoolIndex >= 0 ? favPoolIndex : 0
    });
  }

  function deleteCheckin() {
    const nextEntries = Object.assign({}, state.entries);
    delete nextEntries[state.sheetDate];
    setState({ entries: nextEntries, sheetOpen: false });
    showToast("기록을 삭제했어요");
  }

  function shiftMonth(delta) {
    let nextYear = state.year;
    let nextMonth = state.month + delta;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    const maxDay = new Date(nextYear, nextMonth, 0).getDate();
    const currentDay = parseDateKey(state.selectedDate).day;
    const clampedDay = Math.min(currentDay, maxDay);
    setState({
      year: nextYear,
      month: nextMonth,
      selectedDate: formatDateKey(nextYear, nextMonth, clampedDay)
    });
  }

  /* Design System Section Rendering */
  function renderColorSystem() {
    const root = document.getElementById("colorSystemRoot");
    if (!root) return;
    root.textContent = "";

    COLOR_GROUPS.forEach(function (group) {
      const section = el("div", "palette-group");
      const head = el("div", "palette-group-head");
      head.appendChild(el("h3", "palette-group-title", group.title));
      head.appendChild(el("span", "palette-group-note", group.note));
      section.appendChild(head);

      const grid = el("div", "swatch-grid");
      group.items.forEach(function (item) {
        const card = el("button", "swatch-card");
        card.type = "button";
        card.setAttribute("data-copy", item.hex);
        card.setAttribute("aria-label", item.name + " " + item.hex + " 복사");

        const colorBlock = el("div", "swatch-color");
        colorBlock.style.backgroundColor = item.hex;
        const hint = el("span", "swatch-copy-hint", "복사");
        colorBlock.appendChild(hint);

        const meta = el("div", "swatch-meta");
        const nameRow = el("div", "swatch-name");
        nameRow.appendChild(el("span", "", item.name));
        nameRow.appendChild(el("span", "swatch-hex", item.hex));
        meta.appendChild(nameRow);
        meta.appendChild(el("span", "swatch-token", item.token));
        meta.appendChild(el("span", "swatch-role", item.role));

        card.appendChild(colorBlock);
        card.appendChild(meta);
        card.addEventListener("click", function () {
          copyToClipboard(item.hex);
        });
        grid.appendChild(card);
      });

      section.appendChild(grid);
      root.appendChild(section);
    });
  }

  function renderComponentDemos() {
    // Interactive mood pebble demo row
    const moodRow = document.getElementById("componentMoodRow");
    if (moodRow) {
      let selectedDemoMood = "calm";
      function paintMoodDemo() {
        moodRow.textContent = "";
        MOODS.forEach(function (mood) {
          const item = el("button", "pebble-demo-item" + (selectedDemoMood === mood.id ? " is-selected" : ""));
          item.type = "button";
          item.appendChild(el("span", "pebble pebble--md pebble--" + mood.id));
          item.appendChild(el("span", "pebble-demo-name", mood.label));
          item.addEventListener("click", function () {
            selectedDemoMood = mood.id;
            paintMoodDemo();
          });
          moodRow.appendChild(item);
        });
      }
      paintMoodDemo();
    }

    // Interactive tag pill demo row
    const tagRow = document.getElementById("componentTagRow");
    if (tagRow) {
      let selectedTags = ["휴식", "산책"];
      function paintTagDemo() {
        tagRow.textContent = "";
        TAGS.forEach(function (tag) {
          const active = selectedTags.indexOf(tag) >= 0;
          const btn = el("button", "tag-pill" + (active ? " is-selected" : ""), "#" + tag);
          btn.type = "button";
          btn.addEventListener("click", function () {
            if (selectedTags.indexOf(tag) >= 0) {
              selectedTags = selectedTags.filter(function (t) { return t !== tag; });
            } else {
              selectedTags = selectedTags.concat([tag]);
            }
            paintTagDemo();
          });
          tagRow.appendChild(btn);
        });
      }
      paintTagDemo();
    }

    // Interactive segmented control demo
    const segDemo = document.getElementById("componentSegDemo");
    if (segDemo) {
      segDemo.querySelectorAll("[data-demo-seg]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          segDemo.querySelectorAll("[data-demo-seg]").forEach(function (other) {
            other.classList.toggle("is-active", other === btn);
          });
        });
      });
    }

    // Interactive favorite star demo in Comforts Component Library card
    const demoStar = document.getElementById("componentComfortDemoStar");
    if (demoStar) {
      demoStar.addEventListener("click", function () {
        const nextFav = !demoStar.classList.contains("is-fav");
        demoStar.classList.toggle("is-fav", nextFav);
        const svg = demoStar.querySelector("svg");
        if (svg) svg.setAttribute("fill", nextFav ? "currentColor" : "none");
      });
    }

    // Interactive Secret Rhythm (🌙) peek demo in Cycle Component Library card
    const demoPeekBtn = document.getElementById("componentPeekDemoBtn");
    const demoPeekLabel = document.getElementById("componentPeekDemoLabel");
    if (demoPeekBtn && demoPeekLabel) {
      demoPeekBtn.addEventListener("click", function () {
        const nextActive = !demoPeekBtn.classList.contains("is-active");
        demoPeekBtn.classList.toggle("is-active", nextActive);
        demoPeekBtn.setAttribute("aria-pressed", String(nextActive));
        demoPeekLabel.textContent = nextActive ? "탭: 리듬 표시" : "평소: 숨김";
      });
    }
  }

  /* Event Binding */
  function bindEvents() {
    document.getElementById("themeToggleBtn").addEventListener("click", function () {
      setState(function (prev) {
        return { theme: prev.theme === "light" ? "dark" : "light" };
      });
    });

    document.getElementById("settingDarkMode").addEventListener("change", function (e) {
      setState({ theme: e.target.checked ? "dark" : "light" });
    });

    document.querySelectorAll(".tab-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setState({ activeTab: btn.dataset.tab });
      });
    });

    document.querySelectorAll("[data-cal-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setState({ calendarView: btn.dataset.calView });
      });
    });

    document.getElementById("prevMonthBtn").addEventListener("click", function () { shiftMonth(-1); });
    document.getElementById("nextMonthBtn").addEventListener("click", function () { shiftMonth(1); });

    document.getElementById("fabCheckinBtn").addEventListener("click", function () {
      openCheckinSheet(TODAY_KEY);
    });

    document.getElementById("sheetBackdrop").addEventListener("click", closeCheckinSheet);
    document.getElementById("sheetCloseBtn").addEventListener("click", closeCheckinSheet);
    document.getElementById("sheetSaveBtn").addEventListener("click", saveCheckin);
    document.getElementById("sheetDeleteBtn").addEventListener("click", deleteCheckin);

    document.getElementById("sheetMemoInput").addEventListener("input", function (e) {
      const val = e.target.value;
      const countEl = document.getElementById("sheetMemoCount");
      if (countEl) countEl.textContent = val.length + " / 80";
      state = Object.assign({}, state, {
        draft: Object.assign({}, state.draft, { memo: val })
      });
    });

    document.getElementById("sheetGoodThingInput").addEventListener("input", function (e) {
      const val = e.target.value;
      state = Object.assign({}, state, {
        draft: Object.assign({}, state.draft, { goodThing: val })
      });
    });

    document.getElementById("sheetSyncComfort").addEventListener("change", function (e) {
      state = Object.assign({}, state, {
        draft: Object.assign({}, state.draft, { syncComfort: e.target.checked })
      });
    });

    document.getElementById("sheetPeriodStartCheck").addEventListener("change", function (e) {
      state = Object.assign({}, state, {
        draft: Object.assign({}, state.draft, { isPeriodStart: e.target.checked })
      });
    });

    // Cycle Onboarding & Config Modal Events
    document.getElementById("cyclePeekBtn").addEventListener("click", function () {
      const nextOpen = !state.cycle.peekOpen;
      setState(function (prev) {
        return { cycle: Object.assign({}, prev.cycle, { peekOpen: nextOpen }) };
      });
      showToast(nextOpen ? "내 몸의 리듬을 표시했어요" : "감정 달력만 깔끔하게 표시해요");
    });

    document.getElementById("settingCycleEnabled").addEventListener("change", function (e) {
      const checked = e.target.checked;
      setState(function (prev) {
        return {
          cycle: Object.assign({}, prev.cycle, {
            enabled: checked,
            peekOpen: false,
            insightsCycleOpen: checked ? prev.cycle.insightsCycleOpen : false
          })
        };
      });
      showToast(checked ? "월경 주기 기능을 켰어요 · 달력 상단 🌙 버튼으로 확인하세요" : "월경 주기 표시를 숨겼어요");
    });
    document.getElementById("openCycleSetupBtn").addEventListener("click", function () { openCycleModal("config"); });
    document.getElementById("openOnboardingBtn").addEventListener("click", function () { openCycleModal("optin"); });
    document.getElementById("launchOnboardingGuideBtn").addEventListener("click", function () { openCycleModal("optin"); });

    document.getElementById("cycleModalBackdrop").addEventListener("click", closeCycleModal);
    document.getElementById("cycleModalCloseBtn").addEventListener("click", closeCycleModal);
    document.getElementById("cycleConfigCloseBtn").addEventListener("click", closeCycleModal);

    document.getElementById("optinYesBtn").addEventListener("click", function () {
      setState(function (prev) {
        return { cycleModal: Object.assign({}, prev.cycleModal, { step: "config" }) };
      });
    });
    document.getElementById("optinNoBtn").addEventListener("click", function () {
      setState(function (prev) {
        return {
          cycle: Object.assign({}, prev.cycle, { enabled: false }),
          cycleModal: Object.assign({}, prev.cycleModal, { open: false })
        };
      });
      showToast("감정 달력만 깔끔하게 표시할게요");
    });
    document.getElementById("cycleBackBtn").addEventListener("click", function () {
      setState(function (prev) {
        return { cycleModal: Object.assign({}, prev.cycleModal, { step: "optin" }) };
      });
    });
    document.getElementById("cycleLastStartInput").addEventListener("change", function (e) {
      const val = e.target.value;
      if (!val) return;
      setState(function (prev) {
        return { cycleModal: Object.assign({}, prev.cycleModal, { draftLastStart: val }) };
      });
    });
    document.getElementById("cycleLenMinus").addEventListener("click", function () {
      setState(function (prev) {
        return {
          cycleModal: Object.assign({}, prev.cycleModal, {
            draftCycleLength: Math.max(21, prev.cycleModal.draftCycleLength - 1)
          })
        };
      });
    });
    document.getElementById("cycleLenPlus").addEventListener("click", function () {
      setState(function (prev) {
        return {
          cycleModal: Object.assign({}, prev.cycleModal, {
            draftCycleLength: Math.min(45, prev.cycleModal.draftCycleLength + 1)
          })
        };
      });
    });
    document.getElementById("periodLenMinus").addEventListener("click", function () {
      setState(function (prev) {
        return {
          cycleModal: Object.assign({}, prev.cycleModal, {
            draftPeriodLength: Math.max(2, prev.cycleModal.draftPeriodLength - 1)
          })
        };
      });
    });
    document.getElementById("periodLenPlus").addEventListener("click", function () {
      setState(function (prev) {
        return {
          cycleModal: Object.assign({}, prev.cycleModal, {
            draftPeriodLength: Math.min(10, prev.cycleModal.draftPeriodLength + 1)
          })
        };
      });
    });
    document.getElementById("cycleSaveBtn").addEventListener("click", saveCycleConfig);

    document.querySelectorAll("[data-comfort-type]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setState({ comfortDraftType: btn.dataset.comfortType });
      });
    });

    document.querySelectorAll("[data-comfort-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setState({ comfortFilter: btn.dataset.comfortFilter });
      });
    });

    document.getElementById("comfortAddBtn").addEventListener("click", addComfort);
    document.getElementById("comfortInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        addComfort();
      }
    });

    document.getElementById("ritualShuffleBtn").addEventListener("click", function () {
      const pool = getRitualComfortPool();
      if (pool.length < 2) return;
      setState(function (prev) {
        return { ritualComfortIndex: (prev.ritualComfortIndex + 1) % pool.length };
      });
    });

    document.getElementById("ritualCloseBtn").addEventListener("click", function () {
      setState({ ritualMood: null });
    });

    document.getElementById("settingReminder").addEventListener("change", function (e) {
      setState({ reminderEnabled: e.target.checked });
      showToast(e.target.checked ? "저녁 마음 알림을 켰어요" : "알림을 잠시 껐어요");
    });

    document.getElementById("settingBiometric").addEventListener("change", function (e) {
      setState({ biometricEnabled: e.target.checked });
      showToast(e.target.checked ? "Face ID 잠금이 활성화됐어요" : "Face ID 잠금을 해제했어요");
    });

    document.getElementById("reminderTimeBtn").addEventListener("click", function () {
      setState(function (prev) {
        return { reminderIdx: (prev.reminderIdx + 1) % REMINDER_TIMES.length };
      });
      showToast("알림 시간이 " + REMINDER_TIMES[state.reminderIdx] + "로 변경됐어요");
    });

    document.getElementById("exportJsonBtn").addEventListener("click", function () {
      const entryCount = Object.keys(state.entries).length;
      const comfortCount = state.comforts.length;
      showToast("JSON 백업 미리보기 (기록 " + entryCount + "건 · 취향/좋은 일 " + comfortCount + "건)");
    });

    document.getElementById("resetDemoBtn").addEventListener("click", function () {
      setState({
        year: 2026,
        month: 12,
        selectedDate: TODAY_KEY,
        entries: createInitialEntries(),
        comforts: createInitialComforts(),
        cycle: createDefaultCycleState(),
        comfortDraftType: "taste",
        comfortFilter: "all",
        activeTab: "calendar",
        calendarView: "month"
      });
      showToast("목업 데이터를 처음 상태로 되돌렸어요");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (state.cycleModal.open) closeCycleModal();
        else if (state.ritualMood) setState({ ritualMood: null });
        else if (state.sheetOpen) closeCheckinSheet();
      }
    });
  }

  /* Init */
  renderLegend(document.getElementById("calLegend"));
  renderLegend(document.getElementById("yearLegend"));
  renderColorSystem();
  renderComponentDemos();
  bindEvents();
  render();
})();
