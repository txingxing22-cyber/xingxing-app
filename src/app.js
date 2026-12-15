(function () {
  "use strict";

  const STORE_KEY = "xingxing_pretty_app_v2";
  const LEGACY_KEY = "xingxing_pretty_app_v1";
  const STICKERS = window.STICKERS_DATA || { big: [], small: [] };
  const CATALOG = window.APP_CATALOG;

  // 体型分层（保证主页三只伙伴同框时保留真实大中小犬体型差，绝不等大排排站）
  const LARGE_DOGS = new Set(["dog_01", "dog_06", "dog_10", "dog_12", "dog_16", "dog_19", "dog_29"]);
  const MEDIUM_DOGS = new Set(["dog_02", "dog_05", "dog_08", "dog_09", "dog_11", "dog_15", "dog_24", "dog_25", "dog_27", "dog_28"]);

  const ASSET_VER = "v=25";
  function verUrl(p) {
    if (!p) return "assets/icon-192.png";
    return p.includes("?") ? p : `${p}?${ASSET_VER}`;
  }

  // 专门独立绘制的 6 枚胖乎乎大头小狗头像导航（完整下巴与蝴蝶结，绝不从全身照截头）
  const NAV_ICONS = {
    home: `<img class="nav-puppy-head" src="assets/nav_heads/nav_home.webp?${ASSET_VER}" alt="主页" />`,
    work: `<img class="nav-puppy-head" src="assets/nav_heads/nav_work.webp?${ASSET_VER}" alt="工作" />`,
    sport: `<img class="nav-puppy-head" src="assets/nav_heads/nav_sport.webp?${ASSET_VER}" alt="运动" />`,
    beauty: `<img class="nav-puppy-head" src="assets/nav_heads/nav_beauty.webp?${ASSET_VER}" alt="变美" />`,
    makeup: `<img class="nav-puppy-head" src="assets/nav_heads/nav_makeup.webp?${ASSET_VER}" alt="化妆" />`,
    puppy: `<img class="nav-puppy-head" src="assets/nav_heads/nav_puppy.webp?${ASSET_VER}" alt="贴纸" />`
  };

  const DEMO_WISHES_TO_STRIP = new Set([
    "去做一次舒服的专业修眉定型",
    "买一支超适合干皮的心仪口红",
    "周末安心看一部喜欢的电影"
  ]);

  function pad2(n) { return String(n).padStart(2, "0"); }
  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function nowTimeStr() {
    const d = new Date();
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function daysBetween(d1Str, d2Str) {
    if (!d1Str || !d2Str) return null;
    const a = new Date(d1Str + "T00:00:00");
    const b = new Date(d2Str + "T00:00:00");
    return Math.round((b - a) / 86400000);
  }
  function addDaysStr(dStr, offset) {
    const d = new Date(dStr + "T00:00:00");
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function formatShortDate(dStr) {
    const d = new Date(dStr + "T00:00:00");
    const wk = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()];
    return `${d.getMonth() + 1}/${d.getDate()} ${wk}`;
  }

  function defaultState() {
    const t = todayStr();
    const mInit = {}, mCurr = {}, mGoal = {};
    CATALOG.measurementDefs.forEach((m) => {
      mInit[m.id] = m.defaultInit;
      mCurr[m.id] = m.defaultCurr;
      mGoal[m.id] = m.defaultGoal;
    });
    return {
      activeTab: "home", // "home" | "work" | "sport" | "beauty" | "makeup" | "food" | "puppy"
      // 三套极繁风格自由来回切换 ("s1": 粉绿刺绣雕花, "s3": 可可波点活页手账, "s4": 草莓竖蕾丝荷叶边绘本)
      styleId: "s1",
      fontMode: "glow", // "slender" | "glow" | "hand"
      stickerToneMode: "matched", // "matched" (自动随三套风格换高定调色) | "orig" (原版色)

      companionId: "dog_14",
      homeTrioIds: ["dog_01", "dog_14", "dog_07"], // 初始三只同框伙伴
      unlockedDogs: ["dog_01", "dog_14", "dog_07"],

      // 共用一份贴纸与伙伴总账本（切任何风格100%互通不清空！）
      drawsAvailable: 1,
      totalSmallDraws: 0,
      roundSmallIds: [], // 当前5朵花瓣凹槽里点亮的本轮小物贴纸ID（最多5张）
      smallOwned: {},
      bigUnlocked: ["BIG-23"],
      bigMilestoneTotal: 0, // 累计集满5朵花瓣的轮数（即使22张大贴纸全亮后仍无限累加，保证许愿架永久可兑现！）
      pawsAvailable: 0,
      pawsTotal: 0,
      dupStreak: 0, // 连续抽重计数（满3次保底第4次必出未拥有稀有/闪耀/隐藏新款）
      homeDrawerOpen: false, // 主页右上角/下拉展开小狗伙伴花房状态

      // 留空自填许愿架（绝不预填！由星星亲自写）
      wishes: [], // [{ id, text, createdAt }]
      wishCostBigCount: 3, // 每累计点亮几张新大贴纸可兑现1次心愿（不消耗原贴纸）
      wishesRedeemedCount: 0,
      wishesRedeemedHistory: [], // [{ text, date }]

      dayDate: t,
      curfewTime: "22:00",
      workLocked: false,
      workTasks: [
        { id: "wt_1", title: "完成今天最核心的一项工作项目", hours: 2, done: false }
      ],
      workChangeLogs: [],
      rewardedToday: { work: false, sport: false, beauty: false, makeup: false, food: false },

      sleepMode: "record",
      sleepTarget: "23:00",
      pendingBedTime: null,
      sleepLogs: [],

      wall100Days: [],
      todayMicros: {},
      todayBreathDone: false,
      todayHipDone: false,
      todayMainWorkout: null,
      barreDoneDays: {},
      bodyProfile: { height: 171, weight: 54, mInit, mCurr, mGoal },

      sanda: { active: false, totalLessons: 20, usedLessons: 0, logs: [] },
      gym: { active: false, customCards: [] },

      skinSensitiveToday: false,
      todayBeautyChecks: {
        amFace: false, pmFace: false, sesame10g: false, comb5min: false,
        vitB: false, vitC: false, vitD3K2: false, glowJuice: false, chestCare: false
      },
      maskIntervalDays: 3,
      acidIntervalDays: 7,
      hairRemovalGraduated: false,
      lastDates: {
        mask: null, guasha: null, lotion: null, acid: null,
        milkbath: null, hairRemoval: null, browTrim: null
      },
      lotionBowlCount: 0,
      lotionBowlTotalWeeks: 0,

      hairCycle: {
        drugName: "酮康唑",
        drugStartDate: "2026-12-04",
        drugUsedCount: 3,
        anchorDate: "2026-12-14",
        anchorStepIdx: 6,
        doneDates: { "2026-12-14": "玻尿酸" }
      },

      glowJuiceConfig: { active: false },
      chestConfig: { active: false, title: "胸部皮肤轻柔保湿 / 挺拔胸廓跟练", url: "" },
      guashaConfig: { url: "", title: "" },
      customCourseUrls: {},
      photoCounts: {},

      browMasterImg: null,
      makeupDone: {},
      makeupFollowList: [
        { id: "mf_1", title: "姜乘澜 · 14分钟日常全妆拆解", url: "https://www.bilibili.com/video/BV1hk5k6yE1z/", count: 0 }
      ],

      food: {
        active: false,
        kcalMin: 1650,
        kcalMax: 1850,
        proteinGoal: 80,
        todayItems: [],
        shoppingList: [
          { id: "sh_1", name: "原切牛排 / 鸡胸肉 / 虾仁", done: false },
          { id: "sh_2", name: "鸡蛋 & 纯牛奶", done: false },
          { id: "sh_3", name: "深色绿叶菜 & 小番茄", done: false }
        ]
      },

      // 纯粹记录、不绑贴纸的个人金钱与店铺成本账本舱
      money: {
        hideAmounts: false,
        debtSeeded: true,
        investBudgetGoal: 10000,
        monthlyEarnGoal: 5000,
        monthlySalaryGoal: 6000,
        salaryGoalSet6k: true,
        debtPlatforms: [
          { id: "pf_meituan", name: "美团", initialAmount: 0, remainingAmount: 0, monthlyPlan: 0, dueDay: null },
          { id: "pf_huabei",  name: "花呗", initialAmount: 0, remainingAmount: 0, monthlyPlan: 0, dueDay: null },
          { id: "pf_fangxin", name: "放心借", initialAmount: 0, remainingAmount: 0, monthlyPlan: 0, dueDay: null },
          { id: "pf_douyin",  name: "抖音月付", initialAmount: 0, remainingAmount: 0, monthlyPlan: 0, dueDay: null }
        ],
        records: []
      }
    };
  }

  const DEFAULT_FOUR_PLATFORMS = [
    { id: "pf_meituan", name: "美团", initialAmount: 0, remainingAmount: 0, monthlyPlan: 0, dueDay: null },
    { id: "pf_huabei",  name: "花呗", initialAmount: 0, remainingAmount: 0, monthlyPlan: 0, dueDay: null },
    { id: "pf_fangxin", name: "放心借", initialAmount: 0, remainingAmount: 0, monthlyPlan: 0, dueDay: null },
    { id: "pf_douyin",  name: "抖音月付", initialAmount: 0, remainingAmount: 0, monthlyPlan: 0, dueDay: null }
  ];

  const EXPENSE_CATS = ["日常吃喝", "变美与穿搭", "固定生活费", "开心体验", "其他随手花"];
  const INVEST_CATS = ["打样/拿货", "包装/耗材", "视觉/拍图", "运营/工具", "其他店铺本钱"];
  const EARN_CATS = ["店铺出单回款", "私域/定制收款", "其他赚钱进账"];
  const SALARY_CATS = ["基本工资", "绩效/奖金", "固定补贴"];

  let selectedExpenseCat = EXPENSE_CATS[0];
  let selectedInvestCat = INVEST_CATS[0];
  let selectedEarnCat = EARN_CATS[0];
  let selectedSalaryCat = SALARY_CATS[0];
  let moneyLedgerFilter = "all"; // "all" | "expense" | "repay" | "invest" | "earn" | "salary"
  let debtSubBarsOpen = false;   // 点击「还账总长条」展开/收起底下的美团、花呗、放心借、抖音月付四根长条

  let activeTimerInterval = null;
  let localHipVideoUrl = null;
  let localGuashaVideoUrl = null;
  let puppySubTab = "series"; // "series" (小物主题收藏册) | "companions" (独立单犬陪伴角色) | "big" (独立多犬剧场与盛装大贴纸)
  let expandedSeriesName = null;
  let seriesFlatMode = false; // 书架内可选平铺速查
  let sportSubZone = "today"; // "today" | "barre14" | "measure" | "dormant"
  let sportWallOpen = false;  // 百格墙默认收拢为精致进度条，点开看完整100格，绝不堵住首屏
  let beautySubZone = "daily"; // "daily" | "cycle" | "hair"
  let makeupSubZone = "lessons"; // "lessons" | "brow"
  let state = loadState();

  let ghActiveWing = 1; // 1 | 2 | 3
  let ghOverviewMode = false; // true = 一屏并排看三连全景长卷

  // 法式水晶玫瑰玻璃花房 · 原生手绘三连全景画卷（严格遵循真实大中小犬体型差 + 伙伴与场景真实互动，绝非贴纸拼贴！）
  const GLASSHOUSE_WINGS = [
    {
      wing: 1,
      title: "左卷 · 下午茶丝绒花厅",
      sketch: "assets/style_lab/gh_wing1_sketch.webp?v=20",
      color: "assets/style_lab/gh_wing1_color.webp?v=20",
      dogs: [
        { id: "dog_03", x: 12.2, y: 74.0, rx: 6.2, ry: 11.5, act: "钻在玫瑰藤篮里和伯恩山碰鼻子" },
        { id: "dog_01", x: 22.8, y: 73.5, rx: 8.6, ry: 15.8, act: "大体型卧守青瓷茶壶温柔低头互动" },
        { id: "dog_17", x: 33.6, y: 79.8, rx: 7.4, ry: 10.5, act: "从蕾丝桌布下钻出拨弄毛线球" },
        { id: "dog_08", x: 46.2, y: 77.5, rx: 7.2, ry: 10.5, act: "趴在粉缎软垫上抱骨瓷杯闻花茶" },
        { id: "dog_14", x: 46.8, y: 57.5, rx: 6.2, ry: 12.2, act: "踩着丝绒脚凳搭爪闻草莓马卡龙塔" },
        { id: "dog_10", x: 56.4, y: 58.5, rx: 7.4, ry: 17.2, act: "大金毛嘴叼丝带心愿信封递给小柯基" },
        { id: "dog_24", x: 63.4, y: 65.8, rx: 5.8, ry: 12.8, act: "短腿站立伸双爪够金毛递来的信封" },
        { id: "dog_29", x: 75.5, y: 80.5, rx: 12.8, ry: 14.5, act: "巨型蓬松大白熊卧在花毯当温柔靠垫" },
        { id: "dog_30", x: 76.8, y: 69.0, rx: 5.4, ry: 8.8,  act: "迷你身形窝在大白熊背上亲昵蹭耳" },
        { id: "dog_05", x: 84.8, y: 60.5, rx: 6.8, ry: 13.8, act: "系薄荷领结趴在贵妃榻翻开火漆手账" }
      ]
    },
    {
      wing: 2,
      title: "中卷 · 玫瑰喷泉阳光庭",
      sketch: "assets/style_lab/gh_wing2_sketch.webp?v=20",
      color: "assets/style_lab/gh_wing2_color.webp?v=20",
      dogs: [
        { id: "dog_02", x: 16.8, y: 61.5, rx: 7.2, ry: 11.8, act: "压低前身嘴叼带露玫瑰枝递给喜乐蒂" },
        { id: "dog_25", x: 25.8, y: 61.5, rx: 6.2, ry: 11.5, act: "抬起前爪温柔轻碰边牧送来的玫瑰" },
        { id: "dog_19", x: 18.2, y: 83.0, rx: 8.2, ry: 14.2, act: "戴金铃铛红丝带守着青瓷黑芝麻点心罐" },
        { id: "dog_09", x: 29.4, y: 84.8, rx: 6.4, ry: 11.2, act: "凑在小土松旁把小鼻子伸进罐口闻香" },
        { id: "dog_16", x: 35.8, y: 61.2, rx: 7.6, ry: 13.5, act: "大型微笑萨摩耶站在喷泉阶上看小比熊" },
        { id: "dog_20", x: 40.8, y: 73.2, rx: 5.6, ry: 10.5, act: "小棉花糖比熊扒着喷泉沿拍玫瑰水花" },
        { id: "dog_06", x: 65.0, y: 77.0, rx: 9.8, ry: 14.8, act: "毛茸茸大古牧趴在花砖旁守着水彩盘" },
        { id: "dog_18", x: 78.0, y: 83.5, rx: 6.2, ry: 12.2, act: "挂着粉色复古小相机站在花阶上取景" },
        { id: "dog_15", x: 73.5, y: 61.8, rx: 6.8, ry: 11.2, act: "修长灵缇轻盈跃起追逐花间蝴蝶" },
        { id: "dog_12", x: 84.6, y: 56.5, rx: 7.4, ry: 15.5, act: "高挑阿富汗猎犬在玫瑰拱门下轻嗅花枝" }
      ]
    },
    {
      wing: 3,
      title: "右卷 · 芭蕾落地镜梳妆廊",
      sketch: "assets/style_lab/gh_wing3_sketch.webp?v=20",
      color: "assets/style_lab/gh_wing3_color.webp?v=20",
      dogs: [
        { id: "dog_28", x: 15.6, y: 54.5, rx: 6.6, ry: 12.2, act: "趴在粉丝绒沙发上拨开鎏金八音首饰盒" },
        { id: "dog_27", x: 27.6, y: 55.5, rx: 6.8, ry: 11.5, act: "小绵羊贝灵顿嘴叼真丝眼罩依偎同伴" },
        { id: "dog_07", x: 21.8, y: 80.5, rx: 6.2, ry: 11.5, act: "迷你奶金约克夏趴在绒垫按着天鹅腮红" },
        { id: "dog_04", x: 31.2, y: 79.5, rx: 6.0, ry: 11.2, act: "丝缎马尔济斯嘴叼珍珠小梳子陪约克夏" },
        { id: "dog_26", x: 42.2, y: 72.0, rx: 6.4, ry: 11.5, act: "扎粉蝴蝶结在矮几旁爪按粉晶心形刮痧板" },
        { id: "dog_22", x: 53.5, y: 52.5, rx: 6.2, ry: 12.2, act: "大耳羽蝴蝶犬扶着小狗芭蕾把杆优雅拉伸" },
        { id: "dog_11", x: 60.6, y: 60.8, rx: 5.8, ry: 12.0, act: "敦实小法斗歪头扶着鎏金雕花小手镜" },
        { id: "dog_21", x: 71.5, y: 61.0, rx: 7.4, ry: 14.2, act: "站在拱顶芭蕾落地镜前轻碰镜中自己" },
        { id: "dog_23", x: 76.0, y: 87.2, rx: 6.8, ry: 9.5,  act: "迷你小博美躺在地毯上抱大丝绒粉扑打滚" },
        { id: "dog_13", x: 88.6, y: 71.5, rx: 7.4, ry: 12.2, act: "戴刺绣蕾丝睡帽抱星星枕头甜睡" }
      ]
    }
  ];

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, base, parsed);
      merged.bodyProfile = Object.assign({}, base.bodyProfile, parsed.bodyProfile || {});
      merged.hairCycle = Object.assign({}, base.hairCycle, parsed.hairCycle || {});
      merged.lastDates = Object.assign({}, base.lastDates, parsed.lastDates || {});
      merged.food = Object.assign({}, base.food, parsed.food || {});
      merged.sanda = Object.assign({}, base.sanda, parsed.sanda || {});
      merged.gym = Object.assign({}, base.gym, parsed.gym || {});
      merged.guashaConfig = Object.assign({}, base.guashaConfig, parsed.guashaConfig || {});
      merged.customCourseUrls = Object.assign({}, base.customCourseUrls, parsed.customCourseUrls || {});
      merged.photoCounts = Object.assign({}, base.photoCounts, parsed.photoCounts || {});
      merged.money = Object.assign({}, base.money, parsed.money || {});
      if (!Array.isArray(merged.money.debtPlatforms)) merged.money.debtPlatforms = [];
      if (!parsed.money || (!parsed.money.debtSeeded && merged.money.debtPlatforms.length === 0)) {
        merged.money.debtPlatforms = DEFAULT_FOUR_PLATFORMS.map((x) => Object.assign({}, x));
        merged.money.debtSeeded = true;
      }
      if (!Array.isArray(merged.money.records)) merged.money.records = [];
      if (!merged.money.salaryGoalSet6k) {
        if (!parsed.money || !parsed.money.monthlySalaryGoal || parsed.money.monthlySalaryGoal === 8000) {
          merged.money.monthlySalaryGoal = 6000;
        }
        merged.money.salaryGoalSet6k = true;
      }

      if (!["series", "companions", "big"].includes(puppySubTab)) puppySubTab = "series";
      // 过滤已退役或改归独立陪伴名录的旧单犬大贴纸ID，保证剧场大贴纸计数准确
      const validBigSet = new Set((STICKERS.big || []).map((b) => b.id));
      if (Array.isArray(merged.bigUnlocked)) {
        merged.bigUnlocked = merged.bigUnlocked.filter((id) => validBigSet.has(id));
        if (merged.bigUnlocked.length === 0 && STICKERS.big.length > 0) {
          merged.bigUnlocked = [STICKERS.big[0].id];
        }
      }
      if (!["s1", "s3", "s4"].includes(merged.styleId)) merged.styleId = "s1";
      if (!Array.isArray(merged.homeTrioIds) || merged.homeTrioIds.length === 0) {
        merged.homeTrioIds = ["dog_01", "dog_14", "dog_07"];
      }

      // 迁移清理旧版硬编码预填心愿，100%把许愿栏留空交给用户自己填
      if (Array.isArray(merged.wishes)) {
        merged.wishes = merged.wishes
          .map((w) => (typeof w === "string" ? (DEMO_WISHES_TO_STRIP.has(w) ? null : { id: "w_" + Math.random().toString(36).slice(2, 7), text: w }) : w))
          .filter(Boolean);
      } else {
        merged.wishes = [];
      }

      const t = todayStr();
      if (merged.dayDate !== t) {
        merged.dayDate = t;
        merged.workLocked = false;
        merged.workTasks = (merged.workTasks || []).filter((x) => !x.done);
        merged.workChangeLogs = [];
        merged.rewardedToday = { work: false, sport: false, beauty: false, makeup: false, food: false };
        merged.todayMicros = {};
        merged.todayBreathDone = false;
        merged.todayHipDone = false;
        merged.todayMainWorkout = null;
        merged.skinSensitiveToday = false;
        merged.todayBeautyChecks = Object.assign({}, base.todayBeautyChecks);
        merged.food.todayItems = [];
      }
      return merged;
    } catch (e) {
      return base;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast("存储空间接近上限，建议导出一次备份存档");
    }
  }

  // 一账三皮：同一套150张贴纸库存，自动随当前选中的极繁风格切换对应高定调色（也可一键切回原色）
  function stickerSrc(rawPath) {
    if (!rawPath) return "assets/icon-192.png";
    if (state.stickerToneMode === "orig") return verUrl(rawPath);
    const folder = state.styleId === "s3" ? "stickers_s3" : (state.styleId === "s4" ? "stickers_s4" : "stickers_s1");
    return verUrl(rawPath.replace("assets/stickers/", `assets/${folder}/`));
  }

  function applyBodyThemeClasses() {
    document.body.className = `style-${state.styleId} font-${state.fontMode}`;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", state.styleId === "s3" ? "#785d52" : (state.styleId === "s4" ? "#f9d8e4" : "#dfece6"));
    }
  }

  function getTimeGreeting() {
    const h = new Date().getHours();
    if (h < 12) return "早上好，星星";
    if (h < 18) return "下午好，星星";
    return "晚上好，星星";
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(window._prettyToastTimer);
    window._prettyToastTimer = setTimeout(() => {
      el.style.display = "none";
    }, 3400);
  }

  function grantDraw(pillarKey, label) {
    if (state.rewardedToday[pillarKey]) return;
    state.rewardedToday[pillarKey] = true;
    state.drawsAvailable += 1;
    saveState();
    showToast(`✦ ${label}达成！获得 1 次抽小物贴纸机会`);
  }

  function getCompanion(dogId) {
    const targetId = dogId || state.companionId;
    const c = CATALOG.companions.find((x) => x.id === targetId) || CATALOG.companions[1];
    const big = c.bigId ? STICKERS.big.find((b) => b.id === c.bigId) : null;
    const rawImg = c.img || (big ? big.img : "assets/icon-192.png");
    return { companion: c, img: stickerSrc(rawImg) };
  }

  // 还原原版工作台设计：小狗正卡在线段正中间（top: 50%），像滑块一样推着身后的进度条一步步走向右端终点碗/勋章，绝不悬空漂浮！
  function renderPuppyProgressBar(pct, opts) {
    const o = opts || {};
    const clamped = Math.max(0, Math.min(100, Math.round(pct || 0)));
    const { companion, img } = getCompanion();
    const wrapCls = o.compact ? "puppy-walk-wrap compact" : "puppy-walk-wrap";
    const trackCls = o.tone === "debt" ? "puppy-walk-track debt-track" : "puppy-walk-track";
    const fillCls = o.tone ? `puppy-walk-fill tone-${o.tone}` : "puppy-walk-fill";
    const bowlImg = verUrl("assets/stickers_couture/small/CS-17.webp");
    return `
      <div class="${wrapCls}" title="${companion.name}正推着进度走到 ${clamped}%">
        <div class="${trackCls}">
          <div class="${fillCls}" style="width:${clamped}%;"></div>
          <span class="puppy-step-dot" style="left:33.3%;"></span>
          <span class="puppy-step-dot" style="left:66.6%;"></span>
          <span class="puppy-walker-node ${clamped >= 100 ? "at-goal" : ""}" style="left:${clamped}%;">
            <img class="puppy-walker-dog" src="${img}" alt="${companion.name}" />
          </span>
        </div>
        <span class="puppy-walk-goal ${clamped >= 100 ? "reached" : ""}" title="${clamped >= 100 ? "已抵达终点！" : "终点小食碗"}">
          <img src="${bowlImg}" alt="终点" class="puppy-goal-bowl" />
        </span>
      </div>
    `;
  }

  function getCourseUrl(item) {
    if (!item) return "#";
    const custom = state.customCourseUrls && state.customCourseUrls[item.id];
    return (custom && custom.trim()) ? custom.trim() : item.url;
  }

  function bindCourseUrlEditors(root) {
    root.querySelectorAll("[data-edit-course-url]").forEach((btn) => {
      btn.onclick = () => {
        const cid = btn.getAttribute("data-edit-course-url");
        const cname = btn.getAttribute("data-course-name") || "这节课";
        const defUrl = btn.getAttribute("data-default-url") || "";
        const cur = (state.customCourseUrls && state.customCourseUrls[cid]) || defUrl;
        const next = window.prompt(`可粘贴你自己最喜欢的《${cname}》单视频直达链接（清空则恢复内置直达视频）：`, cur);
        if (next === null) return;
        state.customCourseUrls = state.customCourseUrls || {};
        if (!next.trim() || next.trim() === defUrl) {
          delete state.customCourseUrls[cid];
          showToast("已恢复内置单视频直达课");
        } else {
          state.customCourseUrls[cid] = next.trim();
          showToast("已换上你自选的课程直达链接！");
        }
        saveState();
        renderAll();
      };
    });
  }

  // ==================== 二级隐私保护「蜕变对比相册」（主界面零照片外露 · 点开按钮才进入二级私密空间） ====================
  const LOCK_SVG = `<svg class="priv-lock-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;

  function renderPrivPhotoBtn(albumId, title, guideTip, labelPrefix, unitWord) {
    const cnt = (state.photoCounts && state.photoCounts[albumId]) || 0;
    const prefix = labelPrefix || "蜕变记录";
    const unit = unitWord || "天";
    return `<button type="button" class="btn-priv-photo ${cnt > 0 ? "has-records" : ""}" data-priv-album="${escapeHtml(albumId)}" data-priv-title="${escapeHtml(title)}" data-priv-tip="${escapeHtml(guideTip || "建议同光源、同角度记录，一眼看清每一天的真实变化")}" title="隐私保护：点开下一层级才显示照片">${LOCK_SVG}<span>${escapeHtml(prefix)}${cnt > 0 ? ` · ${cnt}${unit}` : ""}</span></button>`;
  }

  function bindPrivPhotoButtons(root) {
    root.querySelectorAll("[data-priv-album]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const aid = btn.getAttribute("data-priv-album");
        const title = btn.getAttribute("data-priv-title") || "私密蜕变对比记录";
        const tip = btn.getAttribute("data-priv-tip") || "";
        openPrivateAlbumModal(aid, title, tip);
      };
    });
  }

  let privFitContainMode = false;
  async function openPrivateAlbumModal(albumId, title, guideTip, selLeftIdx, selRightIdx) {
    if (!window.PhotoVault) return showToast("本地私密相册模块加载中");
    const entries = await window.PhotoVault.listAlbum(albumId);
    state.photoCounts = state.photoCounts || {};
    state.photoCounts[albumId] = entries.length;
    saveState();

    const leftIdx = (typeof selLeftIdx === "number" && entries[selLeftIdx]) ? selLeftIdx : 0;
    const rightIdx = (typeof selRightIdx === "number" && entries[selRightIdx]) ? selRightIdx : Math.max(0, entries.length - 1);
    const leftEntry = entries[leftIdx] || null;
    const rightEntry = entries[rightIdx] || null;
    const spanDays = (leftEntry && rightEntry) ? Math.abs(daysBetween(leftEntry.date, rightEntry.date) || 0) : 0;

    const root = document.getElementById("modalRoot");
    root.style.display = "block";
    root.innerHTML = `
      <div class="modal-backdrop" id="modalBg">
        <div class="modal-card" style="max-width:650px;padding:20px 18px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;">
            <div>
              <span class="badge badge-mint" style="margin-bottom:4px;">🔒 二级私密空间 · 关掉即隐藏 · 仅存本机不上传</span>
              <h3 style="font-family:var(--title-font);margin:3px 0 3px;font-size:19px;">${escapeHtml(title)}</h3>
              <div style="font-size:12px;color:var(--text-muted);line-height:1.45;">机位建议：${escapeHtml(guideTip)}</div>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" id="btnClosePrivModal">收起上锁</button>
          </div>

          <!-- 上传今日（或补录某天）打卡照 -->
          <div style="background:var(--hero-bg);border:1.5px solid var(--border);border-radius:16px;padding:11px 12px;margin-bottom:12px;">
            <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
              <input type="date" id="inpPrivDate" class="input" style="padding:5px 8px;font-size:12px;" value="${todayStr()}" />
              <input type="text" id="inpPrivNote" class="input" style="flex:1;min-width:140px;padding:5px 9px;font-size:12px;" placeholder="记一句今天第 ${entries.length + 1} 次拍的感受（可留空）..." />
              <label class="btn btn-sm btn-primary" style="cursor:pointer;flex-shrink:0;">
                ＋ 拍 / 存入第 ${entries.length + 1} 张记录照
                <input type="file" id="inpPrivFiles" accept="image/*" multiple style="display:none;" />
              </label>
            </div>
          </div>

          ${entries.length === 0 ? `
            <div class="wish-blank-frame" style="padding:26px 16px;margin-bottom:4px;">
              <div style="font-family:var(--title-font);font-size:16px;margin-bottom:5px;">✦ 还没有存入第 1 天的起点照 ✦</div>
              <div style="font-size:12.5px;color:var(--text-muted);max-width:420px;margin:0 auto;line-height:1.55;">
                不管练多少天，点上方「＋ 拍 / 存入第 1 张记录照」拍下今天的样子；以后每天或每次练完再拍，这里就会自动排成「第 1 天 vs 最新一天」并排对比台，主页面上绝不露出一张照片。
              </div>
            </div>
          ` : entries.length === 1 ? `
            <div class="priv-compare-box" style="max-width:320px;margin:0 auto 12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
                <span class="badge badge-pink">第 1 次起点基准 · ${escapeHtml(entries[0].date)}</span>
                <button type="button" class="btn btn-sm btn-ghost" style="padding:2px 7px;font-size:11px;" id="btnTogglePrivFit">${privFitContainMode ? "铺满框" : "看完整原图"}</button>
              </div>
              <div class="priv-photo-stage ${privFitContainMode ? "fit-contain" : ""}">
                <img src="${entries[0].imgDataUrl}" alt="第1天起点照" data-zoom-priv="${entries[0].id}" />
              </div>
              ${entries[0].note ? `<div style="font-size:12px;color:var(--text);">${escapeHtml(entries[0].note)}</div>` : ""}
              <div style="font-size:11.5px;color:var(--mint);font-weight:600;">✦ 起点已定格！下次练完再存第 2 张，自动开启左右前后对比台</div>
            </div>
          ` : `
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
              <span style="font-size:12.5px;font-weight:600;color:var(--primary-deep);">
                ✦ 前后蜕变并排比对（累计已记录 ${entries.length} 张 · 相隔 ${spanDays} 天）
              </span>
              <button type="button" class="btn btn-sm btn-ghost" style="padding:2px 9px;font-size:11.5px;" id="btnTogglePrivFit">
                ${privFitContainMode ? "切换齐高铺满比对" : "切换完整不裁切原图"}
              </button>
            </div>
            <div class="priv-compare-grid">
              <div class="priv-compare-box">
                <select id="selPrivLeft" class="select" style="width:100%;padding:4px 7px;font-size:12px;">
                  ${entries.map((en, i) => `<option value="${i}" ${i === leftIdx ? "selected" : ""}>对比左：第 ${i + 1} 次 (${en.date})</option>`).join("")}
                </select>
                <div class="priv-photo-stage ${privFitContainMode ? "fit-contain" : ""}">
                  <img src="${leftEntry.imgDataUrl}" alt="对比左图" data-zoom-priv="${leftEntry.id}" />
                </div>
                <div style="font-size:11.5px;color:var(--text-muted);min-height:17px;">${escapeHtml(leftEntry.note || `第 ${leftIdx + 1} 次打卡定格`)}</div>
              </div>

              <div class="priv-compare-box" style="border-color:var(--primary);">
                <select id="selPrivRight" class="select" style="width:100%;padding:4px 7px;font-size:12px;">
                  ${entries.map((en, i) => `<option value="${i}" ${i === rightIdx ? "selected" : ""}>对比右：第 ${i + 1} 次 (${en.date})</option>`).join("")}
                </select>
                <div class="priv-photo-stage ${privFitContainMode ? "fit-contain" : ""}">
                  <img src="${rightEntry.imgDataUrl}" alt="对比右图" data-zoom-priv="${rightEntry.id}" />
                </div>
                <div style="font-size:11.5px;color:var(--primary-deep);font-weight:600;min-height:17px;">${escapeHtml(rightEntry.note || `第 ${rightIdx + 1} 次最新状态`)}</div>
              </div>
            </div>
          `}

          ${entries.length > 0 ? `
            <div style="margin-top:8px;padding-top:9px;border-top:1px dashed var(--border);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                <span style="font-size:12.5px;font-weight:600;">连续每日记录轨迹（点任意一天放入右框对比，点备注可修改）：</span>
                <span style="font-size:11px;color:var(--text-muted);">共 ${entries.length} 张</span>
              </div>
              <div class="priv-day-rail">
                ${entries.map((en, i) => `
                  <div class="priv-day-card ${i === rightIdx ? "active-sel" : ""}" data-pick-priv-day="${i}">
                    <img src="${en.imgDataUrl}" alt="第${i + 1}次" />
                    <div style="font-size:11.5px;font-weight:700;color:var(--primary-deep);">第 ${i + 1} 次</div>
                    <div style="font-size:10.5px;color:var(--text-muted);">${escapeHtml(en.date.slice(5))}</div>
                    ${en.note ? `<div style="font-size:10px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;" title="${escapeHtml(en.note)}">${escapeHtml(en.note)}</div>` : ""}
                    <div style="display:flex;justify-content:center;gap:4px;margin-top:4px;">
                      <button type="button" class="btn btn-sm btn-ghost" style="padding:1px 5px;font-size:10px;" data-edit-priv="${en.id}">注</button>
                      <button type="button" class="btn btn-sm btn-ghost" style="padding:1px 5px;font-size:10px;color:var(--danger);" data-del-priv="${en.id}">删</button>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    `;

    const closeAndRefresh = () => {
      closeModal();
      renderAll();
    };
    document.getElementById("btnClosePrivModal").onclick = closeAndRefresh;
    document.getElementById("modalBg").onclick = (e) => {
      if (e.target.id === "modalBg") closeAndRefresh();
    };

    const btnFit = document.getElementById("btnTogglePrivFit");
    if (btnFit) {
      btnFit.onclick = () => {
        privFitContainMode = !privFitContainMode;
        openPrivateAlbumModal(albumId, title, guideTip, leftIdx, rightIdx);
      };
    }

    const selL = document.getElementById("selPrivLeft");
    const selR = document.getElementById("selPrivRight");
    if (selL && selR) {
      selL.onchange = () => openPrivateAlbumModal(albumId, title, guideTip, parseInt(selL.value, 10), parseInt(selR.value, 10));
      selR.onchange = () => openPrivateAlbumModal(albumId, title, guideTip, parseInt(selL.value, 10), parseInt(selR.value, 10));
    }

    const inpFiles = document.getElementById("inpPrivFiles");
    if (inpFiles) {
      inpFiles.onchange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const dt = (document.getElementById("inpPrivDate").value || todayStr()).trim();
        const nt = (document.getElementById("inpPrivNote").value || "").trim();
        for (const f of files) {
          const dataUrl = await window.PhotoVault.compressImageFile(f, 1280, 0.85);
          const r = await window.PhotoVault.addEntry({ albumId, date: dt, note: nt, imgDataUrl: dataUrl });
          state.photoCounts[albumId] = r.count;
        }
        saveState();
        showToast(`🔒 已私密存入 ${files.length} 张记录照（仅本机可见）`);
        openPrivateAlbumModal(albumId, title, guideTip);
      };
    }

    root.querySelectorAll("[data-pick-priv-day]").forEach((card) => {
      card.onclick = (e) => {
        if (e.target.closest("button")) return;
        const idx = parseInt(card.getAttribute("data-pick-priv-day"), 10);
        openPrivateAlbumModal(albumId, title, guideTip, leftIdx, idx);
      };
    });

    root.querySelectorAll("[data-edit-priv]").forEach((btn) => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-edit-priv");
        const target = entries.find((x) => x.id === id);
        if (!target) return;
        const nextNote = window.prompt(`修改这张照片（${target.date}）的一句话感受备注：`, target.note || "");
        if (nextNote === null) return;
        await window.PhotoVault.updateEntryMeta(id, { note: nextNote });
        openPrivateAlbumModal(albumId, title, guideTip, leftIdx, rightIdx);
      };
    });

    root.querySelectorAll("[data-del-priv]").forEach((btn) => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-del-priv");
        if (!window.confirm("确定要从本机私密相册里移除这张照片吗？")) return;
        const nextCnt = await window.PhotoVault.deleteEntry(id, albumId);
        state.photoCounts[albumId] = nextCnt;
        saveState();
        openPrivateAlbumModal(albumId, title, guideTip);
      };
    });

    root.querySelectorAll("[data-zoom-priv]").forEach((imgEl) => {
      imgEl.onclick = () => {
        const id = imgEl.getAttribute("data-zoom-priv");
        const idx = entries.findIndex((x) => x.id === id);
        const en = entries[idx];
        if (!en) return;
        openModal(`
          <div style="text-align:center;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="badge badge-pink">第 ${idx + 1} 次 · ${escapeHtml(en.date)}</span>
              <button type="button" class="btn btn-sm btn-soft" id="btnBackToPrivAlbum">← 返回对比台</button>
            </div>
            <img src="${en.imgDataUrl}" alt="高清大图" style="max-width:100%;max-height:72vh;border-radius:16px;object-fit:contain;" />
            ${en.note ? `<div style="font-size:13px;margin-top:8px;color:var(--text);">${escapeHtml(en.note)}</div>` : ""}
          </div>
        `);
        const backBtn = document.getElementById("btnBackToPrivAlbum");
        if (backBtn) backBtn.onclick = () => openPrivateAlbumModal(albumId, title, guideTip, leftIdx, rightIdx);
      };
    });
  }

  function renderGlasshouseStageHtml(isZoomModal) {
    const total = CATALOG.companions.length;
    const litCnt = state.unlockedDogs.length;
    const allLit = litCnt >= total;
    const uid = isZoomModal ? "zoom" : "home";
    const viewportId = isZoomModal ? "ghViewportZoom" : "ghViewportHome";
    const overview = isZoomModal ? ghOverviewMode : ghOverviewMode;

    return `
      <div class="gh-wing-bar">
        <div class="gh-wing-pills">
          ${GLASSHOUSE_WINGS.map((w) => {
            const wLit = w.dogs.filter((d) => state.unlockedDogs.includes(d.id)).length;
            return `<button type="button" class="gh-wing-pill ${!overview && ghActiveWing === w.wing ? "active" : ""}" data-gh-wing="${w.wing}" data-gh-vp="${viewportId}">${w.title} (${wLit}/10)</button>`;
          }).join("")}
        </div>
        <button type="button" class="btn btn-sm btn-ghost" style="padding:3px 9px;font-size:11.5px;" data-toggle-gh-overview="1">
          ${overview ? "切回单厅精看" : "三连全景同屏"}
        </button>
      </div>

      <div class="gh-scroll-viewport ${overview ? "panorama-overview" : ""}" id="${viewportId}">
        ${GLASSHOUSE_WINGS.map((w) => {
          const maskId = `ghMask_${uid}_${w.wing}`;
          const gradId = `ghGrad_${uid}_${w.wing}`;
          return `
            <div class="gh-wing-panel" data-wing-idx="${w.wing}">
              <!-- 底层：明亮柔和的法式奶油淡褐铅笔手稿（绝无灰黑暗影！） -->
              <img class="gh-sketch-layer" src="${w.sketch}" alt="${w.title}线稿" />
              <!-- 顶层：原生手绘全彩水彩画作（仅在已点亮的小狗位置如阳光水彩般羽化晕开，30只全满时整座花房全彩绽放） -->
              <svg class="gh-color-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <radialGradient id="${gradId}" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
                    <stop offset="64%" stop-color="#ffffff" stop-opacity="0.98" />
                    <stop offset="84%" stop-color="#ffffff" stop-opacity="0.55" />
                    <stop offset="100%" stop-color="#000000" stop-opacity="0" />
                  </radialGradient>
                  <mask id="${maskId}">
                    <rect x="0" y="0" width="100" height="100" fill="${allLit ? "#ffffff" : "#000000"}" />
                    ${!allLit ? w.dogs.filter((d) => state.unlockedDogs.includes(d.id)).map((d) =>
                      `<ellipse cx="${d.x}" cy="${d.y}" rx="${(d.rx * 1.18).toFixed(2)}" ry="${(d.ry * 1.18).toFixed(2)}" fill="url(#${gradId})" />`
                    ).join("") : ""}
                  </mask>
                </defs>
                <image href="${w.color}" x="0" y="0" width="100" height="100" preserveAspectRatio="none" mask="url(#${maskId})" />
              </svg>
              <!-- 30只真实体型互动小狗热点 -->
              ${w.dogs.map((d) => {
                const comp = CATALOG.companions.find((c) => c.id === d.id);
                const unlocked = state.unlockedDogs.includes(d.id);
                const inTrio = state.homeTrioIds.includes(d.id);
                const nm = comp ? comp.name : "小狗";
                return `
                  <div
                    class="gh-hotspot ${unlocked ? "lit" : "unlit"} ${inTrio ? "in-trio" : ""}"
                    style="left:${d.x}%;top:${d.y}%;width:${(d.rx * 1.9).toFixed(1)}%;height:${(d.ry * 1.85).toFixed(1)}%;"
                    data-gh-dog="${d.id}"
                    data-gh-lit="${unlocked ? "1" : "0"}"
                    data-gh-act="${escapeHtml(d.act)}"
                    title="${unlocked ? `${nm}：${d.act}（点击换它陪你走进度条）` : `待点亮线稿小狗（正在${d.act}）`}"
                  >
                    ${unlocked ? `<span class="gh-hotspot-tag">${nm}</span>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function getCurfewTimeStr() {
    const raw = (state && typeof state.curfewTime === "string" && /^\d{1,2}:\d{2}$/.test(state.curfewTime.trim()))
      ? state.curfewTime.trim()
      : "22:00";
    const parts = raw.split(":");
    const ph = parseInt(parts[0], 10);
    const pm = parseInt(parts[1], 10);
    const hh = Math.max(0, Math.min(23, isNaN(ph) ? 22 : ph));
    const mm = Math.max(0, Math.min(59, isNaN(pm) ? 0 : pm));
    return `${pad2(hh)}:${pad2(mm)}`;
  }

  function getCurfewInfo() {
    const timeStr = getCurfewTimeStr();
    const parts = timeStr.split(":");
    const hh = parseInt(parts[0], 10);
    const mm = parseInt(parts[1], 10);
    const now = new Date();
    const curfew = new Date();
    curfew.setHours(hh, mm, 0, 0);
    // 若设在凌晨 00:00~04:59，白天和晚上（05:00之后）代表「今夜跨零点收工」，不误判为已过线
    if (hh < 5 && now.getHours() >= 5) {
      curfew.setDate(curfew.getDate() + 1);
    }
    const diffMs = curfew - now;
    if (diffMs <= 0) {
      return {
        timeStr,
        isPast22: true,
        hoursLeft: 0,
        text: `已过 ${timeStr} 养颜收工线 · 停工护肤养发`
      };
    }
    const totalMin = Math.floor(diffMs / 60000);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return {
      timeStr,
      isPast22: false,
      hoursLeft: +(diffMs / 3600000).toFixed(1),
      text: `距 ${timeStr} 收工还剩 ${h}小时${m}分`
    };
  }

  function openCurfewEditModal() {
    const cur = getCurfewTimeStr();
    const presets = ["21:00", "21:30", "22:00", "22:30", "23:00", "23:30", "00:00", "01:00"];
    openModal(`
      <h3 style="font-family:var(--title-font);margin:0 0 6px;font-size:19px;">✦ 调整每日养颜收工时间</h3>
      <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 12px;">随时按你现阶段的作息节奏调整收工拉闸线（即使设到凌晨 00:00 / 01:00 也会自动按今夜跨零点倒计时）：</p>
      <div class="cat-chip-row" style="margin-top:0;">
        ${presets.map((p) => `
          <button type="button" class="cat-chip ${cur === p ? "active" : ""}" data-curfew-preset="${p}">${p}</button>
        `).join("")}
      </div>
      <div style="margin-top:10px;">
        <label style="font-size:12px;color:var(--text-muted);">或者自由选择任意时间：</label>
        <input type="time" id="inpCustomCurfew" class="input" style="width:100%;margin-top:4px;font-size:15px;" value="${cur}" />
      </div>
      <div style="display:flex;gap:8px;margin-top:15px;">
        <button type="button" class="btn btn-primary" style="flex:1;" id="btnSaveCurfewTime">✓ 保存收工时间</button>
        <button type="button" class="btn btn-ghost" onclick="window._closeModal()">取消</button>
      </div>
    `);
    const root = document.getElementById("modalRoot");
    root.querySelectorAll("[data-curfew-preset]").forEach((b) => {
      b.onclick = () => {
        const v = b.getAttribute("data-curfew-preset");
        document.getElementById("inpCustomCurfew").value = v;
        root.querySelectorAll("[data-curfew-preset]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
      };
    });
    document.getElementById("btnSaveCurfewTime").onclick = () => {
      const val = (document.getElementById("inpCustomCurfew").value || "22:00").trim();
      state.curfewTime = val;
      saveState();
      closeModal();
      showToast(`已将每日收工时间调整为 ${getCurfewTimeStr()}`);
      checkWorkCompletionReward();
      renderAll();
    };
  }

  // ==================== 顶部极繁问候与三风格实时切换台 ====================
  function renderHeader() {
    applyBodyThemeClasses();
    const { companion, img } = getCompanion();
    const curfew = getCurfewInfo();
    const header = document.getElementById("topHeader");

    const fontLabelMap = { glow: "字风：古典微光宋", slender: "字风：修长细衬线", hand: "字风：清透钢笔字" };
    const toneLabel = state.stickerToneMode === "matched" ? "贴纸：随风格高定调色" : "贴纸：原版配色";

    header.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div class="greeting-block" id="btnPickCompanion" style="flex:1;min-width:0;" title="点击更换陪伴小狗">
          <img class="companion-avatar" src="${img}" alt="${companion.name}" style="width:58px;height:58px;border-radius:18px;" />
          <div style="min-width:0;">
            <div class="greeting-title" style="font-size:21px;letter-spacing:0.1em;">
              <span>${getTimeGreeting()}</span>
            </div>
            <div class="greeting-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${companion.name}陪你 · 每步已自动保存</div>
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-ghost" style="flex-shrink:0;padding:5px 10px;font-size:11.5px;" id="btnBackupModal" title="平时自动保存无需点击，仅换手机备份时用">换机备份</button>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:7px;margin-top:10px;">
        <div class="curfew-pill ${curfew.isPast22 ? "late" : ""}" id="btnEditCurfewTop" style="cursor:pointer;flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;" title="点击修改每日收工时间">${curfew.text} ✎</div>
        <button type="button" class="btn btn-sm btn-soft" style="flex-shrink:0;white-space:nowrap;" id="btnGoDrawTop">✦ 可抽 ${state.drawsAvailable} · 爪爪 ${state.pawsAvailable}</button>
      </div>

      <!-- 三款极繁风格自由来回切换（单行工整对齐 · 共用同一份贴纸与打卡账本！） -->
      <div class="style-switcher-bar">
        <div class="style-three-grid">
          <button type="button" class="style-pill-btn ${state.styleId === "s1" ? "active" : ""}" data-set-style="s1">
            樱花薄荷宫廷
            <span class="style-pill-sub">粉绿均匀刺绣</span>
          </button>
          <button type="button" class="style-pill-btn ${state.styleId === "s3" ? "active" : ""}" data-set-style="s3">
            可可波点手账
            <span class="style-pill-sub">活页蕾丝别针</span>
          </button>
          <button type="button" class="style-pill-btn ${state.styleId === "s4" ? "active" : ""}" data-set-style="s4">
            草莓芭蕾绘本
            <span class="style-pill-sub">竖条芭蕾纱裙</span>
          </button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:2px;">
          <button type="button" class="btn btn-sm btn-ghost" style="padding:5px 6px;font-size:11.5px;width:100%;white-space:nowrap;" id="btnCycleFont">${fontLabelMap[state.fontMode]}</button>
          <button type="button" class="btn btn-sm btn-ghost" style="padding:5px 6px;font-size:11.5px;width:100%;white-space:nowrap;" id="btnToggleStickerTone">${toneLabel}</button>
        </div>
      </div>
    `;

    document.getElementById("btnPickCompanion").onclick = openCompanionPicker;
    document.getElementById("btnEditCurfewTop").onclick = openCurfewEditModal;
    document.getElementById("btnGoDrawTop").onclick = () => switchTab("puppy");
    document.getElementById("btnBackupModal").onclick = openBackupModal;

    header.querySelectorAll("[data-set-style]").forEach((btn) => {
      btn.onclick = () => {
        state.styleId = btn.getAttribute("data-set-style");
        saveState();
        renderAll();
      };
    });

    document.getElementById("btnCycleFont").onclick = () => {
      const order = ["glow", "slender", "hand"];
      state.fontMode = order[(order.indexOf(state.fontMode) + 1) % order.length];
      saveState();
      renderAll();
    };

    document.getElementById("btnToggleStickerTone").onclick = () => {
      state.stickerToneMode = state.stickerToneMode === "matched" ? "orig" : "matched";
      saveState();
      renderAll();
    };
  }

  function renderNav() {
    const tabs = [
      { id: "home", ico: NAV_ICONS.home, label: "主页" },
      { id: "work", ico: NAV_ICONS.work, label: "工作" },
      { id: "sport", ico: NAV_ICONS.sport, label: "运动" },
      { id: "beauty", ico: NAV_ICONS.beauty, label: "变美" },
      { id: "makeup", ico: NAV_ICONS.makeup, label: "化妆" },
      { id: "puppy", ico: NAV_ICONS.puppy, label: "贴纸", badge: state.drawsAvailable + state.pawsAvailable }
    ];
    const nav = document.getElementById("bottomNav");
    nav.innerHTML = `
      <div class="bottom-nav-inner">
        ${tabs.map((t) => `
          <button type="button" class="nav-btn ${(state.activeTab === t.id || (t.id === "home" && (state.activeTab === "food" || state.activeTab === "money"))) ? "active" : ""}" data-tab="${t.id}">
            <span class="nav-medallion">
              ${t.ico}
              ${t.badge > 0 ? `
                <span class="nav-paw-cameo" title="有 ${t.badge} 次待抽取/点亮惊喜">
                  <img class="nav-paw-cameo-img" src="assets/nav_heads/badge_paw_cameo.webp?v=20" alt="" aria-hidden="true" />
                  <span class="nav-paw-num ${t.badge >= 10 ? "is-double" : ""}">${t.badge}</span>
                </span>
              ` : ""}
            </span>
            <span class="nav-label-pill">${t.label}</span>
          </button>
        `).join("")}
      </div>
    `;
    nav.querySelectorAll("button[data-tab]").forEach((b) => {
      b.onclick = () => switchTab(b.getAttribute("data-tab"));
    });
  }

  function switchTab(tabId) {
    state.activeTab = tabId;
    saveState();
    renderAll();
    const shell = document.querySelector(".app-shell");
    if (shell) shell.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== 1. 主页（三只伙伴共享舞台 · 四大块拿贴纸总览 · 睡眠记录 · 吃饭冷启动舱入口） ====================
  function renderHome(container) {
    const trioIds = state.homeTrioIds.filter((id) => state.unlockedDogs.includes(id));
    const displayTrio = trioIds.length > 0 ? trioIds.slice(0, 3) : ["dog_01", "dog_14", "dog_07"];
    // 把体型最大的放中间形成守护三角构图（遵循三只伙伴组合规则）
    const sortedTrio = displayTrio.slice().sort((a, b) => {
      const rank = (id) => (LARGE_DOGS.has(id) ? 3 : (MEDIUM_DOGS.has(id) ? 2 : 1));
      return rank(a) - rank(b);
    });
    if (sortedTrio.length === 3) {
      const biggest = sortedTrio.pop();
      sortedTrio.splice(1, 0, biggest);
    }

    const doneWorkCnt = (state.workTasks || []).filter((t) => t.done).length;
    const totalWorkCnt = (state.workTasks || []).length;
    const unrevealedDogs = CATALOG.companions.filter((c) => !state.unlockedDogs.includes(c.id));
    const pillarsLitCount = ["work", "sport", "beauty", "makeup"].filter((k) => state.rewardedToday[k]).length;
    const leadComp = getCompanion(sortedTrio[0] || state.companionId).companion;
    const ownedSmallIds = Object.keys(state.smallOwned || {}).filter((k) => (state.smallOwned[k] || 0) > 0);
    const stageKeepsakeImgs = ownedSmallIds.slice(-2).map((sid) => {
      const found = STICKERS.small.find((s) => s.id === sid);
      return found ? stickerSrc(found.img) : null;
    }).filter(Boolean);
    if (stageKeepsakeImgs.length === 0) {
      stageKeepsakeImgs.push(verUrl("assets/stickers_couture/small/CS-11.webp"), verUrl("assets/stickers_couture/small/CS-05.webp"));
    } else if (stageKeepsakeImgs.length === 1) {
      stageKeepsakeImgs.push(verUrl("assets/stickers_couture/small/CS-11.webp"));
    }
    const ms = computeMoneyStats();

    container.innerHTML = `
      <!-- 主页顶部：法式阳光玫瑰花窗与花毯陪伴舞台 + 右上角「换今天的伙伴 · 3/3」+ 下拉展开「小狗伙伴花房」 -->
      <section class="card" id="homeHeroCard">
        <div class="card-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>今天的伙伴 · <span class="serif-num">${displayTrio.length} / 3</span><i class="sparkle">✦</i></h2>
            <p class="card-desc">点右上角或往下拉花毯舞台，即可打开伙伴花房抽取新小狗角色、最多带 3 只伙伴同坐阳光花毯（已解锁 ${state.unlockedDogs.length}/${CATALOG.companions.length} 种）</p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btnTopRightDrawer">
            换伙伴 · ${displayTrio.length}/3 ${state.homeDrawerOpen ? "▴" : "▾"}
          </button>
        </div>

        <div class="trio-stage" id="trioStageBox">
          <div class="stage-top-decor-bar">
            <div class="stage-whisper-pill">
              <span>☀️</span>
              <span><strong>${escapeHtml(leadComp.name)}</strong>在阳光花窗旁陪你 · 今日已点亮 <strong>${pillarsLitCount}/4</strong> 间房</span>
            </div>
            <div class="stage-keepsake-tray" title="小狗身边的贴心小摆件">
              ${stageKeepsakeImgs.map((src) => `<img src="${src}" alt="陪伴小物" />`).join("")}
              ${sortedTrio.length < 3 && state.unlockedDogs.length > sortedTrio.length ? `
                <button type="button" class="stage-invite-buddy-btn" id="btnStageAddBuddy">＋再喊只伙伴同框</button>
              ` : ""}
            </div>
          </div>

          <div class="trio-dogs-row ${sortedTrio.length === 1 ? "is-solo" : ""}">
            ${sortedTrio.map((dogId) => {
              const { companion, img } = getCompanion(dogId);
              const sz = LARGE_DOGS.has(dogId) ? "size-lg" : (MEDIUM_DOGS.has(dogId) ? "size-md" : "size-sm");
              return `
                <div class="trio-dog-item ${sz}" data-make-lead="${dogId}" title="点击设为顶部问候主陪伴">
                  <img src="${img}" alt="${companion.name}" />
                  <span class="trio-dog-tag">${companion.name}</span>
                </div>
              `;
            }).join("")}
          </div>

          <div>
            <div class="pull-handle-bar" id="btnPullHandle">
              <span>${state.homeDrawerOpen ? "▴ 收起小狗伙伴花房" : `▾ 展开伙伴花房 · 揭晓新小狗（爪爪 ${state.pawsAvailable}）`}</span>
            </div>
          </div>
        </div>

        ${state.homeDrawerOpen ? `
          <div class="home-pulldown-drawer">
            <!-- 1. 法式古典水晶玻璃花房 · 30 只小狗点亮大合照（点亮一只亮一只，30只全亮解锁完整阳光花房大合照！） -->
            <div class="glasshouse-grand-box">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <span style="font-family:var(--title-font);font-size:16.5px;letter-spacing:0.08em;">
                    <i class="sparkle">✦</i>水晶玫瑰玻璃花房 · 30 犬真实体型互动长卷<i class="sparkle">✦</i>
                  </span>
                  <div style="font-size:11.8px;color:var(--text-muted);margin-top:2px;">
                    ${unrevealedDogs.length > 0
                      ? `左右滑动三座花厅欣赏铅笔底稿，点亮哪只小狗就给画中那只染上阳光水彩（点已上色的小狗可直接换它陪你走进度条），30只集齐整幅三连油画全彩绽放！`
                      : `✦ 30 只小狗已全部点亮！整幅水晶玫瑰玻璃花房三连全景画卷已为你全彩盛放 ✦`}
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="badge badge-pink">已点亮 ${state.unlockedDogs.length} / ${CATALOG.companions.length}</span>
                  <button type="button" class="btn btn-sm btn-soft" id="btnZoomGlasshouse">放大看全景</button>
                </div>
              </div>

              ${renderGlasshouseStageHtml(false)}

              <div class="paw-19-bar" style="margin-bottom:10px;">
                ${Array.from({ length: CATALOG.companions.length }, (_, idx) => `<span class="paw-mini-dot ${idx < state.unlockedDogs.length ? "lit" : ""}"></span>`).join("")}
              </div>

              ${unrevealedDogs.length > 0 ? `
                <button type="button" class="btn ${state.pawsAvailable > 0 ? "btn-primary" : "btn-ghost"}" style="width:100%;" id="btnHomeRevealDog" ${state.pawsAvailable <= 0 ? "disabled" : ""}>
                  ${state.pawsAvailable > 0
                    ? `✦ 用 1 个小爪爪点亮玻璃花房里的下一只小狗（拥有 ${state.pawsAvailable} 个）`
                    : `每点亮 2 幕剧场大贴纸（10枚小物）合成 1 个小爪爪 · 还剩 ${unrevealedDogs.length} 只花房小狗待点亮`}
                </button>
              ` : ""}
            </div>

            <!-- 2. 直接在下拉抽屉里横向左右滑动切换今日陪伴的三只小狗 -->
            <div style="margin-top:14px;">
              <div class="h-rail-header">
                <span style="font-family:var(--title-font);font-size:15px;">✦ 左右滑动切换今天陪你的三只小狗（已解锁 ${state.unlockedDogs.length}/${CATALOG.companions.length} 种）</span>
                <div class="h-rail-arrows">
                  <button type="button" class="h-arrow-btn" data-hscroll-prev="homeCompRail" aria-label="向左滑">‹</button>
                  <button type="button" class="h-arrow-btn" data-hscroll-next="homeCompRail" aria-label="向右滑">›</button>
                </div>
              </div>
              <div class="h-scroll-rail" id="homeCompRail">
                ${CATALOG.companions.map((c) => {
                  const unlocked = state.unlockedDogs.includes(c.id);
                  const compImg = getCompanion(c.id).img;
                  const inTrio = state.homeTrioIds.includes(c.id);
                  return unlocked ? `
                    <div class="h-cameo-card" style="cursor:pointer;${inTrio ? "border-color:var(--primary);background:var(--primary-soft);" : ""}" data-home-trio="${c.id}">
                      <img src="${compImg}" alt="${c.name}" loading="lazy" />
                      <div class="sticker-name">${c.name}</div>
                      <div class="sticker-sub" style="color:${inTrio ? "var(--primary-deep)" : "var(--text-muted)"};font-weight:${inTrio ? "600" : "400"};">${inTrio ? "✓ 陪伴中" : "点击换上"}</div>
                    </div>
                  ` : `
                    <div class="h-cameo-card locked" style="display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:142px;">
                      <div class="serif-num" style="font-size:16px;letter-spacing:0.15em;">? ? ?</div>
                      <div class="sticker-sub" style="margin-top:5px;">帷幔待揭晓</div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
        ` : ""}
      </section>

      <!-- 今日变漂亮四维门牌宫格（2×2 高定插画小狗门牌，告别单调纯文字条） -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>今日变漂亮四间沙龙房<i class="sparkle">✦</i></h2>
            <p class="card-desc">每完成一间房的核心打卡，就收获 1 次抽小物贴纸机会（集满 5 枚花瓣点亮独立多犬剧场大贴纸）。</p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" onclick="window._goTab('puppy')">贴纸册 (${state.drawsAvailable})</button>
        </div>

        <div class="home-pillar-grid">
          <div class="pillar-boutique-card ${state.rewardedToday.work ? "done" : ""}" onclick="window._goTab('work')">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                <span class="num-cameo">1</span>
                <strong style="font-family:var(--title-font);font-size:16px;">今日工作</strong>
              </div>
              <div style="font-size:12px;color:var(--text-muted);margin-bottom:7px;">已完成 ${doneWorkCnt} / ${totalWorkCnt} 项 · ${getCurfewTimeStr()}前拉闸</div>
              <span class="badge ${state.rewardedToday.work ? "badge-mint" : "badge-pink"}">${state.rewardedToday.work ? "✓ 今日贴纸已入账" : "进房推进 →"}</span>
            </div>
            <img class="pillar-dog-thumb" src="assets/stickers_couture/companions/COMP-03.webp?v=20" alt="工作小狗" />
          </div>

          <div class="pillar-boutique-card ${state.rewardedToday.sport ? "done" : ""}" onclick="window._goTab('sport')">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                <span class="num-cameo">2</span>
                <strong style="font-family:var(--title-font);font-size:16px;">运动塑形</strong>
              </div>
              <div style="font-size:12px;color:var(--text-muted);margin-bottom:7px;">百日蜕变已亮 ${state.wall100Days.length} / 100 天</div>
              <span class="badge ${state.rewardedToday.sport ? "badge-mint" : "badge-pink"}">${state.rewardedToday.sport ? "✓ 今日贴纸已入账" : "进房跟练 →"}</span>
            </div>
            <img class="pillar-dog-thumb" src="assets/stickers_couture/companions/COMP-12.webp?v=20" alt="运动小狗" />
          </div>

          <div class="pillar-boutique-card ${state.rewardedToday.beauty ? "done" : ""}" onclick="window._goTab('beauty')">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                <span class="num-cameo">3</span>
                <strong style="font-family:var(--title-font);font-size:16px;">变美与养发</strong>
              </div>
              <div style="font-size:12px;color:var(--text-muted);margin-bottom:7px;">擦脸 · 黑芝麻梳头 · 维生素</div>
              <span class="badge ${state.rewardedToday.beauty ? "badge-mint" : "badge-pink"}">${state.rewardedToday.beauty ? "✓ 今日贴纸已入账" : "进房护理 →"}</span>
            </div>
            <img class="pillar-dog-thumb" src="assets/stickers_couture/companions/COMP-07.webp?v=20" alt="变美小狗" />
          </div>

          <div class="pillar-boutique-card ${state.rewardedToday.makeup ? "done" : ""}" onclick="window._goTab('makeup')">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                <span class="num-cameo">4</span>
                <strong style="font-family:var(--title-font);font-size:16px;">修眉与底妆</strong>
              </div>
              <div style="font-size:12px;color:var(--text-muted);margin-bottom:7px;">零基础镜前实战 · 标准眉母版</div>
              <span class="badge ${state.rewardedToday.makeup ? "badge-mint" : "badge-pink"}">${state.rewardedToday.makeup ? "✓ 今日贴纸已入账" : "进房练习 →"}</span>
            </div>
            <img class="pillar-dog-thumb" src="assets/stickers_couture/companions/COMP-08.webp?v=20" alt="化妆小狗" />
          </div>
        </div>
      </section>

      <!-- 双栏生活副卡：左美容觉无压力睡眠记录 × 右吃饭冷启动舱 -->
      <div class="home-duo-grid">
        <section class="card">
          <div class="card-header">
            <div style="display:flex;align-items:center;gap:10px;">
              <img src="assets/stickers_couture/small/CS-08.webp?v=23" alt="眼罩" style="width:42px;height:42px;object-fit:contain;" />
              <div>
                <h2 class="card-title">美容觉睡眠舱</h2>
                <p class="card-desc">
                  ${state.sleepMode === "record"
                    ? "第一阶段无压力摸底期：如实记入睡与醒来，零责备。"
                    : `第二阶段目标期：争取 ${state.sleepTarget} 前熄灯养发！`
                  }
                </p>
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" id="btnToggleSleepMode">
              ${state.sleepMode === "record" ? "设目标" : "只记录"}
            </button>
          </div>

          ${state.sleepMode === "target" ? `
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:12.5px;">
              <span>目标熄灯：</span>
              <input type="time" id="inpSleepTarget" class="input" style="padding:4px 8px;" value="${state.sleepTarget}" />
            </div>
          ` : ""}

          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button type="button" class="btn btn-primary" style="flex:1;" id="btnBedNow">
              躺好准备睡 ${state.pendingBedTime ? `(${state.pendingBedTime.time})` : ""}
            </button>
            <button type="button" class="btn btn-soft" id="btnWakeNow" ${!state.pendingBedTime ? "disabled" : ""}>
              我醒了
            </button>
          </div>

          ${state.sleepLogs.length > 0 ? `
            <div style="margin-top:11px;padding-top:9px;border-top:1px dashed var(--border);font-size:12px;color:var(--text-muted);">
              ${state.sleepLogs.slice(-3).reverse().map((s) =>
                `<div style="padding:2px 0;">${s.date}：${s.bed} → ${s.wake}（<strong>${s.hours}h</strong>）</div>`
              ).join("")}
            </div>
          ` : ""}
        </section>

        <section class="card card-dormant" style="cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;" id="btnEnterFoodCapsule">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <span class="badge ${state.food.active ? "badge-mint" : "badge-muted"}">${state.food.active ? "运行中" : "冷启动待机"}</span>
              <img src="assets/stickers_couture/companions/COMP-10.webp?v=23" alt="饮食小狗" style="width:52px;height:52px;object-fit:contain;" />
            </div>
            <h2 class="card-title">干净饮食 & 食材单</h2>
            <p class="card-desc" style="margin-top:5px;">
              ${state.food.active
                ? "养发紧致热量快算运行中 · 点击记饮食或勾选采购单"
                : "平时安静待机不算漏卡；想算减脂热量或列买菜清单时点此唤醒"}
            </p>
          </div>
          <div style="margin-top:12px;">
            <span class="btn btn-sm btn-soft" style="width:100%;">${state.food.active ? "进入饮食账本 →" : "查看 / 唤醒饮食舱 →"}</span>
          </div>
        </section>
      </div>

      <!-- 主页独立金钱与店铺成本账本舱（恢复上一版主页四根横向长进度条 · 每月工资固定 6000 元） -->
      <section class="card money-home-card" id="cardHomeMoney">
        <div class="card-header" style="margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <img src="${verUrl("assets/stickers_couture/small/CS-36.webp")}" alt="金钱账本" style="width:46px;height:46px;object-fit:contain;flex-shrink:0;" />
            <div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <h2 class="card-title">金钱与店铺本钱账本舱</h2>
                <span class="badge badge-muted">纯记录 · 不绑贴纸</span>
              </div>
              <p class="card-desc" style="margin-top:2px;">
                点下方「还账进度条」直接展开美团 · 花呗 · 放心借 · 抖音月付四根长条；点右上角进完整账本舱记日常花销
              </p>
            </div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-ghost" id="btnHomeToggleMoneyMask" title="一键隐藏或显示具体金额">
              ${state.money.hideAmounts ? "👁 显示金额" : "🙈 隐藏金额"}
            </button>
            <button type="button" class="btn btn-sm btn-primary" id="btnEnterMoneyCapsule">进入记账舱 →</button>
          </div>
        </div>

        <div class="money-home-longbars">
          ${renderDebtLongBarAccordionHtml(ms)}

          <div class="money-mini-pill" style="cursor:pointer;" data-go-money="1">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;flex-wrap:wrap;gap:4px;">
              <span><strong>店铺成本投资条</strong>（投入的本钱）</span>
              <span style="color:#9e6d2b;font-weight:600;">
                累计已投 ${fmtMoney(ms.totalInvestAll)}
                <span style="color:var(--text-muted);font-weight:400;"> · ${ms.totalInvestAll > 0 ? (ms.netShopProfit >= 0 ? `✦ 已回本纯赚 +${fmtMoney(ms.netShopProfit)}` : `已回本 ${ms.breakEvenPct}%`) : `预算刻度 ${fmtMoney(ms.investGoal)}`}</span>
              </span>
            </div>
            ${renderPuppyProgressBar(ms.investPct, { tone: "invest", compact: true })}
          </div>

          <div class="money-mini-pill" style="cursor:pointer;" data-go-money="1">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;flex-wrap:wrap;gap:4px;">
              <span><strong>自己赚钱条</strong>（本月进账）</span>
              <span style="color:#3b866a;font-weight:600;">${fmtMoney(ms.monthEarn)} <span style="color:var(--text-muted);font-weight:400;">/ 目标 ${fmtMoney(ms.earnGoal)} · 累计 ${fmtMoney(ms.totalEarnAll)}</span></span>
            </div>
            ${renderPuppyProgressBar(ms.earnPct, { tone: "earn", compact: true })}
          </div>

          <div class="money-mini-pill" style="cursor:pointer;" data-go-money="1">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;flex-wrap:wrap;gap:4px;">
              <span><strong>固定工资条</strong>（月薪 ${fmtMoney(ms.monthSalary)}）</span>
              <span style="color:${ms.salaryRemain >= 0 ? "var(--primary-deep)" : "var(--danger)"};font-weight:700;">
                还剩 ${fmtMoney(ms.salaryRemain)}
                <span style="color:var(--text-muted);font-weight:400;"> · 已用 ${fmtMoney(ms.salaryUsed)}（今日花 ${fmtMoney(ms.todayExpense)}）</span>
              </span>
            </div>
            ${renderPuppyProgressBar(ms.salaryPct, { tone: "salary", compact: true })}
          </div>
        </div>
      </section>
    `;

    const toggleDrawer = () => {
      state.homeDrawerOpen = !state.homeDrawerOpen;
      saveState();
      renderAll();
    };
    document.getElementById("btnTopRightDrawer").onclick = toggleDrawer;
    document.getElementById("btnPullHandle").onclick = toggleDrawer;
    const btnStageAddBuddy = document.getElementById("btnStageAddBuddy");
    if (btnStageAddBuddy) {
      btnStageAddBuddy.onclick = (e) => {
        e.stopPropagation();
        state.homeDrawerOpen = true;
        saveState();
        renderAll();
      };
    }

    // 支持手指/鼠标在舞台往下拉直接展开伙伴花房
    const stageEl = document.getElementById("trioStageBox");
    let touchStartY = null;
    stageEl.addEventListener("touchstart", (e) => {
      if (e.touches && e.touches[0]) touchStartY = e.touches[0].clientY;
    }, { passive: true });
    stageEl.addEventListener("touchend", (e) => {
      if (touchStartY !== null && e.changedTouches && e.changedTouches[0]) {
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (dy > 36 && !state.homeDrawerOpen) { state.homeDrawerOpen = true; saveState(); renderAll(); }
        else if (dy < -36 && state.homeDrawerOpen) { state.homeDrawerOpen = false; saveState(); renderAll(); }
      }
      touchStartY = null;
    }, { passive: true });

    const btnHomeRev = document.getElementById("btnHomeRevealDog");
    if (btnHomeRev) btnHomeRev.onclick = performRevealDog;

    const btnZoomGH = document.getElementById("btnZoomGlasshouse");
    if (btnZoomGH) btnZoomGH.onclick = openGlasshouseModal;

    bindGlasshouseSpotClicks(container);

    container.querySelectorAll("[data-home-trio]").forEach((el) => {
      el.onclick = () => {
        const id = el.getAttribute("data-home-trio");
        const idx = state.homeTrioIds.indexOf(id);
        if (idx >= 0) {
          if (state.homeTrioIds.length <= 1) return showToast("主页至少留 1 只陪伴伙伴哦");
          state.homeTrioIds.splice(idx, 1);
        } else {
          if (state.homeTrioIds.length >= 3) state.homeTrioIds.shift();
          state.homeTrioIds.push(id);
        }
        state.companionId = state.homeTrioIds[0];
        saveState();
        renderAll();
      };
    });

    container.querySelectorAll("[data-make-lead]").forEach((el) => {
      el.onclick = () => {
        state.companionId = el.getAttribute("data-make-lead");
        saveState();
        showToast("已将它设为顶部主陪伴修勾！");
        renderAll();
      };
    });

    document.getElementById("btnToggleSleepMode").onclick = () => {
      state.sleepMode = state.sleepMode === "record" ? "target" : "record";
      saveState();
      renderAll();
    };
    const inpST = document.getElementById("inpSleepTarget");
    if (inpST) {
      inpST.onchange = () => {
        state.sleepTarget = inpST.value || "23:00";
        saveState();
      };
    }
    document.getElementById("btnBedNow").onclick = () => {
      state.pendingBedTime = { ts: Date.now(), time: nowTimeStr(), date: todayStr() };
      saveState();
      showToast(`已记录准备入睡时间 ${state.pendingBedTime.time}，晚安好梦`);
      renderAll();
    };
    document.getElementById("btnWakeNow").onclick = () => {
      if (!state.pendingBedTime) return;
      const hrs = Math.max(0.1, +((Date.now() - state.pendingBedTime.ts) / 3600000).toFixed(1));
      state.sleepLogs.push({
        date: todayStr(),
        bed: state.pendingBedTime.time,
        wake: nowTimeStr(),
        hours: hrs
      });
      state.pendingBedTime = null;
      saveState();
      showToast(`早安！已记下昨晚睡了 ${hrs} 小时`);
      renderAll();
    };

    document.getElementById("btnEnterFoodCapsule").onclick = () => switchTab("food");
    const btnMask = document.getElementById("btnHomeToggleMoneyMask");
    if (btnMask) {
      btnMask.onclick = (e) => {
        e.stopPropagation();
        state.money.hideAmounts = !state.money.hideAmounts;
        saveState();
        renderAll();
      };
    }
    const btnMoney = document.getElementById("btnEnterMoneyCapsule");
    if (btnMoney) {
      btnMoney.onclick = (e) => {
        e.stopPropagation();
        switchTab("money");
      };
    }
    container.querySelectorAll("[data-go-money]").forEach((el) => {
      el.onclick = () => switchTab("money");
    });
    bindDebtLongBarEvents(container);
    bindHorizontalScrollArrows(container);
  }

  function bindHorizontalScrollArrows(root) {
    root.querySelectorAll("[data-hscroll-prev]").forEach((btn) => {
      btn.onclick = () => {
        const rail = document.getElementById(btn.getAttribute("data-hscroll-prev"));
        if (rail) rail.scrollBy({ left: -320, behavior: "smooth" });
      };
    });
    root.querySelectorAll("[data-hscroll-next]").forEach((btn) => {
      btn.onclick = () => {
        const rail = document.getElementById(btn.getAttribute("data-hscroll-next"));
        if (rail) rail.scrollBy({ left: 320, behavior: "smooth" });
      };
    });
  }

  // ==================== 2. 独立工作专页（顶部插画小狗横幅 + 框内双表盘与编号军令卡） ====================
  function renderWork(container) {
    const curfew = getCurfewInfo();
    const tasks = state.workTasks || [];
    const doneCnt = tasks.filter((t) => t.done).length;
    const remainHoursNeeded = tasks.filter((t) => !t.done).reduce((s, t) => s + (parseFloat(t.hours) || 1), 0);
    const allDone = tasks.length > 0 && tasks.every((t) => t.done);
    const overload = !curfew.isPast22 && remainHoursNeeded > curfew.hoursLeft;
    const pct = tasks.length > 0 ? Math.round((doneCnt / tasks.length) * 100) : 0;

    container.innerHTML = `
      <div class="room-hero-banner">
        <div>
          <span class="hero-ribbon-tag">✦ 独立专注书房 · ${state.workLocked ? "军令状已火漆封缄" : "今日待签字锁盘"}</span>
          <h2 class="hero-main-title">今日必完工作单 · ${curfew.timeStr} 准点收工养颜</h2>
          <p class="hero-sub-copy">把工作关在独立一间房利索清完，到 ${curfew.timeStr} 准时停工护脸梳头，绝不无底线熬夜催头油。</p>
          <div style="max-width:340px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:2px;">
              <span>今日进度 <strong>${doneCnt} / ${tasks.length}</strong> 项</span>
              <span style="color:var(--primary-deep);">${state.rewardedToday.work ? "✓ 今日贴纸已入账" : `${pct}%`}</span>
            </div>
            ${renderPuppyProgressBar(pct)}
          </div>
        </div>
        <div class="hero-art-cameo">
          <img class="hero-dog-img" src="assets/stickers_couture/companions/COMP-03.webp?v=20" alt="工作雪纳瑞" />
          <img class="hero-prop-float" src="assets/stickers_couture/small/CS-09.webp?v=20" alt="火漆印" />
        </div>
      </div>

      <section class="card">
        <div class="bento-2col" style="margin-bottom:14px;">
          <div class="boudoir-tile" style="padding:11px 14px;">
            <div style="font-size:12px;color:var(--text-muted);">待完成预计总工时</div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;margin-top:2px;">
              <strong class="serif-num" style="font-size:24px;color:${overload ? "var(--danger)" : "var(--primary-deep)"};">${remainHoursNeeded.toFixed(1)} <span style="font-size:13px;">小时</span></strong>
              <span class="badge ${overload ? "badge-danger" : "badge-mint"}">${overload ? "超出收工线，建议精简" : "节奏充裕可控"}</span>
            </div>
          </div>
          <div class="boudoir-tile" style="padding:11px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span style="font-size:12px;color:var(--text-muted);">${curfew.timeStr} 养颜拉闸倒计时</span>
              <button type="button" class="btn btn-sm btn-ghost" style="padding:1px 8px;font-size:11px;" id="btnEditCurfewWork">改收工时间</button>
            </div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;margin-top:4px;gap:6px;flex-wrap:wrap;">
              <strong style="font-size:14.5px;color:${curfew.isPast22 ? "var(--amber)" : "var(--text)"};">${curfew.text}</strong>
              <button type="button" class="btn btn-sm btn-soft" id="btnQuickRefreshBreak">5分钟微操解乏</button>
            </div>
          </div>
        </div>

        ${curfew.isPast22 && !allDone ? `
          <div style="background:var(--amber-soft);border:1px solid #ecc995;border-radius:16px;padding:12px 14px;font-size:12.5px;color:var(--amber);margin-bottom:12px;line-height:1.55;">
            <strong>${curfew.timeStr} 养颜收工线已到！</strong> 今晚未勾完的项目不再熬夜硬赶，现在去「变美」房擦脸梳头，明天白天满血翻盘。
          </div>
        ` : ""}

        <div class="bento-2col" id="workTaskList">
          ${tasks.length === 0 ? `<div class="wish-blank-frame" style="grid-column:1/-1;margin:0;">先在下方写进今天 ${curfew.timeStr} 前无论如何要拿下的核心项目</div>` : ""}
          ${tasks.map((t, idx) => `
            <div class="boudoir-tile ${t.done ? "done" : ""}">
              <div class="boudoir-top">
                <div style="display:flex;align-items:flex-start;gap:9px;min-width:0;flex:1;">
                  <button type="button" class="check-circle" data-toggle-work="${t.id}">${t.done ? "✓" : ""}</button>
                  <div style="min-width:0;">
                    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:3px;">
                      <span class="num-cameo">${idx + 1}</span>
                      ${idx === 0 && !t.done ? `<span class="badge badge-pink">当前主攻</span>` : ""}
                      <span class="badge badge-muted">约 ${t.hours}h</span>
                    </div>
                    <div class="task-label" style="font-size:14px;font-weight:600;word-break:break-word;line-height:1.4;">
                      ${escapeHtml(t.title)}
                    </div>
                  </div>
                </div>
              </div>
              <div class="boudoir-foot">
                ${!t.done && !curfew.isPast22
                  ? `<button type="button" class="btn btn-sm btn-primary" data-focus-work="${t.id}">✦ 开启心流计时</button>`
                  : `<span style="font-size:12px;color:var(--mint);font-weight:600;">${t.done ? "✓ 已利索拿下" : "待明日推进"}</span>`}
                ${!state.workLocked
                  ? `<button type="button" class="btn btn-sm btn-ghost" data-del-work="${t.id}">移出</button>`
                  : (!t.done ? `<button type="button" class="btn btn-sm btn-ghost" data-amend-work="${t.id}">登记变更</button>` : "")
                }
              </div>
            </div>
          `).join("")}
        </div>

        ${!curfew.isPast22 ? `
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:13px;padding:11px;border-radius:16px;background:var(--card-warm);border:1px dashed var(--border);">
            <input id="inpNewWork" class="input" style="width:100%;" placeholder="写下今天必完的一项工作..." />
            <div style="display:flex;gap:8px;align-items:center;">
              <select id="selWorkHours" class="select" style="flex:0 0 112px;">
                <option value="0.5">0.5小时</option>
                <option value="1" selected>1小时</option>
                <option value="1.5">1.5小时</option>
                <option value="2">2小时</option>
                <option value="3">3小时</option>
              </select>
              <button type="button" class="btn btn-soft" style="flex:1;" id="btnAddWork">＋加入今日军令单</button>
            </div>
          </div>
        ` : ""}

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin-top:13px;padding-top:12px;border-top:1px dashed var(--border);">
          ${!state.workLocked ? `
            <button type="button" class="btn btn-primary" style="width:100%;" id="btnLockWork" ${tasks.length === 0 ? "disabled" : ""}>
              ✦ 火漆盖章锁定今日军令状（锁后禁偷删）
            </button>
          ` : `
            <span style="font-size:13px;color:var(--mint);font-weight:600;text-align:center;">
              ${state.rewardedToday.work ? `✦ 今日工作已在 ${curfew.timeStr} 前全部清盘，贴纸已入账！` : `✦ 已火漆锁盘：今晚 ${curfew.timeStr} 前全部勾完即领今日工作贴纸`}
            </span>
          `}
        </div>

        ${state.workChangeLogs.length > 0 ? `
          <div style="margin-top:10px;font-size:12px;color:var(--text-muted);">
            今日变更留档：${state.workChangeLogs.map((l) => `${escapeHtml(l)}`).join("；")}
          </div>
        ` : ""}
      </section>
    `;

    const btnAdd = document.getElementById("btnAddWork");
    if (btnAdd) {
      btnAdd.onclick = () => {
        const inp = document.getElementById("inpNewWork");
        const hrs = parseFloat(document.getElementById("selWorkHours").value) || 1;
        const val = (inp.value || "").trim();
        if (!val) return showToast("先写一下要干什么项目哦");
        state.workTasks.push({ id: "wt_" + Date.now(), title: val, hours: hrs, done: false });
        inp.value = "";
        saveState();
        renderAll();
      };
    }

    const btnLock = document.getElementById("btnLockWork");
    if (btnLock) {
      btnLock.onclick = () => {
        if (!state.workTasks.length) return;
        state.workLocked = true;
        saveState();
        showToast(`今日军令状已锁定！今晚 ${getCurfewTimeStr()} 前利索拿下！`);
        checkWorkCompletionReward();
        renderAll();
      };
    }

    container.querySelectorAll("[data-toggle-work]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-toggle-work");
        const t = state.workTasks.find((x) => x.id === id);
        if (!t) return;
        t.done = !t.done;
        saveState();
        checkWorkCompletionReward();
        renderAll();
      };
    });

    container.querySelectorAll("[data-del-work]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-del-work");
        state.workTasks = state.workTasks.filter((x) => x.id !== id);
        saveState();
        renderAll();
      };
    });

    container.querySelectorAll("[data-amend-work]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-amend-work");
        const t = state.workTasks.find((x) => x.id === id);
        if (!t) return;
        const reason = window.prompt(`军令状锁盘后变更「${t.title}」，请写明客观突发原因留档：`);
        if (reason && reason.trim()) {
          state.workChangeLogs.push(`移出《${t.title}》原因：${reason.trim()}`);
          state.workTasks = state.workTasks.filter((x) => x.id !== id);
          saveState();
          checkWorkCompletionReward();
          renderAll();
        }
      };
    });

    container.querySelectorAll("[data-focus-work]").forEach((btn) => {
      btn.onclick = () => {
        const t = state.workTasks.find((x) => x.id === btn.getAttribute("data-focus-work"));
        if (t) openFocusModal(t);
      };
    });

    document.getElementById("btnQuickRefreshBreak").onclick = openMicroBreakModal;
    const btnEditCw = document.getElementById("btnEditCurfewWork");
    if (btnEditCw) btnEditCw.onclick = openCurfewEditModal;
  }

  function checkWorkCompletionReward() {
    const curfew = getCurfewInfo();
    if (curfew.isPast22) return;
    if (state.workTasks.length > 0 && state.workTasks.every((t) => t.done)) {
      if (!state.workLocked) state.workLocked = true;
      grantDraw("work", `${curfew.timeStr}前清完今日工作军令状`);
    }
  }

  // ==================== 3. 运动（分区丝带抽屉 + 框内双栏沙龙卡 · 彻底告别七大框长列表堆叠） ====================
  function renderSport(container) {
    const litCount = state.wall100Days.length;
    const todayLit = state.wall100Days.includes(todayStr());
    const bp = state.bodyProfile;
    const h = parseFloat(bp.height) || 171;
    const w = parseFloat(bp.weight) || 54;
    const bmi = (w / ((h / 100) * (h / 100))).toFixed(1);
    const microDoneCnt = CATALOG.microRoutines.filter((m) => !!state.todayMicros[m.id]).length
      + (state.todayBreathDone ? 1 : 0) + (state.todayHipDone ? 1 : 0);
    const barreDoneCnt = Object.values(state.barreDoneDays || {}).filter(Boolean).length;
    const nextBarre = CATALOG.barre14Days.find((d) => !state.barreDoneDays[d.day]) || CATALOG.barre14Days[0];

    container.innerHTML = `
      <!-- 运动页顶部芭蕾蝴蝶犬主视觉横幅 + 可折叠100天蜕变百格墙 -->
      <div class="room-hero-banner">
        <div>
          <span class="hero-ribbon-tag">✦ 形体与芭杆塑形室 · 百日已亮 ${litCount} / 100 天</span>
          <h2 class="hero-main-title">${todayLit ? `今日已通关《${escapeHtml(state.todayMainWorkout || "塑形主课")}》` : "收紧外翻肋骨 · 打开圆肩 · 养出挺拔薄背"}</h2>
          <p class="hero-sub-copy">每天顺手做轻底盘微操 + 任挑 1 节塑形主课（绝不叠练），点亮百格墙并领运动贴纸，断一天绝不清零。</p>
          <div style="display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap;">
            <div style="flex:1;min-width:175px;max-width:280px;">
              ${renderPuppyProgressBar(Math.min(100, litCount))}
            </div>
            <button type="button" class="btn btn-sm btn-soft" style="margin-bottom:2px;" id="btnToggleWall100">
              ${sportWallOpen ? "收起百日百格墙 ▴" : `展开 100 天打卡墙 (${litCount}/100) ▾`}
            </button>
            <div style="margin-bottom:2px;">
              ${renderPrivPhotoBtn("sport_overall_100", "运动百日全身挺拔蜕变总册", "固定同一面墙与自然光拍正侧面全身，见证100天整体薄背收腰蜕变", "百日对比照")}
            </div>
          </div>
        </div>
        <div class="hero-art-cameo">
          <img class="hero-dog-img" src="assets/stickers_couture/companions/COMP-12.webp?v=20" alt="芭蕾蝴蝶犬" />
          <img class="hero-prop-float" src="assets/stickers_couture/small/CS-05.webp?v=20" alt="芭蕾足尖鞋" />
        </div>
      </div>

      ${sportWallOpen ? `
        <section class="card" style="margin-top:4px;">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>100 天肉眼可见蜕变百格墙<i class="sparkle">✦</i></h2>
              <p class="card-desc">累计制不惩罚中断，每完成一天塑形主课自动点亮一格玫瑰勋章。</p>
            </div>
            <span class="badge badge-pink">${litCount} / 100 已点亮</span>
          </div>
          <div class="wall-grid">
            ${Array.from({ length: 100 }, (_, i) => {
              const lit = i < litCount;
              return `<div class="wall-cell ${lit ? "lit" : ""}">${lit ? "✓" : i + 1}</div>`;
            }).join("")}
          </div>
        </section>
      ` : ""}

      <!-- 四大优雅分区切换（告别一页堆七八个大框） -->
      <div class="subzone-bar">
        <button type="button" class="subzone-pill ${sportSubZone === "today" ? "active" : ""}" data-szone="today">
          今日轻跟练 <span class="subzone-count">${microDoneCnt}/6</span>
        </button>
        <button type="button" class="subzone-pill ${sportSubZone === "barre14" ? "active" : ""}" data-szone="barre14">
          芭杆14天日历 <span class="subzone-count">${barreDoneCnt}/14</span>
        </button>
        <button type="button" class="subzone-pill ${sportSubZone === "measure" ? "active" : ""}" data-szone="measure">
          紧致围度室 <span class="subzone-count">BMI ${bmi}</span>
        </button>
        <button type="button" class="subzone-pill ${sportSubZone === "dormant" ? "active" : ""}" data-szone="dormant">
          散打与健身舱
        </button>
      </div>

      ${sportSubZone === "today" ? `
        <!-- 第一框：每日精致底盘（上方肋骨呼吸×开髋双星卡 + 下方4项神态足弓2×2沙龙宫格） -->
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>第一步 · 每日轻盈体态与神态底盘<i class="sparkle">✦</i></h2>
              <p class="card-desc">利用碎片时间唤醒肋骨内收、足弓支撑与灵动眼神，零跑跳不累人。</p>
            </div>
            <span class="badge badge-pink">已完成 ${microDoneCnt} / 6</span>
          </div>

          <div class="bento-2col" style="margin-bottom:11px;">
            <div class="boudoir-tile ${state.todayBreathDone ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge badge-pink" style="margin-bottom:5px;">专治肋骨外翻突出</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">8 分钟 90/90 肋骨内收呼吸</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">仰卧双脚踩墙 · 鼻吸3秒缩唇慢呼5秒沉下肋</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-13.webp?v=20" alt="呼吸球" />
              </div>
              <div class="boudoir-foot">
                <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm btn-primary" id="btnOpenBreather">✦ 打开呼吸球</button>
                  ${renderPrivPhotoBtn("micro_rib_breath", "肋骨内收呼吸 · 下肋角蜕变记录", "自然呼气后拍正面与半侧面下肋骨，看外翻突出一点点收平")}
                </div>
                <button type="button" class="check-circle" id="btnCheckBreath" title="标记完成">${state.todayBreathDone ? "✓" : ""}</button>
              </div>
            </div>

            <div class="boudoir-tile ${state.todayHipDone ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge badge-mint" style="margin-bottom:5px;">柔和开髋拉线条</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">开髋与大腿内侧拉伸</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">可直接选电脑/手机本地视频在页内跟练</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-16.webp?v=20" alt="花朵软垫" />
              </div>
              <div class="boudoir-foot">
                <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                  <label class="btn btn-sm btn-soft" style="cursor:pointer;">
                    选本地视频
                    <input type="file" id="inpHipVideo" accept="video/*" style="display:none;" />
                  </label>
                  ${renderPrivPhotoBtn("micro_hip_stretch", "开髋与大腿内侧线条蜕变记录", "同角度拍正面胯腿线条或盘坐开髋角度，看假胯宽与大腿内侧慢慢紧实")}
                </div>
                <button type="button" class="check-circle" id="btnCheckHip" title="标记完成">${state.todayHipDone ? "✓" : ""}</button>
              </div>
            </div>
          </div>

          <div id="hipPlayerBox" style="${localHipVideoUrl ? "margin:0 0 12px;" : "display:none;"}">
            ${localHipVideoUrl ? `<video src="${localHipVideoUrl}" controls playsinline style="width:100%;border-radius:16px;max-height:260px;background:#000;"></video>` : ""}
          </div>

          <!-- 4项百日截图微操：2×2 精致小宫格 -->
          <div class="bento-2col">
            ${CATALOG.microRoutines.map((m, idx) => {
              const done = !!state.todayMicros[m.id];
              const icons = ["CS-04.webp", "CS-01.webp", "CS-07.webp", "CS-26.webp"];
              const fallbackIcons = ["CS-04.webp", "CS-01.webp", "CS-07.webp", "CS-05.webp"];
              return `
                <div class="boudoir-tile ${done ? "done" : ""}">
                  <div class="boudoir-top">
                    <div style="min-width:0;">
                      <div style="display:flex;align-items:center;gap:5px;margin-bottom:4px;">
                        <span class="num-cameo">${idx + 1}</span>
                        <span class="badge badge-muted">${m.duration} · ${m.author}</span>
                      </div>
                      <div class="task-label" style="font-size:14px;font-weight:600;">${m.name}</div>
                      <div style="font-size:11.8px;color:var(--text-muted);margin-top:3px;line-height:1.45;">${m.tip}</div>
                    </div>
                    <img class="boudoir-art" src="assets/stickers_couture/small/${fallbackIcons[idx]}?v=12" alt="${m.name}" />
                  </div>
                  <div class="boudoir-foot">
                    <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;">
                      <a class="btn btn-sm btn-soft" href="${escapeHtml(getCourseUrl(m))}" target="_blank" rel="noopener" style="text-decoration:none;">直达跟练 →</a>
                      <button type="button" class="btn btn-sm btn-ghost" style="padding:3px 7px;font-size:11px;" data-edit-course-url="${m.id}" data-course-name="${escapeHtml(m.name)}" data-default-url="${escapeHtml(m.url)}" title="替换为你自己喜欢的单视频链接">换课</button>
                      ${renderPrivPhotoBtn("course_" + m.id, `《${m.name}》每日蜕变记录`, m.tip)}
                    </div>
                    <button type="button" class="check-circle" data-micro="${m.id}">${done ? "✓" : ""}</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </section>

        <!-- 第二框：当日塑形大主课（置顶芭杆下一天直达卡 + 双列精致选课宫格） -->
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>第二步 · 今日塑形大主课（任挑 1 节即通关）<i class="sparkle">✦</i></h2>
              <p class="card-desc">欧阳春晓芭杆挑战、体态大师圆肩专修、沙漏腰3.0 每天只选一节，练完即亮百格墙拿贴纸。</p>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" data-jump-szone="barre14">看完整14天表 →</button>
          </div>

          <!-- 芭杆14天当前推进快捷横卡 -->
          <div class="boudoir-tile" style="margin-bottom:12px;background:var(--hero-bg);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:11px;">
                <img src="assets/stickers_couture/companions/COMP-04.webp?v=20" alt="芭杆灵缇" style="width:56px;height:56px;object-fit:contain;" />
                <div>
                  <span class="badge badge-pink">欧阳春晓《芭杆14天挑战》推荐接续</span>
                  <div style="font-family:var(--title-font);font-size:17px;margin-top:3px;">${nextBarre.label} · ${nextBarre.duration}</div>
                </div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                <a href="${nextBarre.url}" target="_blank" rel="noopener" class="btn btn-sm btn-soft" style="text-decoration:none;">秒跳该章开练</a>
                ${renderPrivPhotoBtn("barre_14days_challenge", "欧阳春晓《芭杆14天挑战》连续蜕变记录", "固定同一角度拍侧面薄背与腰臀线条，记录14天每一天的紧致轨迹")}
                <button type="button" class="btn btn-sm btn-primary" data-barre-done="${nextBarre.day}">✓ 练完点亮今日</button>
              </div>
            </div>
          </div>

          <div class="workout-boutique-grid">
            ${CATALOG.mainWorkouts.map((mw) => {
              const picked = state.todayMainWorkout === mw.name;
              return `
                <div class="workout-card-item ${picked ? "done" : ""}">
                  <div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;">
                      <span class="badge badge-pink">${mw.tag}</span>
                      <span class="serif-num" style="font-size:13px;color:var(--text-muted);">${mw.duration}</span>
                    </div>
                    <div class="task-label" style="font-size:13.8px;font-weight:600;line-height:1.42;">${mw.name}</div>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;padding-top:7px;border-top:1px dashed var(--border);">
                    <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;">
                      <a href="${escapeHtml(getCourseUrl(mw))}" target="_blank" rel="noopener" class="btn btn-sm btn-soft" style="text-decoration:none;">直达跟练</a>
                      <button type="button" class="btn btn-sm btn-ghost" style="padding:3px 6px;font-size:11px;" data-edit-course-url="${mw.id}" data-course-name="${escapeHtml(mw.name)}" data-default-url="${escapeHtml(mw.url)}" title="替换为你自选的视频链接">换课</button>
                      ${renderPrivPhotoBtn("course_" + mw.id, `《${mw.name}》连续每日打卡对比册`, "练完同一角度随手拍一张，第一天 vs 第N天肉眼看体态与线条变化")}
                    </div>
                    <button type="button" class="btn btn-sm ${picked ? "btn-mint" : "btn-primary"}" data-finish-mw="${escapeHtml(mw.name)}">
                      ${picked ? "✓ 今日已练" : "练完打卡"}
                    </button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      ` : ""}

      ${sportSubZone === "barre14" ? `
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>欧阳春晓《芭杆 14 天曼妙挑战》秒级直达历<i class="sparkle">✦</i></h2>
              <p class="card-desc">B站全套上下两集共 14 天（含 4 个官方休息日），点击「开练」直接跳到当天精确秒数。</p>
            </div>
            <span class="badge badge-mint">已通关 ${barreDoneCnt} / 14 天</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:10px;">
            ${CATALOG.barre14Days.map((d) => {
              const done = !!state.barreDoneDays[d.day];
              return `
                <div class="boudoir-tile ${done ? "done" : ""}" style="padding:12px;">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <strong style="font-family:var(--title-font);font-size:15.5px;">${d.label}</strong>
                      ${d.rest ? `<span class="badge badge-muted">休养日</span>` : ""}
                    </div>
                    <div style="color:var(--text-muted);margin:4px 0 6px;font-size:12px;">时长 ${d.duration}</div>
                  </div>
                  <div style="display:flex;gap:5px;">
                    <a href="${d.url}" target="_blank" rel="noopener" class="btn btn-sm btn-soft" style="padding:4px 8px;text-decoration:none;flex:1;">秒跳</a>
                    <button type="button" class="btn btn-sm ${done ? "btn-mint" : "btn-primary"}" style="padding:4px 9px;" data-barre-done="${d.day}">${done ? "✓" : "打卡"}</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      ` : ""}

      ${sportSubZone === "measure" ? `
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>紧致线条围度档案（卡片式随时改 · 自动算理想区）<i class="sparkle">✦</i></h2>
              <p class="card-desc">当前 BMI <strong>${bmi}</strong> · 不焦虑体重秤数字，专看肋骨呼吸与芭杆把松散围度一点点收紧。</p>
            </div>
          </div>

          <!-- 二级隐私体态对比锁扣柜（主页面绝不露照片，点进对应按钮才开启私密对比台） -->
          <div class="priv-vault-strip" style="margin-bottom:13px;">
            <div style="font-size:12.5px;">
              <strong style="font-family:var(--title-font);font-size:14.5px;color:var(--primary-deep);">✦ 部位体态私密对比相册</strong>
              <span style="color:var(--text-muted);margin-left:4px;">（默认上锁隐藏保护隐私，点进下一层才看对比照）</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${renderPrivPhotoBtn("body_posture_shoulder", "圆肩耸肩 & 薄背体态对比册", "自然放松垂手拍正侧面与正背面，看圆肩内扣打开、斜方肌沉下、脖子变修长", "圆肩薄背照")}
              ${renderPrivPhotoBtn("body_rib_waist", "外翻肋骨内收 & 沙漏腰对比册", "自然呼气拍正面与45度半侧面腰腹，看下肋骨往里收平与腰臀沙漏弧度", "肋骨腰线照")}
              ${renderPrivPhotoBtn("body_leg_arch", "足弓支撑 & 小腿直腿力线对比册", "双脚自然并拢拍正背面膝盖至脚踝，看小腿外翻改善与腿型变直", "足弓腿型照")}
            </div>
          </div>

          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding:11px 14px;border-radius:16px;background:var(--hero-bg);border:1px solid var(--border);font-size:13px;align-items:center;">
            <label>身高 (cm) <input type="number" step="0.5" id="inpBpH" class="input" style="width:78px;padding:5px 8px;margin-left:4px;" value="${bp.height}" /></label>
            <label>体重 (kg) <input type="number" step="0.1" id="inpBpW" class="input" style="width:78px;padding:5px 8px;margin-left:4px;" value="${bp.weight}" /></label>
            <span style="color:var(--text-muted);font-size:12px;">✦ 修改身高后下方各部位推荐紧致区间自动重算</span>
          </div>

          <div class="measure-cards-grid">
            ${CATALOG.measurementDefs.map((m) => {
              const low = (h * m.ratioLow).toFixed(1);
              const high = (h * m.ratioHigh).toFixed(1);
              const iv = bp.mInit[m.id] || "";
              const cv = bp.mCurr[m.id] || "";
              const gv = bp.mGoal[m.id] || "";
              let deltaTxt = "待填首测";
              let deltaCls = "badge-muted";
              if (iv !== "" && cv !== "" && !isNaN(parseFloat(iv)) && !isNaN(parseFloat(cv))) {
                const d = +(parseFloat(cv) - parseFloat(iv)).toFixed(1);
                if (d < 0) { deltaTxt = `已紧致 ${d} cm ✦`; deltaCls = "badge-mint"; }
                else if (d === 0) { deltaTxt = "基准已锁"; deltaCls = "badge-pink"; }
                else { deltaTxt = `+${d} cm`; deltaCls = "badge-amber"; }
              }
              return `
                <div class="measure-mini-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:6px;">
                    <strong style="font-family:var(--title-font);font-size:15px;">${m.name}</strong>
                    <span class="badge ${deltaCls}">${deltaTxt}</span>
                  </div>
                  <div style="font-size:11.5px;color:var(--mint);font-weight:600;margin-bottom:8px;">
                    推荐紧致区：${low} ~ ${high} cm
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;font-size:11px;color:var(--text-muted);">
                    <label>初始<input type="number" step="0.1" data-m-kind="mInit" data-m-id="${m.id}" value="${iv}" placeholder="cm" class="input" style="width:100%;padding:4px 5px;font-size:12px;margin-top:2px;" /></label>
                    <label>最新<input type="number" step="0.1" data-m-kind="mCurr" data-m-id="${m.id}" value="${cv}" placeholder="cm" class="input" style="width:100%;padding:4px 5px;font-size:12px;margin-top:2px;" /></label>
                    <label>理想<input type="number" step="0.1" data-m-kind="mGoal" data-m-id="${m.id}" value="${gv}" placeholder="cm" class="input" style="width:100%;padding:4px 5px;font-size:12px;margin-top:2px;" /></label>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      ` : ""}

      ${sportSubZone === "dormant" ? `
        <div class="bento-2col">
          <section class="card card-dormant" style="margin-bottom:0;">
            <div class="card-header">
              <div>
                <h2 class="card-title"><i class="sparkle">✦</i>散打课 · ${state.sanda.active ? "已激活开练" : "冷启动休眠舱"}<i class="sparkle">✦</i></h2>
                <p class="card-desc">报课前安静待机不算漏卡；打散打当天直通运动贴纸，免练当天芭杆。</p>
              </div>
              <button type="button" class="btn btn-sm ${state.sanda.active ? "btn-ghost" : "btn-soft"}" id="btnToggleSanda">
                ${state.sanda.active ? "切回休眠" : "报课开启"}
              </button>
            </div>
            ${state.sanda.active ? `
              <div style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
                <div style="display:flex;align-items:center;justify-content:space-between;">
                  <label>总课时 <input type="number" id="inpSandaTotal" class="input" style="width:68px;padding:4px 8px;" value="${state.sanda.totalLessons}" /></label>
                  <span>已上 <strong>${state.sanda.usedLessons}</strong> · 剩 <strong style="color:var(--primary-deep);">${Math.max(0, state.sanda.totalLessons - state.sanda.usedLessons)}</strong> 节</span>
                </div>
                <div style="display:flex;gap:7px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary" style="flex:1;" id="btnPunchSanda">✦ 今天打完 1 节散打（领贴纸）</button>
                  ${renderPrivPhotoBtn("sport_sanda", "散打燃脂紧致蜕变记录", "打完散打记录紧致度与神采状态")}
                </div>
              </div>
            ` : `<div class="wish-blank-frame" style="margin:0;">等正式报散打课后点右上角一键唤醒</div>`}
          </section>

          <section class="card card-dormant" style="margin-bottom:0;">
            <div class="card-header">
              <div>
                <h2 class="card-title"><i class="sparkle">✦</i>健身房塑形 · ${state.gym.active ? "上新货架运行中" : "冷启动休眠舱"}<i class="sparkle">✦</i></h2>
                <p class="card-desc">像店铺上新一样：去健身房前定好练什么随时上架新课包。</p>
              </div>
              <button type="button" class="btn btn-sm ${state.gym.active ? "btn-ghost" : "btn-soft"}" id="btnToggleGym">
                ${state.gym.active ? "切回休眠" : "开启货架"}
              </button>
            </div>
            ${state.gym.active ? `
              <div>
                ${state.gym.customCards.map((c) => `
                  <div class="task-row">
                    <span style="font-size:13.5px;font-weight:600;">${escapeHtml(c)}</span>
                    <button type="button" class="btn btn-sm btn-primary" data-gym-done="${escapeHtml(c)}">练完打卡</button>
                  </div>
                `).join("")}
                <div style="display:flex;gap:6px;margin-top:8px;">
                  <input id="inpNewGymCard" class="input" style="flex:1;" placeholder="上架新健身课或器械组..." />
                  <button type="button" class="btn btn-soft" id="btnAddGymCard">＋上新</button>
                </div>
              </div>
            ` : `<div class="wish-blank-frame" style="margin:0;">准备去健身房时点右上角开启专属上新货架</div>`}
          </section>
        </div>
      ` : ""}
    `;

    const btnWall = document.getElementById("btnToggleWall100");
    if (btnWall) btnWall.onclick = () => { sportWallOpen = !sportWallOpen; renderAll(); };
    container.querySelectorAll("[data-szone]").forEach((b) => {
      b.onclick = () => { sportSubZone = b.getAttribute("data-szone"); renderAll(); };
    });
    container.querySelectorAll("[data-jump-szone]").forEach((b) => {
      b.onclick = () => { sportSubZone = b.getAttribute("data-jump-szone"); renderAll(); };
    });

    const btnCB = document.getElementById("btnCheckBreath");
    if (btnCB) btnCB.onclick = () => { state.todayBreathDone = !state.todayBreathDone; saveState(); renderAll(); };
    const btnOB = document.getElementById("btnOpenBreather");
    if (btnOB) btnOB.onclick = openBreatherModal;
    container.querySelectorAll("[data-micro]").forEach((b) => {
      b.onclick = () => { const id = b.getAttribute("data-micro"); state.todayMicros[id] = !state.todayMicros[id]; saveState(); renderAll(); };
    });
    const btnCH = document.getElementById("btnCheckHip");
    if (btnCH) btnCH.onclick = () => { state.todayHipDone = !state.todayHipDone; saveState(); renderAll(); };
    const inpHV = document.getElementById("inpHipVideo");
    if (inpHV) {
      inpHV.onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        if (localHipVideoUrl) URL.revokeObjectURL(localHipVideoUrl);
        localHipVideoUrl = URL.createObjectURL(f);
        renderAll();
      };
    }
    container.querySelectorAll("[data-barre-done]").forEach((b) => {
      b.onclick = () => {
        const day = parseInt(b.getAttribute("data-barre-done"), 10);
        state.barreDoneDays[day] = !state.barreDoneDays[day];
        if (state.barreDoneDays[day]) completeMainSportToday(`芭杆14天挑战 Day ${day}`);
        else { saveState(); renderAll(); }
      };
    });
    container.querySelectorAll("[data-finish-mw]").forEach((b) => {
      b.onclick = () => completeMainSportToday(b.getAttribute("data-finish-mw"));
    });
    const inpBpH = document.getElementById("inpBpH");
    if (inpBpH) inpBpH.onchange = (e) => { state.bodyProfile.height = parseFloat(e.target.value) || 171; saveState(); renderAll(); };
    const inpBpW = document.getElementById("inpBpW");
    if (inpBpW) inpBpW.onchange = (e) => { state.bodyProfile.weight = parseFloat(e.target.value) || 54; saveState(); renderAll(); };
    container.querySelectorAll("[data-m-kind]").forEach((inp) => {
      inp.onchange = () => { state.bodyProfile[inp.getAttribute("data-m-kind")][inp.getAttribute("data-m-id")] = inp.value; saveState(); renderAll(); };
    });
    const btnTS = document.getElementById("btnToggleSanda");
    if (btnTS) btnTS.onclick = () => { state.sanda.active = !state.sanda.active; saveState(); renderAll(); };
    const inpSTot = document.getElementById("inpSandaTotal");
    if (inpSTot) inpSTot.onchange = () => { state.sanda.totalLessons = parseInt(inpSTot.value, 10) || 20; saveState(); renderAll(); };
    const btnPunch = document.getElementById("btnPunchSanda");
    if (btnPunch) btnPunch.onclick = () => { state.sanda.usedLessons += 1; state.sanda.logs.push(todayStr()); completeMainSportToday("线下散打课 1 节"); };
    const btnTG = document.getElementById("btnToggleGym");
    if (btnTG) btnTG.onclick = () => { state.gym.active = !state.gym.active; saveState(); renderAll(); };
    const btnAddGym = document.getElementById("btnAddGymCard");
    if (btnAddGym) {
      btnAddGym.onclick = () => {
        const v = (document.getElementById("inpNewGymCard").value || "").trim();
        if (!v) return;
        state.gym.customCards.push(v);
        saveState();
        renderAll();
      };
    }
    container.querySelectorAll("[data-gym-done]").forEach((b) => {
      b.onclick = () => completeMainSportToday("健身课：" + b.getAttribute("data-gym-done"));
    });
    bindCourseUrlEditors(container);
    bindPrivPhotoButtons(container);
  }

  function completeMainSportToday(workoutName) {
    state.todayMainWorkout = workoutName;
    const t = todayStr();
    if (!state.wall100Days.includes(t)) state.wall100Days.push(t);
    grantDraw("sport", `练完《${workoutName}》并点亮百格墙`);
    saveState();
    renderAll();
  }

  // ==================== 4. 变美（擦脸面膜刮痧 · 脂溢性皮炎7步洗头&黑芝麻梳头 · 维生素 · 身体护理防撞） ====================
  function getDueBadge(lastDate, intervalDays, unitLabel) {
    const t = todayStr();
    if (!lastDate) return { due: true, text: `今日可做（每 ${intervalDays} 天 1 次）`, cls: "badge-pink" };
    const diff = daysBetween(lastDate, t);
    if (diff === 0) return { due: false, doneToday: true, text: "✓ 今天已做过", cls: "badge-mint" };
    if (diff >= intervalDays) return { due: true, text: `已隔 ${diff} 天 · 今天该做啦`, cls: "badge-pink" };
    return { due: false, text: `已隔 ${diff} 天 · 还差 ${intervalDays - diff} 天${unitLabel || ""}`, cls: "badge-muted" };
  }

  function renderBeauty(container) {
    const t = todayStr();
    const bc = state.todayBeautyChecks;
    const { img: dogImg } = getCompanion();
    const bowlSticker = STICKERS.small.find((s) => s.id === "S05-01");
    const bowlImg = stickerSrc(bowlSticker ? bowlSticker.img : "assets/stickers_couture/small/CS-17.webp");

    const maskInfo = getDueBadge(state.lastDates.mask, state.maskIntervalDays);
    const guashaInfo = getDueBadge(state.lastDates.guasha, 3);
    const browTrimInfo = getDueBadge(state.lastDates.browTrim, 6);
    const lotionInfo = getDueBadge(state.lastDates.lotion, 2);
    const acidInfo = getDueBadge(state.lastDates.acid, state.acidIntervalDays);
    const milkInfo = getDueBadge(state.lastDates.milkbath, 10);
    const depilInfo = getDueBadge(state.lastDates.hairRemoval, 15);

    const daysSinceDepil = state.lastDates.hairRemoval ? daysBetween(state.lastDates.hairRemoval, t) : 999;
    const milkToday = state.lastDates.milkbath === t;
    const acidBlockedReason = state.skinSensitiveToday
      ? "当前开启了『起皮/刺痛』修护保护，今日暂停刷酸只涂保湿乳"
      : (daysSinceDepil <= 2 ? `距上次脱毛仅 ${daysSinceDepil} 天（48h保护期内禁同部位刷酸！）`
      : (milkToday ? "今晚已泡奶浴，建议直接涂保湿身体乳，错开刷酸" : null));

    const hc = state.hairCycle;
    const drugDaysUsed = Math.max(0, daysBetween(hc.drugStartDate, t) || 0);
    const drugDaysLeft = Math.max(0, 60 - drugDaysUsed);
    const offsetFromAnchor = daysBetween(hc.anchorDate, t) || 0;
    const todayStepIdx = ((hc.anchorStepIdx + offsetFromAnchor) % 7 + 7) % 7;
    const todayHairStep = CATALOG.shampooCycle[todayStepIdx];
    const todayHairName = todayHairStep.key === "med" ? hc.drugName : (todayHairStep.key === "ha" ? "玻尿酸温和洗发" : "休息不洗养屏障");
    const dogLeftPct = [10, 38, 66, 88][Math.min(3, state.lotionBowlCount)];

    let todayDoneTotal = Object.values(bc).filter(Boolean).length;
    Object.values(state.lastDates).forEach((d) => { if (d === t) todayDoneTotal += 1; });
    if (hc.doneDates[t]) todayDoneTotal += 1;
    const beautyPct = Math.min(100, Math.round((todayDoneTotal / 3) * 100));

    container.innerHTML = `
      <!-- 变美页顶部棉花面纱犬护肤沙龙横幅 -->
      <div class="room-hero-banner">
        <div>
          <span class="hero-ribbon-tag">✦ 极干皮养屏障 · 今日洗头排班：${todayHairName}</span>
          <h2 class="hero-main-title">水润小脸 · 浓密秀发 · 全身丝滑梳妆房</h2>
          <p class="hero-sub-copy">当天完成任意 3 项日常擦脸、养发、维他命或周期护理，即领今日变美贴纸。</p>
          <div style="display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap;">
            <div style="flex:1;min-width:165px;max-width:270px;">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:2px;">
                <span>今日已打卡 <strong>${todayDoneTotal} / 3+</strong> 项</span>
                <span style="color:var(--primary-deep);">${state.rewardedToday.beauty ? "✓ 贴纸已入账" : `${beautyPct}%`}</span>
              </div>
              ${renderPuppyProgressBar(beautyPct)}
            </div>
            <button type="button" class="btn btn-sm ${state.skinSensitiveToday ? "btn-primary" : "btn-ghost"}" style="margin-bottom:2px;" id="btnToggleSensitive">
              ${state.skinSensitiveToday ? "起皮刺痛保护中" : "皮肤稳定正常"}
            </button>
          </div>
        </div>
        <div class="hero-art-cameo">
          <img class="hero-dog-img" src="assets/stickers_couture/companions/COMP-07.webp?v=20" alt="棉花面纱犬" />
          <img class="hero-prop-float" src="assets/stickers_couture/small/CS-37.webp?v=20" alt="玫瑰面霜罐" />
        </div>
      </div>

      <!-- 三大梳妆分区标签 -->
      <div class="subzone-bar">
        <button type="button" class="subzone-pill ${beautySubZone === "daily" ? "active" : ""}" data-bzone="daily">
          今日早晚必做
        </button>
        <button type="button" class="subzone-pill ${beautySubZone === "cycle" ? "active" : ""}" data-bzone="cycle">
          周期护理与润肤碗
        </button>
        <button type="button" class="subzone-pill ${beautySubZone === "hair" ? "active" : ""}" data-bzone="hair">
          脂溢性皮炎洗头排期 <span class="subzone-count">剩${drugDaysLeft}天</span>
        </button>
      </div>

      ${beautySubZone === "daily" ? `
        <!-- 框1：晨昏擦脸 × 养发双修 2×2 精致插画宫格 -->
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>晨昏水润护脸 ＆ 浓密养发每日四件套<i class="sparkle">✦</i></h2>
              <p class="card-desc">极干皮早防晒晚厚涂，配合 10g 纯熟黑芝麻与 5 分钟宽齿慢梳养毛囊。</p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${renderPrivPhotoBtn("beauty_face_skin", "素颜水润肤质 & 细腻度对比册", "窗边固定自然光拍素颜面颊与鼻翼，看极干皮慢慢养出水润光泽", "素颜肤质照")}
              ${renderPrivPhotoBtn("beauty_hairline", "头顶发缝 & 额角小绒毛生长对比册", "低头同角度拍头顶发缝与额角发际线，每半月拍一张，亲眼看见炸出来的新小绒毛", "发缝绒毛照")}
            </div>
          </div>

          <div class="bento-2col">
            <div class="boudoir-tile ${bc.amFace ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge badge-pink" style="margin-bottom:5px;">晨光水润屏障</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">早间擦脸 · 保湿霜与防晒</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">温水轻洗不拔干 · 顺纹理轻按吸收</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-01.webp?v=20" alt="香水晨露" />
              </div>
              <div class="boudoir-foot">
                <span style="font-size:12px;color:var(--text-muted);">${bc.amFace ? "✓ 早间已水润出门" : "起床洗漱顺手勾"}</span>
                <button type="button" class="check-circle" data-bcheck="amFace">${bc.amFace ? "✓" : ""}</button>
              </div>
            </div>

            <div class="boudoir-tile ${bc.pmFace ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge badge-mint" style="margin-bottom:5px;">${getCurfewTimeStr()} 黄金修护</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">晚间擦脸 · 趁微湿厚涂面霜</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">收工后温和洁面，封住整晚水分</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-37.webp?v=20" alt="玫瑰面霜" />
              </div>
              <div class="boudoir-foot">
                <span style="font-size:12px;color:var(--text-muted);">${bc.pmFace ? "✓ 晚间修护已封层" : `${getCurfewTimeStr()} 收工后涂抹`}</span>
                <button type="button" class="check-circle" data-bcheck="pmFace">${bc.pmFace ? "✓" : ""}</button>
              </div>
            </div>

            <div class="boudoir-tile ${bc.sesame10g ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge badge-amber" style="margin-bottom:5px;">定量不催头油</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">1 小平勺（10g）纯熟黑芝麻粉</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">严控不超 15g，补铁锌维E养发根</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-44.webp?v=20" alt="青瓷黑芝麻罐" />
              </div>
              <div class="boudoir-foot">
                <span style="font-size:12px;color:var(--text-muted);">${bc.sesame10g ? "✓ 今日 10g 已吃" : "早餐或加餐挖一平勺"}</span>
                <button type="button" class="check-circle" data-bcheck="sesame10g">${bc.sesame10g ? "✓" : ""}</button>
              </div>
            </div>

            <div class="boudoir-tile ${bc.comb5min ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge badge-pink" style="margin-bottom:5px;">头皮微循环</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">干发宽齿梳轻柔梳头 5 分钟</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">绝不拉扯湿发、不硬刮头皮</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-02.webp?v=20" alt="珍珠宽齿梳" />
              </div>
              <div class="boudoir-foot">
                <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm btn-soft" id="btnCombTimer">✦ 开启 5 分钟计时</button>
                  ${renderPrivPhotoBtn("beauty_hairline", "头顶发缝 & 额角小绒毛生长对比册", "低头同角度拍头顶发缝与额角发际线，见证黑芝麻+梳头养出的新生小碎发", "发缝记录")}
                </div>
                <button type="button" class="check-circle" data-bcheck="comb5min">${bc.comb5min ? "✓" : ""}</button>
              </div>
            </div>
          </div>
        </section>

        <!-- 框2：每日随餐维生素三格珍珠贝母药盒 -->
        <section class="card">
          <div class="card-header">
            <div style="display:flex;align-items:center;gap:10px;">
              <img src="assets/stickers_couture/small/CS-43.webp?v=20" alt="珍珠维他命盒" style="width:46px;height:46px;object-fit:contain;" />
              <div>
                <h2 class="card-title">每日随餐内服维他命三格盒</h2>
                <p class="card-desc">D3+K2 随含油脂正餐吸收翻倍；复合 B 白天吃照顾头皮水油代谢。</p>
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-primary" id="btnAllVitamins">✦ 一键全吃了</button>
          </div>

          <div class="bento-3col">
            <div class="boudoir-tile ${bc.vitB ? "done" : ""}" style="padding:12px;cursor:pointer;" data-bcheck="vitB">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-amber">早/午饭后</span>
                <span class="check-circle ${bc.vitB ? "checked" : ""}">${bc.vitB ? "✓" : ""}</span>
              </div>
              <div class="task-label" style="font-family:var(--title-font);font-size:16px;font-weight:600;margin-top:4px;">复合维生素 B</div>
              <div style="font-size:11.5px;color:var(--text-muted);">稳头皮控油与精力代谢</div>
            </div>

            <div class="boudoir-tile ${bc.vitC ? "done" : ""}" style="padding:12px;cursor:pointer;" data-bcheck="vitC">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-pink">日间随餐</span>
                <span class="check-circle ${bc.vitC ? "checked" : ""}">${bc.vitC ? "✓" : ""}</span>
              </div>
              <div class="task-label" style="font-family:var(--title-font);font-size:16px;font-weight:600;margin-top:4px;">维生素 C</div>
              <div style="font-size:11.5px;color:var(--text-muted);">抗氧化提亮透白气色</div>
            </div>

            <div class="boudoir-tile ${bc.vitD3K2 ? "done" : ""}" style="padding:12px;cursor:pointer;" data-bcheck="vitD3K2">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-mint">随有油正餐</span>
                <span class="check-circle ${bc.vitD3K2 ? "checked" : ""}">${bc.vitD3K2 ? "✓" : ""}</span>
              </div>
              <div class="task-label" style="font-family:var(--title-font);font-size:16px;font-weight:600;margin-top:4px;">维生素 D3 + K2</div>
              <div style="font-size:11.5px;color:var(--text-muted);">脂溶性协同吸收护骨养发</div>
            </div>
          </div>
        </section>
      ` : ""}

      ${beautySubZone === "cycle" ? `
        <!-- 框1：小狗吃玫瑰骨瓷碗身体乳跑道 + 6项周期护理双栏沙龙宫格 -->
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>周期精致护理 ＆ 自动错峰护屏障<i class="sparkle">✦</i></h2>
              <p class="card-desc">涂身体乳喂小狗吃玫瑰骨瓷碗；脱毛前后 48 小时与敏感期自动锁住刷酸防烂脸伤皮。</p>
            </div>
          </div>

          <div class="puppy-track" style="margin-bottom:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:13.5px;font-weight:600;">
              <span>✦ 全身丝滑保湿身体乳（每 2 天 1 次）</span>
              <span class="badge ${lotionInfo.cls}">${lotionInfo.text} · 骨瓷碗进度 ${state.lotionBowlCount}/3</span>
            </div>
            <div class="track-bar-wrap">
              <div class="track-line"><div class="track-line-fill" style="width:${(state.lotionBowlCount / 3) * 100}%;"></div></div>
              <img class="track-dog" src="${dogImg}" style="left:${dogLeftPct}%;" alt="小狗" />
              <img class="track-bowl" src="${bowlImg}" alt="玫瑰骨瓷碗" />
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--text-muted);">
              <span>累计喂满 <strong>${state.lotionBowlTotalWeeks}</strong> 碗 · 漏涂绝不清零</span>
              <button type="button" class="btn btn-sm ${lotionInfo.doneToday ? "btn-mint" : "btn-primary"}" data-cycle-done="lotion">
                ${lotionInfo.doneToday ? "✓ 今晚已涂香香" : "✦ 涂完喂小狗 +1"}
              </button>
            </div>
          </div>

          <div class="bento-2col">
            <div class="boudoir-tile ${maskInfo.doneToday ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge ${maskInfo.cls}" style="margin-bottom:5px;">${maskInfo.text}</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">敷补水修护面膜</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">
                    极干皮防过度水合：每
                    <select id="selMaskDays" class="select" style="padding:1px 5px;font-size:11.5px;">
                      <option value="2" ${state.maskIntervalDays === 2 ? "selected" : ""}>2</option>
                      <option value="3" ${state.maskIntervalDays === 3 ? "selected" : ""}>3</option>
                      <option value="1" ${state.maskIntervalDays === 1 ? "selected" : ""}>1</option>
                    </select> 天 1 次
                  </div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-03.webp?v=20" alt="面膜粉扑" />
              </div>
              <div class="boudoir-foot">
                <span style="font-size:11.5px;color:var(--text-muted);">敷完清水轻冲后锁面霜</span>
                <button type="button" class="btn btn-sm ${maskInfo.doneToday ? "btn-mint" : "btn-soft"}" data-cycle-done="mask">${maskInfo.doneToday ? "✓ 今日已敷" : "今晚敷了"}</button>
              </div>
            </div>

            <div class="boudoir-tile ${guashaInfo.doneToday ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge ${state.skinSensitiveToday ? "badge-danger" : guashaInfo.cls}" style="margin-bottom:5px;">
                    ${state.skinSensitiveToday ? "敏感期暂停刮痧" : guashaInfo.text}
                  </span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">粉晶面部轻刮痧（一周 2 次）</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">涂足精华油 · 极轻力单向提拉下颌线（绝不干刮）</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-38.webp?v=20" alt="粉晶刮痧板" />
              </div>

              <!-- 专属放课框：可粘贴你喜欢的刮痧跟练链接，也可直接选本地视频在框内播放 -->
              <div style="background:var(--card-warm);border:1px dashed var(--border);border-radius:13px;padding:8px 9px;">
                <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                  <input id="inpGuashaUrl" class="input" style="flex:1;min-width:120px;padding:5px 9px;font-size:12px;" placeholder="把你的面部刮痧跟练课链接放进这里..." value="${escapeHtml((state.guashaConfig && state.guashaConfig.url) || "")}" />
                  <button type="button" class="btn btn-sm btn-soft" style="padding:4px 9px;font-size:11.5px;" id="btnSaveGuashaUrl">存入</button>
                </div>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px;">
                  ${state.guashaConfig && state.guashaConfig.url ? `
                    <a href="${escapeHtml(state.guashaConfig.url)}" target="_blank" rel="noopener" class="btn btn-sm btn-primary" style="text-decoration:none;padding:3px 10px;font-size:11.5px;">✦ 打开我的刮痧课 →</a>
                  ` : `<span style="font-size:11px;color:var(--text-muted);">粘入视频链接点「存入」，或直接选本地视频跟练</span>`}
                  <label class="btn btn-sm btn-ghost" style="cursor:pointer;padding:3px 8px;font-size:11px;margin-left:auto;">
                    选本地视频
                    <input type="file" id="inpGuashaLocalVideo" accept="video/*" style="display:none;" />
                  </label>
                </div>
                ${localGuashaVideoUrl ? `
                  <video src="${localGuashaVideoUrl}" controls playsinline style="width:100%;border-radius:11px;max-height:190px;background:#000;margin-top:7px;"></video>
                ` : ""}
              </div>

              <div class="boudoir-foot">
                <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                  ${renderPrivPhotoBtn("beauty_guasha_jaw", "粉晶面部轻刮痧 · 下颌线与轮廓对比册", "刮痧后同光线拍正脸与45度侧脸下颌线，看水肿消退与轮廓紧致提升", "下颌线对比")}
                </div>
                <button type="button" class="btn btn-sm ${guashaInfo.doneToday ? "btn-mint" : "btn-soft"}" data-cycle-done="guasha" ${state.skinSensitiveToday ? "disabled" : ""}>${guashaInfo.doneToday ? "✓ 已刮" : "刮完打卡"}</button>
              </div>
            </div>

            <div class="boudoir-tile ${acidInfo.doneToday ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge ${acidBlockedReason ? "badge-danger" : acidInfo.cls}" style="margin-bottom:5px;">
                    ${acidBlockedReason ? "防刺激保护锁" : acidInfo.text}
                  </span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">身体局部刷酸（关节/鸡皮处）</div>
                  <div style="font-size:11.8px;color:var(--text-muted);margin-top:3px;">
                    ${acidBlockedReason || "干皮缓冲法：涂酸15分钟后叠涂温和身体乳"}
                  </div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-39.webp?v=20" alt="精华滴管" />
              </div>
              <div class="boudoir-foot">
                <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                  <select id="selAcidDays" class="select" style="padding:2px 6px;font-size:11.5px;">
                    <option value="7" ${state.acidIntervalDays === 7 ? "selected" : ""}>耐受期 7天1次</option>
                    <option value="4" ${state.acidIntervalDays === 4 ? "selected" : ""}>稳定期 4天1次</option>
                  </select>
                  ${renderPrivPhotoBtn("beauty_body_skin", "身体刷酸+身体乳 · 关节滑嫩肤质对比册", "同光线拍手肘、膝盖或小臂局部肤质，看鸡皮与暗沉一天天变滑嫩", "身体肤质照")}
                </div>
                <button type="button" class="btn btn-sm ${acidInfo.doneToday ? "btn-mint" : "btn-soft"}" data-cycle-done="acid" ${acidBlockedReason ? "disabled" : ""}>${acidInfo.doneToday ? "✓ 已刷" : "刷酸打卡"}</button>
              </div>
            </div>

            <div class="boudoir-tile ${milkInfo.doneToday ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge ${milkInfo.cls}" style="margin-bottom:5px;">${milkInfo.text}</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">玫瑰温水奶浴（每 10 天 1 次）</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">水温不超 39℃ 防干痒，出浴趁湿涂乳</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-21.webp?v=20" alt="泡泡软毛刷" />
              </div>
              <div class="boudoir-foot">
                <span style="font-size:11.5px;color:var(--text-muted);">自动与刷酸日错峰</span>
                <button type="button" class="btn btn-sm ${milkInfo.doneToday ? "btn-mint" : "btn-soft"}" data-cycle-done="milkbath">${milkInfo.doneToday ? "✓ 已泡" : "奶浴打卡"}</button>
              </div>
            </div>

            <div class="boudoir-tile ${browTrimInfo.doneToday ? "done" : ""}">
              <div class="boudoir-top">
                <div>
                  <span class="badge ${browTrimInfo.cls}" style="margin-bottom:5px;">${browTrimInfo.text}</span>
                  <div class="task-label" style="font-size:14.5px;font-weight:600;">照母版清眉周小杂毛（每 6 天）</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">涂乳液润滑，只清母版框外小黑茬</div>
                </div>
                <img class="boudoir-art" src="assets/stickers_couture/small/CS-04.webp?v=20" alt="雕花手镜" />
              </div>
              <div class="boudoir-foot">
                ${renderPrivPhotoBtn("brow_master", "我的标准眉型母版 & 修眉进化私密册", "第1张存入店里修好的标准素眉母版照，以后每6天修完拍一张比对眉框干净度", "眉型母版册", "张")}
                <button type="button" class="btn btn-sm ${browTrimInfo.doneToday ? "btn-mint" : "btn-soft"}" data-cycle-done="browTrim">${browTrimInfo.doneToday ? "✓ 已清" : "清完打卡"}</button>
              </div>
            </div>

            <div class="boudoir-tile ${depilInfo.doneToday ? "done" : ""}">
              ${!state.hairRemovalGraduated ? `
                <div class="boudoir-top">
                  <div>
                    <span class="badge ${depilInfo.cls}" style="margin-bottom:5px;">${depilInfo.text}</span>
                    <div class="task-label" style="font-size:14.5px;font-weight:600;">温和脱毛（每 15 天 · 可毕业）</div>
                    <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">打卡后自动锁定前后 48h 禁刷酸</div>
                  </div>
                  <img class="boudoir-art" src="assets/stickers_couture/small/CS-31.webp?v=20" alt="华夫格浴巾" />
                </div>
                <div class="boudoir-foot">
                  <button type="button" class="btn btn-sm btn-ghost" id="btnGradDepil">脱完毕业</button>
                  <button type="button" class="btn btn-sm ${depilInfo.doneToday ? "btn-mint" : "btn-soft"}" data-cycle-done="hairRemoval">${depilInfo.doneToday ? "✓ 已脱" : "脱毛打卡"}</button>
                </div>
              ` : `
                <div style="display:flex;align-items:center;justify-content:space-between;height:100%;">
                  <span style="color:var(--mint);font-weight:600;">✦ 脱毛已圆满毕业归档</span>
                  <button type="button" class="btn btn-sm btn-ghost" id="btnReopenDepil">重开</button>
                </div>
              `}
            </div>
          </div>
        </section>

        <!-- 框2：美肌汁 & 胸部护理 双栏冷启动舱 -->
        <div class="bento-2col">
          <section class="card card-dormant" style="margin-bottom:0;">
            <div class="card-header">
              <div>
                <h2 class="card-title"><i class="sparkle">✦</i>美肌汁 · ${state.glowJuiceConfig.active ? "已开启" : "冷启动待机"}<i class="sparkle">✦</i></h2>
                <p class="card-desc">番茄+苹果+胡萝卜+熟蛋黄+黑胡椒+姜黄+温水。</p>
              </div>
              <button type="button" class="btn btn-sm ${state.glowJuiceConfig.active ? "btn-ghost" : "btn-soft"}" id="btnToggleJuice">
                ${state.glowJuiceConfig.active ? "休眠" : "唤醒"}
              </button>
            </div>
            ${state.glowJuiceConfig.active ? `
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button type="button" class="btn btn-sm ${bc.glowJuice ? "btn-mint" : "btn-primary"}" data-bcheck="glowJuice">
                  ${bc.glowJuice ? "✓ 今天已喝美肌汁" : "喝完一杯打卡"}
                </button>
                <button type="button" class="btn btn-sm btn-soft" id="btnSendJuiceToCart">7样原料入采购单</button>
              </div>
            ` : `<div class="wish-blank-frame" style="margin:0;">想喝时点右上角唤醒，平时不算漏卡</div>`}
          </section>

          <section class="card card-dormant" style="margin-bottom:0;">
            <div class="card-header">
              <div>
                <h2 class="card-title"><i class="sparkle">✦</i>胸部护理槽 · ${state.chestConfig.active ? "已开启" : "冷启动待机"}<i class="sparkle">✦</i></h2>
                <p class="card-desc">找好温和保湿或胸廓跟练视频后粘进来顺手打卡。</p>
              </div>
              <button type="button" class="btn btn-sm ${state.chestConfig.active ? "btn-ghost" : "btn-soft"}" id="btnToggleChest">
                ${state.chestConfig.active ? "休眠" : "唤醒"}
              </button>
            </div>
            ${state.chestConfig.active ? `
              <div style="display:flex;gap:6px;margin-bottom:8px;">
                <input id="inpChestUrl" class="input" style="flex:1;" placeholder="粘贴护理视频链接..." value="${escapeHtml(state.chestConfig.url || "")}" />
                <button type="button" class="btn btn-sm btn-soft" id="btnSaveChestUrl">存</button>
              </div>
              <div style="display:flex;gap:8px;">
                ${state.chestConfig.url ? `<a href="${escapeHtml(state.chestConfig.url)}" target="_blank" rel="noopener" class="btn btn-sm btn-soft" style="text-decoration:none;">打开跟练</a>` : ""}
                <button type="button" class="btn btn-sm ${bc.chestCare ? "btn-mint" : "btn-primary"}" data-bcheck="chestCare">${bc.chestCare ? "✓ 今日已做" : "完成打卡"}</button>
              </div>
            ` : `<div class="wish-blank-frame" style="margin:0;">找到心仪课程后点右上角一键唤醒</div>`}
          </section>
        </div>
      ` : ""}

      ${beautySubZone === "hair" ? `
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>脂溢性皮炎 7 步动态洗头表 ＆ 60 天防耐药管家<i class="sparkle">✦</i></h2>
              <p class="card-desc">
                当前药用洗剂：<strong>${hc.drugName}</strong>（累计已洗 <strong>${hc.drugUsedCount}</strong> 回）·
                ${hc.drugName === "酮康唑"
                  ? `距满 2 个月换二硫化硒防耐药还剩 <strong style="color:${drugDaysLeft <= 7 ? "var(--danger)" : "var(--mint)"};">${drugDaysLeft} 天</strong>`
                  : "当前处于二硫化硒轮换养护期"}
              </p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              ${renderPrivPhotoBtn("beauty_hairline", "头皮状态 & 发缝绒毛私密对比册", "记录科学洗头+养发期间头皮清爽度与发缝变密轨迹", "头皮发缝照")}
              <button type="button" class="btn btn-sm btn-soft" id="btnSwitchHairDrug">
                切换${hc.drugName === "酮康唑" ? "二硫化硒" : "酮康唑"}
              </button>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-size:12.5px;">
            <span><strong>未来 7 天洗头排班</strong>（哪天临时改洗了哪瓶，点下方按钮一键重排全周）：</span>
            <label style="color:var(--text-muted);">
              本轮首洗日 <input type="date" id="inpDrugStart" value="${hc.drugStartDate}" class="input" style="padding:3px 7px;font-size:12px;" />
            </label>
          </div>

          <div class="hair-grid">
            ${Array.from({ length: 7 }, (_, off) => {
              const dStr = addDaysStr(t, off);
              const step = CATALOG.shampooCycle[(todayStepIdx + off) % 7];
              const dispName = step.key === "med" ? hc.drugName : (step.key === "ha" ? "玻尿酸" : "休息不洗");
              const doneVal = hc.doneDates[dStr];
              return `
                <div class="hair-day ${step.key}">
                  <div style="font-weight:600;">${off === 0 ? "✦ 今天" : formatShortDate(dStr)}</div>
                  <div style="font-family:var(--title-font);font-size:14.5px;font-weight:700;margin-top:4px;">${dispName}</div>
                  ${doneVal ? `<div style="color:var(--mint);font-weight:700;margin-top:3px;">✓ 已记${doneVal}</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:14px;padding-top:12px;border-top:1px dashed var(--border);align-items:center;font-size:12.5px;">
            <span style="color:var(--text-muted);font-weight:600;">按今天实际洗了哪瓶校准循环：</span>
            <button type="button" class="btn btn-sm btn-primary" data-hair-today="med">今天洗了${hc.drugName}</button>
            <button type="button" class="btn btn-sm btn-soft" data-hair-today="ha_after_rest">洗了玻尿酸 (明接${hc.drugName})</button>
            <button type="button" class="btn btn-sm btn-soft" data-hair-today="ha_after_med">洗了玻尿酸 (明接休息)</button>
            <button type="button" class="btn btn-sm btn-ghost" data-hair-today="rest">今天休息没洗</button>
          </div>
        </section>
      ` : ""}
    `;

    container.querySelectorAll("[data-bzone]").forEach((b) => {
      b.onclick = () => { beautySubZone = b.getAttribute("data-bzone"); renderAll(); };
    });

    const btnSens = document.getElementById("btnToggleSensitive");
    if (btnSens) btnSens.onclick = () => { state.skinSensitiveToday = !state.skinSensitiveToday; saveState(); renderAll(); };

    container.querySelectorAll("[data-bcheck]").forEach((b) => {
      b.onclick = () => {
        const k = b.getAttribute("data-bcheck");
        state.todayBeautyChecks[k] = !state.todayBeautyChecks[k];
        saveState();
        checkBeautyReward();
        renderAll();
      };
    });

    const btnVitAll = document.getElementById("btnAllVitamins");
    if (btnVitAll) {
      btnVitAll.onclick = () => {
        state.todayBeautyChecks.vitB = true;
        state.todayBeautyChecks.vitC = true;
        state.todayBeautyChecks.vitD3K2 = true;
        saveState();
        checkBeautyReward();
        showToast("今日三样随餐维他命已全部打卡！");
        renderAll();
      };
    }

    const selMask = document.getElementById("selMaskDays");
    if (selMask) selMask.onchange = (e) => { state.maskIntervalDays = parseInt(e.target.value, 10) || 3; saveState(); renderAll(); };
    const selAcid = document.getElementById("selAcidDays");
    if (selAcid) selAcid.onchange = (e) => { state.acidIntervalDays = parseInt(e.target.value, 10) || 7; saveState(); renderAll(); };

    container.querySelectorAll("[data-cycle-done]").forEach((b) => {
      b.onclick = () => {
        const key = b.getAttribute("data-cycle-done");
        if (state.lastDates[key] === t) {
          state.lastDates[key] = null;
          if (key === "lotion" && state.lotionBowlCount > 0) state.lotionBowlCount -= 1;
        } else {
          state.lastDates[key] = t;
          if (key === "lotion") {
            state.lotionBowlCount += 1;
            if (state.lotionBowlCount >= 3) {
              state.lotionBowlCount = 0;
              state.lotionBowlTotalWeeks += 1;
              showToast("小狗吃到玫瑰骨瓷碗主粮啦！身体滑溜溜达成！");
            }
          }
        }
        saveState();
        checkBeautyReward();
        renderAll();
      };
    });

    const btnSHD = document.getElementById("btnSwitchHairDrug");
    if (btnSHD) {
      btnSHD.onclick = () => {
        const next = hc.drugName === "酮康唑" ? "二硫化硒" : "酮康唑";
        hc.drugName = next;
        hc.drugStartDate = todayStr();
        hc.drugUsedCount = 0;
        saveState();
        showToast(`已切换洗剂为「${next}」，重新开启 60 天周期计时`);
        renderAll();
      };
    }
    const inpDS = document.getElementById("inpDrugStart");
    if (inpDS) inpDS.onchange = (e) => { if (e.target.value) { hc.drugStartDate = e.target.value; saveState(); renderAll(); } };

    container.querySelectorAll("[data-hair-today]").forEach((b) => {
      b.onclick = () => {
        const mode = b.getAttribute("data-hair-today");
        hc.anchorDate = t;
        if (mode === "med") {
          hc.anchorStepIdx = 0;
          if (hc.doneDates[t] !== hc.drugName) hc.drugUsedCount += 1;
          hc.doneDates[t] = hc.drugName;
        } else if (mode === "ha_after_rest") {
          hc.anchorStepIdx = 6;
          hc.doneDates[t] = "玻尿酸";
        } else if (mode === "ha_after_med") {
          hc.anchorStepIdx = 1;
          hc.doneDates[t] = "玻尿酸";
        } else {
          hc.anchorStepIdx = 2;
          hc.doneDates[t] = "休息";
        }
        saveState();
        checkBeautyReward();
        showToast("洗头循环起点已按今天校准顺延！");
        renderAll();
      };
    });

    const btnCT = document.getElementById("btnCombTimer");
    if (btnCT) {
      btnCT.onclick = () => {
        openSimpleCountdownModal("干发轻柔梳头 / 指腹放松", 300, "从发尾理顺再慢梳头皮，不刮痛头皮～", () => {
          state.todayBeautyChecks.comb5min = true;
          saveState();
          checkBeautyReward();
          renderAll();
        });
      };
    }
    const btnGrad = document.getElementById("btnGradDepil");
    if (btnGrad) btnGrad.onclick = () => { state.hairRemovalGraduated = true; saveState(); showToast("恭喜脱毛毕业！"); renderAll(); };
    const btnReopen = document.getElementById("btnReopenDepil");
    if (btnReopen) btnReopen.onclick = () => { state.hairRemovalGraduated = false; saveState(); renderAll(); };

    const btnTJ = document.getElementById("btnToggleJuice");
    if (btnTJ) btnTJ.onclick = () => { state.glowJuiceConfig.active = !state.glowJuiceConfig.active; saveState(); renderAll(); };
    const btnJuiceCart = document.getElementById("btnSendJuiceToCart");
    if (btnJuiceCart) {
      btnJuiceCart.onclick = () => {
        CATALOG.glowJuiceIngredients.forEach((ing) => {
          if (!state.food.shoppingList.some((x) => x.name === ing)) {
            state.food.shoppingList.push({ id: "sh_" + Math.random().toString(36).slice(2, 8), name: ing, done: false });
          }
        });
        saveState();
        showToast("已将美肌汁 7 样原料加入采购单！");
      };
    }
    const btnTC = document.getElementById("btnToggleChest");
    if (btnTC) btnTC.onclick = () => { state.chestConfig.active = !state.chestConfig.active; saveState(); renderAll(); };
    const btnSaveChest = document.getElementById("btnSaveChestUrl");
    if (btnSaveChest) {
      btnSaveChest.onclick = () => {
        state.chestConfig.url = (document.getElementById("inpChestUrl").value || "").trim();
        saveState();
        showToast("链接已保存！");
      };
    }
    const btnSaveGuasha = document.getElementById("btnSaveGuashaUrl");
    if (btnSaveGuasha) {
      btnSaveGuasha.onclick = () => {
        state.guashaConfig = state.guashaConfig || { url: "", title: "" };
        state.guashaConfig.url = (document.getElementById("inpGuashaUrl").value || "").trim();
        saveState();
        showToast(state.guashaConfig.url ? "✦ 粉晶面部刮痧跟练课已存好！" : "已清空刮痧课程链接");
        renderAll();
      };
    }
    const inpGuashaVid = document.getElementById("inpGuashaLocalVideo");
    if (inpGuashaVid) {
      inpGuashaVid.onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        if (localGuashaVideoUrl) URL.revokeObjectURL(localGuashaVideoUrl);
        localGuashaVideoUrl = URL.createObjectURL(f);
        showToast("本地刮痧跟练视频已载入框内！");
        renderAll();
      };
    }
    bindPrivPhotoButtons(container);
  }

  function checkBeautyReward() {
    const t = todayStr();
    const bc = state.todayBeautyChecks;
    let cnt = Object.values(bc).filter(Boolean).length;
    Object.values(state.lastDates).forEach((d) => { if (d === t) cnt += 1; });
    if (state.hairCycle.doneDates[t]) cnt += 1;
    if (cnt >= 3) grantDraw("beauty", "认真完成今日 3 项以上变美护理");
  }

  // ==================== 5. 化妆（顶部奶金约克夏试妆横幅 + 框内双栏课程卡 & 标准眉母版舱） ====================
  function renderMakeup(container) {
    let totalLessons = 0, doneLessons = 0, nextLesson = null;
    CATALOG.makeupStages.forEach((st) => {
      st.lessons.forEach((ls) => {
        totalLessons++;
        if (state.makeupDone[ls.id] && state.makeupDone[ls.id].done) doneLessons++;
        else if (!nextLesson) nextLesson = ls;
      });
    });
    const mkPct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;

    container.innerHTML = `
      <div class="room-hero-banner">
        <div>
          <span class="hero-ribbon-tag">✦ 极干皮零基础化妆台 · 已闯关 ${doneLessons} / ${totalLessons} 课</span>
          <h2 class="hero-main-title">先定干净标准眉 · 再练清透不起皮底妆</h2>
          <p class="hero-sub-copy">唐毅老师干皮留白底妆主线 + 程十安工具拆解，每次镜前练完 1 课或跟练 1 次即领化妆贴纸。</p>
          <div style="max-width:300px;">
            ${renderPuppyProgressBar(mkPct)}
          </div>
        </div>
        <div class="hero-art-cameo">
          <img class="hero-dog-img" src="assets/stickers_couture/companions/COMP-08.webp?v=20" alt="奶金约克夏" />
          <img class="hero-prop-float" src="assets/stickers_couture/small/CS-41.webp?v=20" alt="天鹅腮红盒" />
        </div>
      </div>

      <div class="subzone-bar">
        <button type="button" class="subzone-pill ${makeupSubZone === "lessons" ? "active" : ""}" data-mzone="lessons">
          零基础镜前闯关 & 跟练夹 <span class="subzone-count">${doneLessons}/${totalLessons}</span>
        </button>
        <button type="button" class="subzone-pill ${makeupSubZone === "brow" ? "active" : ""}" data-mzone="brow">
          标准眉型母版舱 <span class="subzone-count">${(state.photoCounts && state.photoCounts.brow_master) ? `🔒 ${state.photoCounts.brow_master}张` : "第0步"}</span>
        </button>
      </div>

      ${makeupSubZone === "lessons" ? `
        ${nextLesson ? `
          <section class="card">
            <div class="boudoir-tile" style="background:var(--hero-bg);">
              <div class="boudoir-top">
                <div>
                  <span class="badge badge-pink" style="margin-bottom:5px;">✦ 今日镜前推荐练这一步</span>
                  <h2 class="card-title" style="font-size:19px;">${nextLesson.title}</h2>
                  <p class="card-desc" style="margin-top:5px;">导师：<strong>${nextLesson.teacher}</strong> · 核心要领：${nextLesson.focus}</p>
                </div>
                <img src="assets/stickers_couture/small/CS-42.webp?v=20" alt="雕花口红" style="width:58px;height:58px;object-fit:contain;" />
              </div>
              <div class="boudoir-foot">
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  <a href="${escapeHtml(getCourseUrl(nextLesson))}" target="_blank" rel="noopener" class="btn btn-primary" style="text-decoration:none;">打开视频边看边练</a>
                  ${renderPrivPhotoBtn("makeup_" + nextLesson.id, `《${nextLesson.title}》练妆进化记录`, nextLesson.focus, "练妆记录", "次")}
                </div>
                <button type="button" class="btn btn-soft" data-mk-done="${nextLesson.id}">✓ 练完领今日贴纸</button>
              </div>
            </div>
          </section>
        ` : ""}

        ${CATALOG.makeupStages.map((st) => `
          <section class="card">
            <div class="card-header">
              <div>
                <span class="badge badge-pink">${st.badge}</span>
                <h2 class="card-title" style="margin-top:5px;">${st.title}</h2>
                <p class="card-desc">${st.desc}</p>
              </div>
            </div>
            <div class="bento-2col">
              ${st.lessons.map((ls, idx) => {
                const rec = state.makeupDone[ls.id] || {};
                return `
                  <div class="boudoir-tile ${rec.done ? "done" : ""}">
                    <div>
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;">
                        <span class="num-cameo">${idx + 1}</span>
                        <span class="badge badge-muted">${ls.teacher}</span>
                      </div>
                      <div class="task-label" style="font-size:14px;font-weight:600;line-height:1.4;">${ls.title}</div>
                      <div style="font-size:11.8px;color:var(--text-muted);margin-top:4px;line-height:1.45;">${ls.focus}</div>
                    </div>
                    <div class="boudoir-foot">
                      <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;">
                        <a href="${escapeHtml(getCourseUrl(ls))}" target="_blank" rel="noopener" class="btn btn-sm btn-soft" style="text-decoration:none;">直达教学 →</a>
                        <button type="button" class="btn btn-sm btn-ghost" style="padding:3px 6px;font-size:11px;" data-edit-course-url="${ls.id}" data-course-name="${escapeHtml(ls.title)}" data-default-url="${escapeHtml(ls.url)}" title="替换为你自选的单视频链接">换课</button>
                        ${renderPrivPhotoBtn("makeup_" + ls.id, `《${ls.title}》练妆进化记录`, ls.focus, "练妆记录", "次")}
                      </div>
                      <button type="button" class="check-circle" data-mk-done="${ls.id}">${rec.done ? "✓" : ""}</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </section>
        `).join("")}

        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>我的自选日常妆面跟练夹<i class="sparkle">✦</i></h2>
              <p class="card-desc">刷到喜欢的干净妆面随手粘进来，对着练完点「练完+1」同样领贴纸。</p>
            </div>
          </div>
          <div class="bento-2col">
            ${state.makeupFollowList.map((f) => `
              <div class="boudoir-tile">
                <div>
                  <span class="badge badge-pink" style="margin-bottom:4px;">累计已练 ${f.count || 0} 次</span>
                  <div style="font-size:14px;font-weight:600;">${escapeHtml(f.title)}</div>
                </div>
                <div class="boudoir-foot">
                  <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                    <a href="${escapeHtml(f.url)}" target="_blank" rel="noopener" class="btn btn-sm btn-soft" style="text-decoration:none;">打开视频</a>
                    ${renderPrivPhotoBtn("follow_" + f.id, `《${f.title}》每日跟练妆面进化册`, "同一自然光下拍完妆效果，看第1次跟练 vs 第N次跟练的底妆与眉眼精致度飞跃", "练妆记录", "次")}
                  </div>
                  <button type="button" class="btn btn-sm btn-primary" data-follow-prac="${f.id}">✦ 练完+1</button>
                </div>
              </div>
            `).join("")}
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:12px;padding:10px;border-radius:16px;background:var(--card-warm);border:1px dashed var(--border);">
            <input id="inpFollowTitle" class="input" style="flex:1;min-width:130px;" placeholder="妆面名称..." />
            <input id="inpFollowUrl" class="input" style="flex:1;min-width:150px;" placeholder="粘贴视频链接..." />
            <button type="button" class="btn btn-soft" id="btnAddFollow">＋收藏妆面</button>
          </div>
        </section>
      ` : ""}

      ${makeupSubZone === "brow" ? `
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title"><i class="sparkle">✦</i>我的「标准眉型母版 & 修眉进化册」（二级隐私保护）<i class="sparkle">✦</i></h2>
              <p class="card-desc">出去请专业修眉师修好第一次自然标准眉后，点下方锁扣按钮进入私密相册存入正脸素眉母版照（主页面默认隐藏绝不外露），以后每次顺框清杂毛都能并排对比。</p>
            </div>
          </div>
          <div class="wish-blank-frame" style="margin-bottom:0;padding:22px 16px;">
            <img src="assets/stickers_couture/small/CS-04.webp?v=20" alt="雕花手镜" style="width:54px;height:54px;object-fit:contain;margin-bottom:6px;" />
            <div style="font-family:var(--title-font);font-size:16px;margin-bottom:5px;">🔒 眉型母版照已置于二级隐私保护中</div>
            <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:12px;">去店里修眉记得叮嘱：「只要自然日常款清杂毛，千万别刮太细、别剃掉后半截眉尾！」</div>
            ${renderPrivPhotoBtn("brow_master", "我的标准眉型母版 & 修眉进化私密册", "第1张存入店里定型的标准素眉母版，后续每次修完或画完眉毛拍一张并排比对", "打开私密眉型母版册", "张")}
          </div>
        </section>
      ` : ""}
    `;

    container.querySelectorAll("[data-mzone]").forEach((b) => {
      b.onclick = () => { makeupSubZone = b.getAttribute("data-mzone"); renderAll(); };
    });

    container.querySelectorAll("[data-mk-done]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-mk-done");
        const cur = state.makeupDone[id] && state.makeupDone[id].done;
        state.makeupDone[id] = { done: !cur, date: todayStr() };
        if (!cur) grantDraw("makeup", "完成今日镜前化妆练习");
        saveState();
        renderAll();
      };
    });

    container.querySelectorAll("[data-follow-prac]").forEach((b) => {
      b.onclick = () => {
        const item = state.makeupFollowList.find((x) => x.id === b.getAttribute("data-follow-prac"));
        if (!item) return;
        item.count = (item.count || 0) + 1;
        grantDraw("makeup", `完成妆面跟练《${item.title}》`);
        saveState();
        renderAll();
      };
    });

    const btnAF = document.getElementById("btnAddFollow");
    if (btnAF) {
      btnAF.onclick = () => {
        const title = (document.getElementById("inpFollowTitle").value || "").trim();
        const url = (document.getElementById("inpFollowUrl").value || "").trim();
        if (!title || !url) return showToast("填一下妆面名字和链接哦");
        state.makeupFollowList.push({ id: "mf_" + Date.now(), title, url, count: 0 });
        saveState();
        renderAll();
      };
    }
    bindCourseUrlEditors(container);
    bindPrivPhotoButtons(container);
  }

  // ==================== 6. 吃饭冷启动舱（从主页进入 · 热量快算 + 采购单） ====================
  function renderFood(container) {
    const fd = state.food;
    if (!fd.active) {
      container.innerHTML = `
        <section class="card card-dormant" style="text-align:center;padding:28px 18px;">
          <h2 class="card-title"><i class="sparkle">✦</i>干净塑形饮食舱 · 当前处于冷启动待机<i class="sparkle">✦</i></h2>
          <p class="card-desc" style="max-width:440px;margin:10px auto 18px;">
            在你还没正式开吃减脂餐前，这里安静待机不算漏卡。内置「1650～1850 大卡养发紧致快算器（防饿掉头发）」和「待买食材采购单」，准备好了随时一键开启：
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="btnActivateFood">开启吃饭与采购板块</button>
            <button type="button" class="btn btn-ghost" onclick="window._goTab('home')">返回主页</button>
          </div>
        </section>
      `;
      document.getElementById("btnActivateFood").onclick = () => { fd.active = true; saveState(); renderAll(); };
      return;
    }

    const totalKcal = fd.todayItems.reduce((s, x) => s + (x.kcal || 0), 0);
    const totalProt = fd.todayItems.reduce((s, x) => s + (x.protein || 0), 0);
    const pct = Math.min(100, Math.round((totalKcal / fd.kcalMax) * 100));

    container.innerHTML = `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>今日养发紧致热量账本<i class="sparkle">✦</i></h2>
            <p class="card-desc">171cm/54kg 切忌低于 1350 大卡饿掉头发！稳在 ${fd.kcalMin}～${fd.kcalMax} 大卡 + 吃够蛋白质。</p>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-sm btn-ghost" id="btnSleepFood">切回冷启动</button>
            <button type="button" class="btn btn-sm btn-soft" onclick="window._goTab('home')">回主页</button>
          </div>
        </div>

        <div style="background:var(--card-warm);border-radius:15px;padding:12px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:600;margin-bottom:4px;">
            <span>今日已吃：${totalKcal} / ${fd.kcalMin}~${fd.kcalMax} 大卡</span>
            <span style="color:var(--mint);">蛋白质：${totalProt} / ${fd.proteinGoal} g</span>
          </div>
          ${renderPuppyProgressBar(pct)}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
          ${CATALOG.quickFoods.map((qf) => `
            <button type="button" class="btn btn-sm btn-soft" data-qfood="${qf.id}">＋${qf.name} (${qf.kcal}卡)</button>
          `).join("")}
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <input id="inpCustomFoodName" class="input" style="flex:1;min-width:130px;" placeholder="其他食物名..." />
          <input id="inpCustomFoodKcal" type="number" class="input" style="width:92px;" placeholder="估算大卡" />
          <button type="button" class="btn btn-soft" id="btnAddCustomFood">＋记一笔</button>
        </div>

        ${fd.todayItems.length > 0 ? `
          <div style="border-top:1px dashed var(--border);padding-top:10px;">
            ${fd.todayItems.map((it, idx) => `
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:4px 0;">
                <span>${it.time} · ${escapeHtml(it.name)}（${it.kcal} 大卡）</span>
                <button type="button" class="btn btn-sm btn-ghost" style="padding:2px 7px;" data-del-eaten="${idx}">撤</button>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>待买食材采购单<i class="sparkle">✦</i></h2>
          </div>
          <button type="button" class="btn btn-sm btn-soft" id="btnAddJuiceIngs">＋导入美肌汁7样原料</button>
        </div>
        ${fd.shoppingList.map((s) => `
          <div class="task-row ${s.done ? "done" : ""}">
            <div style="display:flex;align-items:center;gap:10px;flex:1;">
              <button type="button" class="check-circle" data-toggle-shop="${s.id}">${s.done ? "✓" : ""}</button>
              <span class="task-label" style="font-size:13.5px;font-weight:600;">${escapeHtml(s.name)}</span>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" data-del-shop="${s.id}">删</button>
          </div>
        `).join("")}
        <div style="display:flex;gap:6px;margin-top:8px;">
          <input id="inpShopItem" class="input" style="flex:1;" placeholder="添加想买的干净食材..." />
          <button type="button" class="btn btn-soft" id="btnAddShop">＋加入清单</button>
        </div>
      </section>
    `;

    document.getElementById("btnSleepFood").onclick = () => { fd.active = false; saveState(); renderAll(); };
    container.querySelectorAll("[data-qfood]").forEach((b) => {
      b.onclick = () => {
        const q = CATALOG.quickFoods.find((x) => x.id === b.getAttribute("data-qfood"));
        if (!q) return;
        fd.todayItems.push({ name: q.name, kcal: q.kcal, protein: q.protein, time: nowTimeStr() });
        if (q.id === "fd_sesame") state.todayBeautyChecks.sesame10g = true;
        afterFoodLogged();
      };
    });
    document.getElementById("btnAddCustomFood").onclick = () => {
      const name = (document.getElementById("inpCustomFoodName").value || "").trim();
      const kcal = parseInt(document.getElementById("inpCustomFoodKcal").value, 10) || 0;
      if (!name || kcal <= 0) return showToast("填一下食物名字和大卡数哦");
      fd.todayItems.push({ name, kcal, protein: 0, time: nowTimeStr() });
      afterFoodLogged();
    };
    container.querySelectorAll("[data-del-eaten]").forEach((b) => {
      b.onclick = () => { fd.todayItems.splice(parseInt(b.getAttribute("data-del-eaten"), 10), 1); saveState(); renderAll(); };
    });
    document.getElementById("btnAddJuiceIngs").onclick = () => {
      CATALOG.glowJuiceIngredients.forEach((ing) => {
        if (!fd.shoppingList.some((x) => x.name === ing)) {
          fd.shoppingList.push({ id: "sh_" + Math.random().toString(36).slice(2, 8), name: ing, done: false });
        }
      });
      saveState();
      showToast("已导入美肌汁 7 样原料！");
      renderAll();
    };
    document.getElementById("btnAddShop").onclick = () => {
      const v = (document.getElementById("inpShopItem").value || "").trim();
      if (!v) return;
      fd.shoppingList.push({ id: "sh_" + Date.now(), name: v, done: false });
      saveState();
      renderAll();
    };
    container.querySelectorAll("[data-toggle-shop]").forEach((b) => {
      b.onclick = () => {
        const it = fd.shoppingList.find((x) => x.id === b.getAttribute("data-toggle-shop"));
        if (it) it.done = !it.done;
        saveState();
        renderAll();
      };
    });
    container.querySelectorAll("[data-del-shop]").forEach((b) => {
      b.onclick = () => { fd.shoppingList = fd.shoppingList.filter((x) => x.id !== b.getAttribute("data-del-shop")); saveState(); renderAll(); };
    });
  }

  function afterFoodLogged() {
    const totalKcal = state.food.todayItems.reduce((s, x) => s + (x.kcal || 0), 0);
    if (totalKcal >= 1350 && totalKcal <= state.food.kcalMax + 200) {
      grantDraw("food", "今日养发紧致饮食热量达标");
    }
    saveState();
    renderAll();
  }

  // ==================== 7. 贴纸册与奖励（完整还原并极繁升级五层原版设计 + 留空自填许愿架！） ====================
  function getSeriesGroups() {
    const map = new Map();
    STICKERS.small.forEach((s) => {
      if (!map.has(s.series)) map.set(s.series, []);
      map.get(s.series).push(s);
    });
    return Array.from(map.entries()).map(([name, items]) => ({
      name,
      items,
      ownedCount: items.filter((x) => (state.smallOwned[x.id] || 0) > 0).length,
      coverImg: stickerSrc(items[0].img)
    }));
  }

  function renderPuppy(container) {
    const { companion, img: compImg } = getCompanion();
    const uniqueSmallCount = Object.keys(state.smallOwned).length;
    const pillarsDone = ["work", "sport", "beauty", "makeup"].filter((k) => state.rewardedToday[k]).length;

    const rawMod = state.totalSmallDraws % 5;
    const isFullFiveJustCompleted = state.totalSmallDraws > 0 && rawMod === 0 && Array.isArray(state.roundSmallIds) && state.roundSmallIds.length >= 5;
    const stepInFive = isFullFiveJustCompleted ? 5 : rawMod;
    const roundIds = Array.isArray(state.roundSmallIds) ? state.roundSmallIds.slice(0, stepInFive) : [];

    const earnedBigBeyondInit = Math.max(state.bigMilestoneTotal || 0, Math.max(0, state.bigUnlocked.length - 1));
    const costPerWish = Math.max(1, parseInt(state.wishCostBigCount, 10) || 3);
    const totalWishQuota = Math.floor(earnedBigBeyondInit / costPerWish);
    const availWishQuota = Math.max(0, totalWishQuota - (state.wishesRedeemedCount || 0));

    const seriesGroups = getSeriesGroups();
    const activeAlbum = expandedSeriesName ? seriesGroups.find((g) => g.name === expandedSeriesName) : null;

    container.innerHTML = `
      <!-- 第一层：今日贴纸（还原你原版「今日贴纸」云端伴宠+大数字+光泽圆胶囊舞台） -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>贴纸册与奖励 · 今日贴纸<i class="sparkle">✦</i></h2>
            <p class="card-desc">完成真实生活的小事，收集喜欢的光（三套极繁皮肤共用同一本贴纸与心愿账本）。</p>
          </div>
          <button type="button" class="btn btn-sm btn-soft" id="btnJumpHomeSanctuary">
            主页花房认领小狗 (爪爪 ${state.pawsAvailable}) →
          </button>
        </div>

        <div class="today-draw-stage">
          <div>
            <div style="font-size:13px;color:var(--text-muted);margin-bottom:4px;">今日四间房打卡进度</div>
            <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin-bottom:10px;">
              <strong class="serif-num" style="font-size:34px;color:var(--primary-deep);line-height:1;">${pillarsDone} / 4</strong>
              <span style="font-size:14px;">当前可抽 <strong class="serif-num" style="font-size:24px;color:var(--primary-deep);">${state.drawsAvailable}</strong> 次</span>
            </div>
            <button type="button" class="btn btn-primary" style="padding:11px 26px;font-size:15px;" id="btnDrawSticker" ${state.drawsAvailable <= 0 ? "disabled" : ""}>
              ${state.drawsAvailable > 0 ? `✦ 抽一枚小物贴纸（可抽 ${state.drawsAvailable} 次）` : "完成工作/运动/变美/化妆任一间房即可抽卡"}
            </button>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
            <img src="${compImg}" alt="${companion.name}" style="width:108px;height:108px;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(90,35,55,0.16));" />
          </div>
        </div>
      </section>

      <!-- 第二层：本轮小物贴纸 · 5格宽敞全显画框（贴纸完整100%展示不裁边角，集满第5张完整保留展示！） -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>本轮小物贴纸<i class="sparkle">✦</i></h2>
            <p class="card-desc">集齐 5 枚自动点亮 1 张下方《独立多犬剧场大贴纸》；点击任意已点亮小物可放大细看完整原画。</p>
          </div>
          <span class="badge ${stepInFive === 5 ? "badge-mint" : "badge-pink"}"><span class="serif-num" style="font-size:14px;">${stepInFive} / 5</span> ${stepInFive === 5 ? "本轮已集满" : "已点亮"}</span>
        </div>

        <div class="petal-five-row">
          ${Array.from({ length: 5 }, (_, idx) => {
            const sid = roundIds[idx];
            const stObj = sid ? STICKERS.small.find((s) => s.id === sid) : null;
            return stObj
              ? `
                <div class="petal-slot-wrap">
                  <div class="petal-slot filled" data-zoom-round-small="${escapeHtml(stObj.id)}" title="点击放大查看《${escapeHtml(stObj.name)}》">
                    <img src="${stickerSrc(stObj.img)}" alt="${escapeHtml(stObj.name)}" />
                  </div>
                  <div class="petal-slot-caption">${escapeHtml(stObj.name)}</div>
                </div>
              `
              : `
                <div class="petal-slot-wrap">
                  <div class="petal-slot empty"><span class="serif-num" style="font-size:15px;opacity:0.42;">${idx + 1}</span></div>
                  <div class="petal-slot-caption muted">待抽取</div>
                </div>
              `;
          }).join("")}
        </div>
      </section>

      <!-- 第三层：独立多犬剧场与盛装大贴纸旅程 · 横向左右丝滑滑动！（还原你原版横向画框排） -->
      <section class="card">
        <div class="h-rail-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>多犬剧场与盛装大贴纸（左右滑动）<i class="sparkle">✦</i></h2>
            <p class="card-desc">全部为双犬/三犬温馨互动与盛装画框剧场（与陪伴单犬 0 重样）· 已点亮 <strong>${state.bigUnlocked.length} / ${STICKERS.big.length}</strong> 幕</p>
          </div>
          <div class="h-rail-arrows">
            <button type="button" class="h-arrow-btn" data-hscroll-prev="theaterBigRail" aria-label="向左滑">‹</button>
            <button type="button" class="h-arrow-btn" data-hscroll-next="theaterBigRail" aria-label="向右滑">›</button>
          </div>
        </div>

        <div class="h-scroll-rail" id="theaterBigRail">
          ${STICKERS.big.map((b) => {
            const lit = state.bigUnlocked.includes(b.id);
            return `
              <div class="h-cameo-card ${lit ? "" : "locked"}" ${lit ? `data-zoom-big="${escapeHtml(b.id)}" style="cursor:pointer;" title="点击放大查看完整《${escapeHtml(b.scene)}》"` : ""}>
                <img src="${stickerSrc(b.img)}" alt="${b.scene}" loading="lazy" />
                <div class="sticker-name">${b.scene}</div>
                <div class="sticker-sub">${lit ? b.breed : "集5枚小物点亮"}</div>
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <!-- 第四层：主题收藏册 · 横向左右丝滑滑动精装小画册书架！（还原你原版贴纸设计！） -->
      <section class="card">
        <div class="h-rail-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>主题收藏册（左右滑动挑画册 · 共 ${seriesGroups.length} 册）<i class="sparkle">✦</i></h2>
            <p class="card-desc">已收集 <strong>${uniqueSmallCount} / ${STICKERS.small.length}</strong> 枚法式变美与小狗生活小物 · 点击任意一册在下方横向翻阅册内 8 枚藏品</p>
          </div>
          <div class="h-rail-arrows">
            <button type="button" class="h-arrow-btn" data-hscroll-prev="albumShelfRail" aria-label="向左滑">‹</button>
            <button type="button" class="h-arrow-btn" data-hscroll-next="albumShelfRail" aria-label="向右滑">›</button>
          </div>
        </div>

        <div class="h-scroll-rail" id="albumShelfRail">
          ${seriesGroups.map((g) => {
            const isSel = activeAlbum && activeAlbum.name === g.name;
            return `
              <div class="h-album-book ${isSel ? "selected" : ""}" data-open-series="${escapeHtml(g.name)}">
                <div class="h-album-cover-frame">
                  <img src="${g.coverImg}" alt="${g.name}" loading="lazy" />
                </div>
                <div style="font-family:var(--title-font);font-size:13.5px;letter-spacing:0.04em;line-height:1.3;">${g.name}</div>
                <div style="font-size:11.5px;color:${g.ownedCount === g.items.length ? "var(--mint)" : "var(--primary-deep)"};margin-top:4px;font-weight:600;">
                  ${g.ownedCount} / ${g.items.length}
                </div>
              </div>
            `;
          }).join("")}
        </div>

        ${activeAlbum ? `
          <div style="margin-top:12px;padding:14px;border-radius:20px;background:var(--hero-bg);border:1.5px solid var(--border);box-shadow:inset 0 0 0 2.5px #ffffff;">
            <div class="h-rail-header" style="margin-bottom:8px;">
              <strong style="font-family:var(--title-font);font-size:16px;">✦ 《${activeAlbum.name}》分册内页（已集 ${activeAlbum.ownedCount}/${activeAlbum.items.length} · 可左右滑）</strong>
              <div style="display:flex;gap:6px;align-items:center;">
                <button type="button" class="h-arrow-btn" data-hscroll-prev="openAlbumItemsRail">‹</button>
                <button type="button" class="h-arrow-btn" data-hscroll-next="openAlbumItemsRail">›</button>
                <button type="button" class="btn btn-sm btn-ghost" id="btnBackSeriesList">收起</button>
              </div>
            </div>
            <div class="h-scroll-rail" id="openAlbumItemsRail">
              ${activeAlbum.items.map((s) => {
                const cnt = state.smallOwned[s.id] || 0;
                return `
                  <div class="h-cameo-card ${cnt > 0 ? "" : "locked"}" style="flex:0 0 124px;${cnt > 0 ? "cursor:pointer;" : ""}" ${cnt > 0 ? `data-zoom-round-small="${escapeHtml(s.id)}" title="点击放大查看完整《${escapeHtml(s.name)}》"` : ""}>
                    <img src="${stickerSrc(s.img)}" alt="${s.name}" loading="lazy" style="width:82px;height:82px;" />
                    <div class="sticker-name">${s.name}</div>
                    <div class="sticker-sub">${s.rarity}${cnt > 0 ? ` ×${cnt}` : ""}</div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}
      </section>

      <!-- 第五层：30种陪伴小狗名录 · 横向左右滑动肖像长廊 -->
      <section class="card">
        <div class="h-rail-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>${CATALOG.companions.length} 种陪伴小狗角色长廊（左右滑动）<i class="sparkle">✦</i></h2>
            <p class="card-desc">全员统一法式奶油水彩高定画风 · 已认领 <strong>${state.unlockedDogs.length} / ${CATALOG.companions.length}</strong> 种犬种</p>
          </div>
          <div class="h-rail-arrows">
            <button type="button" class="h-arrow-btn" data-hscroll-prev="puppyBreedRail" aria-label="向左滑">‹</button>
            <button type="button" class="h-arrow-btn" data-hscroll-next="puppyBreedRail" aria-label="向右滑">›</button>
          </div>
        </div>

        <div class="h-scroll-rail" id="puppyBreedRail">
          ${CATALOG.companions.map((c) => {
            const unlocked = state.unlockedDogs.includes(c.id);
            const cImg = getCompanion(c.id).img;
            const inTrio = state.homeTrioIds.includes(c.id);
            return unlocked ? `
              <div class="h-cameo-card" style="${inTrio ? "border-color:var(--primary);background:var(--primary-soft);" : ""}">
                <img src="${cImg}" alt="${c.name}" loading="lazy" />
                <div class="sticker-name">${c.name}</div>
                <button type="button" class="btn btn-sm ${inTrio ? "btn-mint" : "btn-soft"}" style="margin-top:5px;width:100%;padding:3px 6px;" data-toggle-trio="${c.id}">
                  ${inTrio ? "✓ 陪伴中" : "带回主页"}
                </button>
              </div>
            ` : `
              <div class="h-cameo-card locked" style="display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:158px;">
                <div class="serif-num" style="font-size:17px;letter-spacing:0.15em;">? ? ?</div>
                <div class="sticker-sub" style="margin-top:6px;">主页花房待认领</div>
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <!-- 第六层：我的许愿奖励架（100%留空由星星亲自填写，绝不预填，兑换绝不扣贴纸！） -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>我的许愿奖励架<i class="sparkle">✦</i></h2>
            <p class="card-desc">
              许愿位专门为你留空！每点亮
              <select id="selWishCost" class="select" style="padding:1px 6px;font-size:12px;">
                <option value="1" ${costPerWish === 1 ? "selected" : ""}>1</option>
                <option value="3" ${costPerWish === 3 ? "selected" : ""}>3</option>
                <option value="5" ${costPerWish === 5 ? "selected" : ""}>5</option>
                <option value="7" ${costPerWish === 7 ? "selected" : ""}>7</option>
              </select>
              幕剧场大贴纸即可兑现 1 个现实心愿（所有贴纸永久保留绝不消耗）。
            </p>
          </div>
          <span class="badge ${availWishQuota > 0 ? "badge-mint" : "badge-pink"}">可兑现 ${availWishQuota} 次</span>
        </div>

        ${state.wishes.length === 0 ? `
          <div class="wish-blank-frame">
            <img src="assets/stickers_couture/small/CS-12.webp?v=20" alt="首饰音乐盒" style="width:54px;height:54px;object-fit:contain;margin-bottom:4px;" />
            <div style="font-family:var(--title-font);font-size:15.5px;letter-spacing:0.08em;margin-bottom:3px;">✦ 许愿架已为你留空 ✦</div>
            <div style="font-size:12.5px;color:var(--text-muted);">想买什么漂亮物件或奖励自己什么，就在下方亲手写进去吧</div>
          </div>
        ` : `
          <div class="bento-2col" style="margin-bottom:10px;">
            ${state.wishes.map((w) => `
              <div class="wish-ticket" style="margin-bottom:0;">
                <img src="assets/stickers_couture/small/CS-12.webp?v=20" alt="礼物" style="width:44px;height:44px;object-fit:contain;flex-shrink:0;" />
                <div style="min-width:0;flex:1;">
                  <div style="font-size:14px;font-weight:600;word-break:break-word;">${escapeHtml(w.text)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                    ${availWishQuota > 0 ? "✦ 已攒够进度，随时可兑现！" : `再点亮 ${costPerWish - (earnedBigBeyondInit % costPerWish)} 幕大贴纸可兑现`}
                  </div>
                </div>
                <div style="display:flex;gap:5px;flex-shrink:0;">
                  <button type="button" class="btn btn-sm ${availWishQuota > 0 ? "btn-primary" : "btn-ghost"}" data-redeem-wish="${w.id}" ${availWishQuota <= 0 ? "disabled" : ""}>去兑换</button>
                  <button type="button" class="btn btn-sm btn-ghost" data-del-wish="${w.id}">删</button>
                </div>
              </div>
            `).join("")}
          </div>
        `}

        <div style="display:flex;gap:7px;margin-top:8px;flex-wrap:wrap;">
          <input id="inpMyWish" class="input" style="flex:1;min-width:180px;" placeholder="＋ 亲自写下你想奖励自己的心愿..." />
          <button type="button" class="btn btn-soft" id="btnAddWish">＋放入许愿架</button>
        </div>

        ${(state.wishesRedeemedHistory || []).length > 0 ? `
          <div style="margin-top:11px;padding-top:9px;border-top:1px dashed var(--border);font-size:12px;color:var(--text-muted);">
            已圆满兑现的心愿：${state.wishesRedeemedHistory.map((h) => `《${escapeHtml(h.text)}》(${h.date})`).join(" · ")}
          </div>
        ` : ""}
      </section>
    `;

    bindHorizontalScrollArrows(container);

    container.querySelectorAll("[data-zoom-round-small]").forEach((el) => {
      el.onclick = () => {
        const sid = el.getAttribute("data-zoom-round-small");
        const stObj = STICKERS.small.find((s) => s.id === sid);
        if (!stObj) return;
        openModal(`
          <div style="text-align:center;">
            <span class="badge badge-pink">${escapeHtml(stObj.series)} · ${escapeHtml(stObj.rarity)}</span>
            <h3 style="font-family:var(--title-font);margin:10px 0 6px;font-size:20px;">${escapeHtml(stObj.name)}</h3>
            <img src="${stickerSrc(stObj.img)}" alt="${escapeHtml(stObj.name)}" style="width:220px;height:220px;object-fit:contain;margin:8px auto 12px;display:block;" />
            <button type="button" class="btn btn-primary" style="width:100%;" onclick="window._closeModal()">收起</button>
          </div>
        `);
      };
    });

    container.querySelectorAll("[data-zoom-big]").forEach((el) => {
      el.onclick = () => {
        const bid = el.getAttribute("data-zoom-big");
        const bObj = STICKERS.big.find((b) => b.id === bid);
        if (!bObj) return;
        openModal(`
          <div style="text-align:center;">
            <span class="badge badge-pink">${escapeHtml(bObj.breed)}</span>
            <h3 style="font-family:var(--title-font);margin:10px 0 6px;font-size:20px;">${escapeHtml(bObj.scene)}</h3>
            <img src="${stickerSrc(bObj.img)}" alt="${escapeHtml(bObj.scene)}" style="width:240px;height:240px;object-fit:contain;margin:8px auto 12px;display:block;" />
            <button type="button" class="btn btn-primary" style="width:100%;" onclick="window._closeModal()">收起</button>
          </div>
        `);
      };
    });

    const btnDraw = document.getElementById("btnDrawSticker");
    if (btnDraw) btnDraw.onclick = performDrawSticker;

    const btnJump = document.getElementById("btnJumpHomeSanctuary");
    if (btnJump) {
      btnJump.onclick = () => {
        state.homeDrawerOpen = true;
        switchTab("home");
      };
    }

    document.getElementById("selWishCost").onchange = (e) => {
      state.wishCostBigCount = parseInt(e.target.value, 10) || 3;
      saveState();
      renderAll();
    };

    document.getElementById("btnAddWish").onclick = () => {
      const inp = document.getElementById("inpMyWish");
      const val = (inp.value || "").trim();
      if (!val) return showToast("先在框里写下你想奖励自己的心愿哦");
      state.wishes.push({ id: "w_" + Date.now(), text: val, createdAt: todayStr() });
      inp.value = "";
      saveState();
      showToast("✦ 已放进你的专属许愿架！");
      renderAll();
    };

    container.querySelectorAll("[data-del-wish]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-del-wish");
        state.wishes = state.wishes.filter((w) => w.id !== id);
        saveState();
        renderAll();
      };
    });

    container.querySelectorAll("[data-redeem-wish]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-redeem-wish");
        const w = state.wishes.find((x) => x.id === id);
        if (!w || availWishQuota <= 0) return;
        state.wishesRedeemedCount = (state.wishesRedeemedCount || 0) + 1;
        state.wishesRedeemedHistory = state.wishesRedeemedHistory || [];
        state.wishesRedeemedHistory.push({ text: w.text, date: todayStr() });
        state.wishes = state.wishes.filter((x) => x.id !== id);
        saveState();
        renderAll();
        openModal(`
          <div style="text-align:center;">
            <span class="badge badge-mint">✦ 心愿兑现许可批条 ✦</span>
            <h3 style="font-family:var(--title-font);font-size:21px;margin:12px 0 6px;">${escapeHtml(w.text)}</h3>
            <p style="font-size:13px;color:var(--text-muted);line-height:1.6;">
              你靠自己一点一滴完成变美小事攒够了进度，心安理得去兑现这份奖励吧！所有收集到的贴纸均完好保留在收藏册里不消耗。
            </p>
            <button type="button" class="btn btn-primary" style="width:100%;margin-top:14px;" onclick="window._closeModal()">开心收下批条</button>
          </div>
        `);
      };
    });

    container.querySelectorAll("[data-open-series]").forEach((el) => {
      el.onclick = () => {
        const nm = el.getAttribute("data-open-series");
        expandedSeriesName = (expandedSeriesName === nm) ? null : nm;
        renderAll();
      };
    });

    const btnBackS = document.getElementById("btnBackSeriesList");
    if (btnBackS) btnBackS.onclick = () => { expandedSeriesName = null; renderAll(); };

    container.querySelectorAll("[data-toggle-trio]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-toggle-trio");
        const idx = state.homeTrioIds.indexOf(id);
        if (idx >= 0) {
          if (state.homeTrioIds.length <= 1) return showToast("主页至少留 1 只陪伴小狗哦");
          state.homeTrioIds.splice(idx, 1);
        } else {
          if (state.homeTrioIds.length >= 3) state.homeTrioIds.shift();
          state.homeTrioIds.push(id);
        }
        state.companionId = state.homeTrioIds[0];
        saveState();
        showToast("已更新主页陪伴小狗阵容！");
        renderAll();
      };
    });
  }

  function performDrawSticker() {
    if (state.drawsAvailable <= 0 || !STICKERS.small.length) return;
    state.drawsAvailable -= 1;

    if (state.totalSmallDraws % 5 === 0) {
      state.roundSmallIds = [];
    }
    state.totalSmallDraws += 1;

    // 100天长线四档稀有度权重 + 连重3次必出未拥有新款保底
    const RARITY_WEIGHTS = [
      { name: "普通", weight: 58 },
      { name: "稀有", weight: 25 },
      { name: "闪耀", weight: 12 },
      { name: "隐藏", weight: 5 }
    ];
    let picked = null;
    const allUnowned = STICKERS.small.filter((s) => !state.smallOwned[s.id]);

    if ((state.dupStreak || 0) >= 4 && allUnowned.length > 0) {
      // 连重4次后第5抽触发防非酋硬保底：优先给未拥有的稀有/闪耀/隐藏新款
      const highUnowned = allUnowned.filter((s) => s.rarity !== "普通");
      const guarPool = highUnowned.length > 0 ? highUnowned : allUnowned;
      picked = guarPool[Math.floor(Math.random() * guarPool.length)];
    } else {
      let roll = Math.random() * 100;
      let targetRarity = "普通";
      for (const rw of RARITY_WEIGHTS) {
        if (roll < rw.weight) { targetRarity = rw.name; break; }
        roll -= rw.weight;
      }
      const tierAll = STICKERS.small.filter((s) => s.rarity === targetRarity);
      const tierUnowned = tierAll.filter((s) => !state.smallOwned[s.id]);
      const pool = (tierUnowned.length > 0 && Math.random() < 0.25) ? tierUnowned : (tierAll.length > 0 ? tierAll : STICKERS.small);
      picked = pool[Math.floor(Math.random() * pool.length)];
    }

    const wasDup = (state.smallOwned[picked.id] || 0) > 0;
    state.dupStreak = wasDup ? ((state.dupStreak || 0) + 1) : 0;
    state.smallOwned[picked.id] = (state.smallOwned[picked.id] || 0) + 1;
    state.roundSmallIds = state.roundSmallIds || [];
    state.roundSmallIds.push(picked.id);

    let bonusBig = null;
    let gotPawNow = false;
    if (state.totalSmallDraws % 5 === 0) {
      state.bigMilestoneTotal = (state.bigMilestoneTotal || 0) + 1;
      const lockedBigs = STICKERS.big.filter((b) => !state.bigUnlocked.includes(b.id));
      if (lockedBigs.length > 0) {
        bonusBig = lockedBigs[Math.floor(Math.random() * lockedBigs.length)];
        state.bigUnlocked.push(bonusBig.id);
      }
      // 每10抽（即每集满2轮花瓣 / 点亮2张大贴纸）凝结1个小爪爪，让16只新角色稳稳陪伴60~80天不早早抽空
      if (state.totalSmallDraws % 10 === 0) {
        state.pawsAvailable += 1;
        state.pawsTotal += 1;
        gotPawNow = true;
      }
    }

    saveState();
    renderAll();

    openModal(`
      <div style="text-align:center;">
        <span class="badge badge-pink">${picked.series} · ${picked.rarity}</span>
        <h3 style="font-family:var(--title-font);margin:10px 0 4px;font-size:20px;">点亮小物贴纸：${picked.name}</h3>
        <img src="${stickerSrc(picked.img)}" alt="${picked.name}" style="width:168px;height:168px;object-fit:contain;margin:8px auto;display:block;" />
        ${bonusBig ? `
          <div style="background:var(--primary-soft);border:1.5px solid var(--border-strong);border-radius:18px;padding:12px;margin-top:10px;">
            <div style="font-size:13.5px;font-weight:600;color:var(--primary-deep);">
              ✦ 5 朵花瓣集满！点亮大修勾贴纸 ${gotPawNow ? "+ 凝结 1 个小爪爪（可去主页下拉抽新小狗啦！）" : "（再集满 1 轮花瓣即可凝结小爪爪）"} ✦
            </div>
            <img src="${stickerSrc(bonusBig.img)}" alt="${bonusBig.breed}" style="width:128px;height:128px;object-fit:contain;margin:6px auto;display:block;" />
            <div style="font-size:13px;font-weight:600;">${bonusBig.breed} · ${bonusBig.scene}</div>
          </div>
        ` : `<div style="font-size:12.5px;color:var(--text-muted);">本轮花瓣已点亮 ${state.totalSmallDraws % 5} / 5 枚${wasDup ? `（重复贴纸照常计入花瓣进度 · 保底计数 ${state.dupStreak}/4）` : "（新收入图鉴！）"}</div>`}
        <button type="button" class="btn btn-primary" style="margin-top:14px;width:100%;" onclick="window._closeModal()">收进收藏册</button>
      </div>
    `);
  }

  function performRevealDog() {
    const unrevealed = CATALOG.companions.filter((c) => !state.unlockedDogs.includes(c.id));
    if (state.pawsAvailable <= 0 || unrevealed.length === 0) return;
    state.pawsAvailable -= 1;
    const dog = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    state.unlockedDogs.push(dog.id);
    state.companionId = dog.id;
    const foundWing = GLASSHOUSE_WINGS.find((w) => w.dogs.some((d) => d.id === dog.id));
    if (foundWing) ghActiveWing = foundWing.wing;
    if (!state.homeTrioIds.includes(dog.id)) {
      if (state.homeTrioIds.length >= 3) state.homeTrioIds.shift();
      state.homeTrioIds.push(dog.id);
    }
    saveState();
    renderAll();

    const compImg = getCompanion(dog.id).img;
    const allNowLit = state.unlockedDogs.length >= CATALOG.companions.length;
    openModal(`
      <div style="text-align:center;">
        <span class="badge badge-pink">✦ 水晶玫瑰玻璃花房 · 点亮一束新阳光 ✦</span>
        <h3 style="font-family:var(--title-font);margin:10px 0 4px;font-size:22px;">${dog.name} 已在花房点亮！</h3>
        <img src="${compImg}" alt="${dog.name}" style="width:186px;height:186px;object-fit:contain;margin:8px auto;display:block;" />
        <p style="font-size:13px;color:var(--text-muted);">${dog.vibe}</p>
        <div style="font-size:12.5px;color:var(--mint);font-weight:600;margin-bottom:12px;">
          ${allNowLit
            ? "✦ 30 只小狗已全部点亮！整张玻璃花房大合照已为你完全揭晓！"
            : `玻璃花房大合照已点亮 ${state.unlockedDogs.length}/${CATALOG.companions.length} 只小狗，并已换上它陪你走进度条`}
        </div>
        <button type="button" class="btn btn-primary" style="width:100%;" onclick="window._closeModal()">回花房看它</button>
      </div>
    `);
  }

  function bindGlasshouseSpotClicks(root, insideModal) {
    const vpId = insideModal ? "ghViewportZoom" : "ghViewportHome";
    const vpEl = document.getElementById(vpId);
    if (vpEl && !ghOverviewMode && ghActiveWing > 1) {
      setTimeout(() => {
        const panel = vpEl.querySelector(`[data-wing-idx="${ghActiveWing}"]`);
        if (panel && panel.scrollIntoView) panel.scrollIntoView({ behavior: "instant", inline: "start", block: "nearest" });
      }, 20);
    }

    root.querySelectorAll("[data-gh-wing]").forEach((btn) => {
      btn.onclick = () => {
        ghOverviewMode = false;
        ghActiveWing = parseInt(btn.getAttribute("data-gh-wing"), 10) || 1;
        if (insideModal) {
          openGlasshouseModal();
        } else {
          renderAll();
        }
        setTimeout(() => {
          const vp = document.getElementById(btn.getAttribute("data-gh-vp"));
          const panel = vp && vp.querySelector(`[data-wing-idx="${ghActiveWing}"]`);
          if (panel && panel.scrollIntoView) panel.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
        }, 30);
      };
    });

    root.querySelectorAll("[data-toggle-gh-overview]").forEach((btn) => {
      btn.onclick = () => {
        ghOverviewMode = !ghOverviewMode;
        if (insideModal) openGlasshouseModal();
        else renderAll();
      };
    });

    root.querySelectorAll("[data-gh-dog]").forEach((spot) => {
      spot.onclick = () => {
        const id = spot.getAttribute("data-gh-dog");
        const isLit = spot.getAttribute("data-gh-lit") === "1";
        const act = spot.getAttribute("data-gh-act") || "";
        if (!isLit) {
          if (state.pawsAvailable > 0) {
            showToast(`这只正在「${act}」的线稿小狗待点亮 · 点下方按钮即可用小爪爪点亮！`);
          } else {
            showToast(`这只正在「${act}」的小狗还在铅笔手稿里等你点亮（每2幕大贴纸凝结1个小爪爪）`);
          }
          return;
        }
        const dog = CATALOG.companions.find((c) => c.id === id);
        state.companionId = id;
        if (!state.homeTrioIds.includes(id)) {
          if (state.homeTrioIds.length >= 3) state.homeTrioIds.shift();
          state.homeTrioIds.push(id);
        }
        saveState();
        showToast(`✦ ${dog ? dog.name : "小狗"}（${act}）已换上陪你走全站进度条！`);
        renderAll();
        if (insideModal) openGlasshouseModal();
      };
    });
  }

  function openGlasshouseModal() {
    const root = document.getElementById("modalRoot");
    root.style.display = "block";
    root.innerHTML = `
      <div class="modal-backdrop" id="modalBg">
        <div class="modal-card" style="max-width:920px;padding:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <div>
              <h3 style="font-family:var(--title-font);margin:0;font-size:19px;">✦ 水晶玫瑰玻璃花房 · 30 犬真实体型互动长卷（已上色 ${state.unlockedDogs.length}/${CATALOG.companions.length}）</h3>
              <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">左右滑动切换三座相连花厅，或点右上角「三连全景同屏」一眼饱览整幅长画；点任一已上色小狗即可换它陪你走进度条</div>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" onclick="window._closeModal()">收起</button>
          </div>
          ${renderGlasshouseStageHtml(true)}
        </div>
      </div>
    `;
    document.getElementById("modalBg").onclick = (e) => {
      if (e.target.id === "modalBg") closeModal();
    };
    bindGlasshouseSpotClicks(root, true);
  }

  // ==================== 弹窗组件 ====================
  function openModal(innerHtml) {
    clearInterval(activeTimerInterval);
    const root = document.getElementById("modalRoot");
    root.style.display = "block";
    root.innerHTML = `<div class="modal-backdrop" id="modalBg"><div class="modal-card">${innerHtml}</div></div>`;
    document.getElementById("modalBg").onclick = (e) => {
      if (e.target.id === "modalBg") closeModal();
    };
  }

  function closeModal() {
    clearInterval(activeTimerInterval);
    const root = document.getElementById("modalRoot");
    root.style.display = "none";
    root.innerHTML = "";
  }

  function openCompanionPicker() {
    const unlockedList = CATALOG.companions.filter((c) => state.unlockedDogs.includes(c.id));
    openModal(`
      <h3 style="font-family:var(--title-font);margin:0 0 6px;font-size:18px;">✦ 选择主页同框陪伴的伙伴（最多 3 只 · 已解锁 ${unlockedList.length}/${CATALOG.companions.length}）</h3>
      <p style="font-size:12px;color:var(--text-muted);margin:0 0 10px;">点选可加入或移出主页三只同框舞台：</p>
      <div class="sticker-grid">
        ${unlockedList.map((c) => {
          const compImg = getCompanion(c.id).img;
          const inTrio = state.homeTrioIds.includes(c.id);
          return `
            <div class="sticker-tile" style="cursor:pointer;${inTrio ? "border-color:var(--primary-deep);background:var(--primary-soft);" : ""}" data-pick-trio="${c.id}">
              <img src="${compImg}" alt="${c.name}" />
              <div class="sticker-name">${c.name}</div>
              <div class="sticker-sub">${inTrio ? "✓ 已上场" : "点击上场"}</div>
            </div>
          `;
        }).join("")}
      </div>
      <button type="button" class="btn btn-primary" style="width:100%;margin-top:14px;" onclick="window._closeModal()">选好啦</button>
    `);
    document.querySelectorAll("[data-pick-trio]").forEach((el) => {
      el.onclick = () => {
        const id = el.getAttribute("data-pick-trio");
        const idx = state.homeTrioIds.indexOf(id);
        if (idx >= 0) {
          if (state.homeTrioIds.length <= 1) return showToast("至少保留 1 只陪伴伙伴哦");
          state.homeTrioIds.splice(idx, 1);
        } else {
          if (state.homeTrioIds.length >= 3) state.homeTrioIds.shift();
          state.homeTrioIds.push(id);
        }
        state.companionId = state.homeTrioIds[0];
        saveState();
        renderAll();
        openCompanionPicker();
      };
    });
  }

  // ==================== 8. 金钱与店铺本钱账本舱（四根核心资金条 · 分平台还款消减 · 成本回本线 · 每日去向三秒快记 · 纯记录不绑贴纸） ====================
  function roundMoney(n) {
    const v = parseFloat(n);
    if (isNaN(v)) return 0;
    return Math.round(v * 100) / 100;
  }

  function formatRawYuan(n) {
    const v = roundMoney(n);
    const abs = Math.abs(v);
    const s = Number.isInteger(abs) ? String(abs) : abs.toFixed(2).replace(/\.?0+$/, "");
    return (v < 0 ? "-¥" : "¥") + s;
  }

  function fmtMoney(n) {
    if (state.money && state.money.hideAmounts) return "¥ ****";
    return formatRawYuan(n);
  }

  function currentMonthPrefix() {
    return todayStr().slice(0, 7); // YYYY-MM
  }

  function computeMoneyStats() {
    const m = state.money || { debtPlatforms: [], records: [] };
    const ym = currentMonthPrefix();
    const td = todayStr();
    const platforms = m.debtPlatforms || [];
    const records = m.records || [];

    let totalInitialDebt = 0;
    let totalRemainingDebt = 0;
    let clearedPlatformCount = 0;
    platforms.forEach((p) => {
      const rem = Math.max(0, roundMoney(p.remainingAmount));
      const init = Math.max(rem, roundMoney(p.initialAmount));
      totalInitialDebt = roundMoney(totalInitialDebt + init);
      totalRemainingDebt = roundMoney(totalRemainingDebt + rem);
      if (init > 0 && rem <= 0) clearedPlatformCount += 1;
    });
    const totalPaidOffDebt = Math.max(0, roundMoney(totalInitialDebt - totalRemainingDebt));
    const debtRemainPct = totalInitialDebt > 0 ? Math.max(0, Math.min(100, +(totalRemainingDebt / totalInitialDebt * 100).toFixed(1))) : 0;
    const debtPaidPct = totalInitialDebt > 0 ? Math.max(0, Math.min(100, +(100 - debtRemainPct).toFixed(1))) : 0;

    let monthRepay = 0, totalRepayLogged = 0;
    let monthInvest = 0, totalInvestAll = 0;
    let monthEarn = 0, totalEarnAll = 0;
    let monthSalary = 0, totalSalaryAll = 0;
    let monthExpense = 0, todayExpense = 0;
    const monthRepayByPlatform = {};
    const monthExpenseByCat = {};
    EXPENSE_CATS.forEach((c) => { monthExpenseByCat[c] = 0; });

    records.forEach((r) => {
      const amt = Math.max(0, roundMoney(r.amount));
      const isMonth = String(r.date || "").slice(0, 7) === ym;
      const isToday = r.date === td;
      if (r.type === "repay") {
        totalRepayLogged = roundMoney(totalRepayLogged + amt);
        if (isMonth) {
          monthRepay = roundMoney(monthRepay + amt);
          if (r.platformId) {
            monthRepayByPlatform[r.platformId] = roundMoney((monthRepayByPlatform[r.platformId] || 0) + amt);
          }
        }
      } else if (r.type === "invest") {
        totalInvestAll = roundMoney(totalInvestAll + amt);
        if (isMonth) monthInvest = roundMoney(monthInvest + amt);
      } else if (r.type === "earn") {
        totalEarnAll = roundMoney(totalEarnAll + amt);
        if (isMonth) monthEarn = roundMoney(monthEarn + amt);
      } else if (r.type === "salary") {
        // 固定月薪已自动计入每月 6000 元，仅额外奖金/补贴叠加在固定月薪之上
        if (r.category !== "固定工资") {
          totalSalaryAll = roundMoney(totalSalaryAll + amt);
          if (isMonth) monthSalary = roundMoney(monthSalary + amt);
        }
      } else if (r.type === "expense") {
        if (isMonth) {
          monthExpense = roundMoney(monthExpense + amt);
          const cat = EXPENSE_CATS.includes(r.category) ? r.category : "其他随手花";
          monthExpenseByCat[cat] = roundMoney((monthExpenseByCat[cat] || 0) + amt);
        }
        if (isToday) todayExpense = roundMoney(todayExpense + amt);
      }
    });

    const investGoal = Math.max(100, roundMoney(m.investBudgetGoal || 10000));
    const earnGoal = Math.max(100, roundMoney(m.monthlyEarnGoal || 5000));
    const salaryGoal = Math.max(100, roundMoney(m.monthlySalaryGoal || 6000));
    const extraSalaryMonth = monthSalary;
    monthSalary = roundMoney(salaryGoal + extraSalaryMonth);
    totalSalaryAll = roundMoney(salaryGoal + totalSalaryAll);

    const investPct = Math.min(100, +(totalInvestAll / investGoal * 100).toFixed(1));
    const earnPct = Math.min(100, +(monthEarn / earnGoal * 100).toFixed(1));
    const salaryUsed = roundMoney(monthRepay + monthExpense + monthInvest);
    const salaryRemain = roundMoney(monthSalary - salaryUsed);
    const salaryPct = monthSalary > 0 ? Math.max(0, Math.min(100, +(salaryRemain / monthSalary * 100).toFixed(1))) : 0;

    const breakEvenPct = totalInvestAll > 0 ? Math.min(100, +(totalEarnAll / totalInvestAll * 100).toFixed(1)) : (totalEarnAll > 0 ? 100 : 0);
    const netShopProfit = roundMoney(totalEarnAll - totalInvestAll);

    const monthTotalIn = roundMoney(monthSalary + monthEarn);
    const monthTotalOut = roundMoney(monthRepay + monthInvest + monthExpense);
    const monthNetFree = roundMoney(monthTotalIn - monthTotalOut);

    return {
      ym,
      platformCount: platforms.length,
      clearedPlatformCount,
      totalInitialDebt,
      totalRemainingDebt,
      totalPaidOffDebt,
      debtRemainPct,
      debtPaidPct,
      monthRepay,
      monthRepayByPlatform,
      monthInvest,
      totalInvestAll,
      investGoal,
      investPct,
      monthEarn,
      totalEarnAll,
      earnGoal,
      earnPct,
      breakEvenPct,
      netShopProfit,
      monthSalary,
      totalSalaryAll,
      salaryGoal,
      salaryUsed,
      salaryRemain,
      salaryPct,
      todayExpense,
      monthExpense,
      monthExpenseByCat,
      monthTotalIn,
      monthTotalOut,
      monthNetFree
    };
  }

  function renderDebtLongBarAccordionHtml(ms) {
    const platforms = state.money.debtPlatforms || [];
    return `
      <div>
        <div class="debt-master-longbar" data-toggle-debt-bars="1" title="点击展开或收起底下各个平台的还账长条">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
              <strong style="font-size:14.5px;">还账总进度条</strong>
              <span class="badge ${ms.totalInitialDebt > 0 && ms.totalRemainingDebt <= 0 ? "badge-mint" : "badge-pink"}">
                ${ms.platformCount} 个平台 ${debtSubBarsOpen ? "▴ 点击收起" : "▾ 点击展开分平台长条"}
              </span>
            </div>
            <div style="font-size:13px;">
              ${ms.totalInitialDebt > 0
                ? `<span style="color:#3b866a;font-weight:700;">已还 ${fmtMoney(ms.totalPaidOffDebt)} (${ms.debtPaidPct}%)</span> · <span style="color:var(--primary-deep);font-weight:600;">还剩 ${fmtMoney(ms.totalRemainingDebt)}</span>`
                : `<span style="color:var(--primary-deep);font-weight:600;">点此展开填 4 个平台欠款 ▾</span>`}
            </div>
          </div>

          <div style="margin-top:4px;">
            ${renderPuppyProgressBar(ms.debtPaidPct, { tone: "debt" })}
          </div>

          <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-muted);margin-top:4px;flex-wrap:wrap;gap:6px;">
            <span>本月合计已还：<strong>${fmtMoney(ms.monthRepay)}</strong></span>
            <span>${ms.totalInitialDebt > 0 ? `总登记欠账 ${fmtMoney(ms.totalInitialDebt)} · 已结清 ${ms.clearedPlatformCount}/${ms.platformCount} 个平台` : `已备好：${platforms.map((p) => p.name).join(" · ")}`}</span>
          </div>
        </div>

        ${debtSubBarsOpen ? `
          <div class="debt-sub-longbars">
            ${platforms.map((p) => {
              const rem = Math.max(0, roundMoney(p.remainingAmount));
              const init = Math.max(rem, roundMoney(p.initialAmount));
              const paid = Math.max(0, roundMoney(init - rem));
              const paidPct = init > 0 ? Math.max(0, Math.min(100, +(paid / init * 100).toFixed(1))) : 0;
              const pPaidThisMonth = ms.monthRepayByPlatform[p.id] || 0;
              const isCleared = init > 0 && rem <= 0;
              const notConfigured = init <= 0 && rem <= 0;
              return `
                <div class="debt-sub-bar-row ${isCleared ? "cleared" : ""}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                      <strong style="font-size:14px;">${escapeHtml(p.name)}</strong>
                      ${isCleared
                        ? `<span class="badge badge-mint">✦ 已结清</span>`
                        : (notConfigured
                            ? `<span class="badge badge-muted">待填欠款</span>`
                            : `<span class="badge ${pPaidThisMonth > 0 ? "badge-mint" : "badge-pink"}">${pPaidThisMonth > 0 ? `本月已还 ${fmtMoney(pPaidThisMonth)}` : (p.dueDay ? `每月 ${p.dueDay} 号` : `待还`)}</span>`)}
                      ${p.monthlyPlan > 0 && !isCleared ? `<span style="font-size:11.5px;color:var(--text-muted);">计划月还 ${fmtMoney(p.monthlyPlan)}</span>` : ""}
                    </div>

                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      ${!notConfigured ? `
                        <span style="font-size:12.5px;margin-right:2px;">
                          <strong style="color:#3b866a;">已还 ${fmtMoney(paid)} (${paidPct}%)</strong>
                          <span style="color:var(--text-muted);"> · 剩 </span>
                          <strong style="color:var(--primary-deep);">${fmtMoney(rem)}</strong>
                        </span>
                      ` : ""}
                      <button type="button" class="btn btn-sm ${notConfigured ? "btn-soft" : "btn-ghost"}" style="padding:2px 9px;font-size:11.5px;" data-edit-platform="${p.id}">
                        ${notConfigured ? "填欠款额" : "改额度"}
                      </button>
                      ${!notConfigured && !isCleared ? `
                        <button type="button" class="btn btn-sm btn-primary" style="padding:2px 10px;font-size:11.5px;" data-repay-platform="${p.id}">＋还一笔</button>
                      ` : ""}
                    </div>
                  </div>

                  <div style="margin-top:3px;">
                    ${renderPuppyProgressBar(paidPct, { tone: "debt", compact: true })}
                  </div>
                </div>
              `;
            }).join("")}

            <div style="display:flex;justify-content:flex-end;margin-top:2px;">
              <button type="button" class="btn btn-sm btn-ghost" style="padding:3px 10px;font-size:11.5px;" data-add-new-platform="1">＋增补其他平台</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function bindDebtLongBarEvents(root) {
    root.querySelectorAll("[data-toggle-debt-bars]").forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        debtSubBarsOpen = !debtSubBarsOpen;
        renderAll();
      };
    });
    root.querySelectorAll("[data-edit-platform]").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        openDebtPlatformModal(b.getAttribute("data-edit-platform"));
      };
    });
    root.querySelectorAll("[data-repay-platform]").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        openRepayPlatformModal(b.getAttribute("data-repay-platform"));
      };
    });
    root.querySelectorAll("[data-add-new-platform]").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        openDebtPlatformModal(null);
      };
    });
  }

  function renderMoney(container) {
    const ms = computeMoneyStats();
    const platforms = state.money.debtPlatforms || [];
    const allRecs = (state.money.records || []).slice().reverse();
    const filteredRecs = moneyLedgerFilter === "all"
      ? allRecs
      : allRecs.filter((r) => r.type === moneyLedgerFilter);

    const typeMeta = {
      expense: { label: "日常花销", badge: "badge-pink", sign: "-" },
      repay:   { label: "平台还债", badge: "badge-amber", sign: "-" },
      invest:  { label: "店铺本钱", badge: "badge-amber", sign: "-" },
      earn:    { label: "自己赚钱", badge: "badge-mint", sign: "+" },
      salary:  { label: "工资到账", badge: "badge-mint", sign: "+" }
    };

    container.innerHTML = `
      <div class="room-hero-banner">
        <div>
          <span class="hero-ribbon-tag">✦ 金钱与店铺本钱账本舱 · ${ms.ym} 月度盘</span>
          <h2 class="hero-main-title">看清每一笔钱的去向，心里自然有底</h2>
          <p class="hero-sub-copy">纯记录、不绑贴纸；每月固定工资 ¥6,000 已自动作为底盘计入，随时看清日常花销与四根核心进度条。</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" class="btn btn-sm btn-ghost" id="btnBackFromMoney">← 返回主页</button>
            <button type="button" class="btn btn-sm btn-soft" id="btnMoneyToggleMask">
              ${state.money.hideAmounts ? "👁 显示具体数字" : "🙈 一键隐藏数字 (****)"}
            </button>
          </div>
        </div>
        <div class="hero-art-cameo">
          <img class="hero-dog-img" src="${verUrl("assets/stickers_couture/companions/COMP-01.webp")}" alt="守财伯恩山" />
          <img class="hero-prop-float" src="${verUrl("assets/stickers_couture/small/CS-36.webp")}" alt="烫金账本" />
        </div>
      </div>

      <!-- 顶盘：本月一句话资金概念盘 -->
      <section class="card">
        <div class="card-header" style="margin-bottom:4px;">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>${ms.ym} 本月资金一眼清<i class="sparkle">✦</i></h2>
            <p class="card-desc">本月总进账（工资＋自己赚钱）减去本月已还债、店铺投本钱和日常花销 ＝ 手里实际留下的活钱</p>
          </div>
        </div>
        <div class="money-summary-grid">
          <div class="money-stat-box">
            <div style="font-size:12px;color:var(--text-muted);">本月总进账（工资＋赚钱）</div>
            <div class="money-stat-num" style="color:#3b866a;">${fmtMoney(ms.monthTotalIn)}</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">工资 ${fmtMoney(ms.monthSalary)} · 赚钱 ${fmtMoney(ms.monthEarn)}</div>
          </div>
          <div class="money-stat-box">
            <div style="font-size:12px;color:var(--text-muted);">本月总流出（还债＋本钱＋花销）</div>
            <div class="money-stat-num" style="color:var(--primary-deep);">${fmtMoney(ms.monthTotalOut)}</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">还债 ${fmtMoney(ms.monthRepay)} · 本钱 ${fmtMoney(ms.monthInvest)} · 花销 ${fmtMoney(ms.monthExpense)}</div>
          </div>
          <div class="money-stat-box">
            <div style="font-size:12px;color:var(--text-muted);">本月手里净剩活钱</div>
            <div class="money-stat-num" style="color:${ms.monthNetFree >= 0 ? "#3b866a" : "#b84a62"};">${ms.monthNetFree > 0 && !state.money.hideAmounts ? "+" : ""}${fmtMoney(ms.monthNetFree)}</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">今日日常已花 ${fmtMoney(ms.todayExpense)}</div>
          </div>
        </div>
      </section>

      <!-- 日常花销三秒快记盘：每天钱花在哪儿了 -->
      <section class="card">
        <div class="card-header" style="margin-bottom:4px;">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>每天钱花在哪儿了 · 三秒快记<i class="sparkle">✦</i></h2>
            <p class="card-desc">点一下花销去向、填个金额就能记下（给店铺花的本钱放到下面「投资条」里记，不跟个人消费混在一起）。</p>
          </div>
          <span class="badge badge-pink">今日已花 ${fmtMoney(ms.todayExpense)}</span>
        </div>

        <div class="cat-chip-row" id="expenseCatChips">
          ${EXPENSE_CATS.map((c) => `
            <button type="button" class="cat-chip ${selectedExpenseCat === c ? "active" : ""}" data-exp-cat="${c}">${c}</button>
          `).join("")}
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input type="number" step="0.01" min="0" id="inpExpenseAmt" class="input" style="width:138px;" placeholder="金额 (元)" />
          <input type="text" id="inpExpenseNote" class="input" style="flex:1;min-width:160px;" placeholder="随手备注两三个字（选填，如：买菜 / 咖啡）" />
          <button type="button" class="btn btn-primary" id="btnAddExpense">＋记一笔花销</button>
        </div>

        ${ms.monthExpense > 0 ? `
          <div style="margin-top:13px;padding-top:11px;border-top:1px dashed var(--border);">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
              <span><strong>${ms.ym} 日常花销去向分布</strong></span>
              <span>本月共花 <strong>${fmtMoney(ms.monthExpense)}</strong></span>
            </div>
            <div class="spend-stack-bar">
              ${EXPENSE_CATS.map((c, i) => {
                const v = ms.monthExpenseByCat[c] || 0;
                const w = ms.monthExpense > 0 ? (v / ms.monthExpense * 100) : 0;
                return w > 0 ? `<div class="spend-seg-${i}" style="width:${w.toFixed(1)}%;" title="${c}：${formatRawYuan(v)}"></div>` : "";
              }).join("")}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:11.8px;color:var(--text-muted);">
              ${EXPENSE_CATS.map((c, i) => {
                const v = ms.monthExpenseByCat[c] || 0;
                if (v <= 0) return "";
                const pct = Math.round(v / ms.monthExpense * 100);
                return `<span style="display:inline-flex;align-items:center;gap:4px;"><i class="spend-seg-${i}" style="display:inline-block;width:9px;height:9px;border-radius:50%;"></i>${c} ${fmtMoney(v)} (${pct}%)</span>`;
              }).join("")}
            </div>
          </div>
        ` : ""}
      </section>

      <!-- 第一根条：还账总进度条（一个长条 · 点进去直接在底下展开 美团 / 花呗 / 放心借 / 抖音月付 四根长条！） -->
      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>第一根条 · 还账进度条（点长条展开分平台）<i class="sparkle">✦</i></h2>
            <p class="card-desc">平时是一根干净的总还账长条；点一下它，底下直接展开美团、花呗、放心借、抖音月付四根独立长条，哪个平台还了钱就在哪根条上点「＋还一笔」。</p>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" data-add-new-platform="1">＋增补平台</button>
        </div>

        ${renderDebtLongBarAccordionHtml(ms)}
      </section>

      <!-- 第二根条 & 第三根条：店铺成本投资条 × 自己赚钱条（含自动回本与净赚联动线） -->
      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>第二 & 第三根条 · 店铺投入本钱 × 自己赚钱条<i class="sparkle">✦</i></h2>
            <p class="card-desc">往店铺里投的打样、进货、包装本钱全部记在「投资条」，卖货或自营回款记在「赚钱条」，中间自动算出回本进度与纯利润。</p>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" id="btnEditShopGoals">设预算/目标刻度</button>
        </div>

        <!-- 投资条：投入的成本本钱 -->
        <div class="boudoir-tile" style="margin-bottom:11px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px;">
              <div>
                <span class="badge badge-amber">第二根条 · 投入的成本本钱</span>
                <span class="serif-num" style="font-size:24px;font-weight:700;color:#9e6d2b;margin-left:8px;">累计已投 ${fmtMoney(ms.totalInvestAll)}</span>
              </div>
              <span style="font-size:12px;color:var(--text-muted);">本月新投 ${fmtMoney(ms.monthInvest)} · 阶段本钱预算刻度 ${fmtMoney(ms.investGoal)}</span>
            </div>
            <div style="margin-top:4px;">
              ${renderPuppyProgressBar(ms.investPct, { tone: "invest" })}
            </div>
          </div>

          <div>
            <div class="cat-chip-row" style="margin:4px 0 8px;">
              ${INVEST_CATS.map((c) => `
                <button type="button" class="cat-chip ${selectedInvestCat === c ? "active" : ""}" style="padding:3px 10px;font-size:11.8px;" data-inv-cat="${c}">${c}</button>
              `).join("")}
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;">
              <input type="number" step="0.01" min="0" id="inpInvestAmt" class="input" style="width:130px;padding:6px 10px;" placeholder="投入本钱 (元)" />
              <input type="text" id="inpInvestNote" class="input" style="flex:1;min-width:150px;padding:6px 10px;" placeholder="投在哪儿了（如：礼盒打样 / 拿货）" />
              <button type="button" class="btn btn-sm btn-soft" id="btnAddInvest">＋记投入本钱</button>
            </div>
          </div>
        </div>

        <!-- 店铺回本 & 纯赚联动带 -->
        <div class="breakeven-ribbon" style="margin-bottom:11px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:13px;">
            <strong>✦ 店铺本钱回本 & 纯利刻度线</strong>
            ${ms.totalInvestAll === 0 && ms.totalEarnAll === 0
              ? `<span style="color:var(--text-muted);font-size:12px;">记入投入本钱与赚钱进账后自动计算回本差额</span>`
              : (ms.netShopProfit >= 0
                  ? `<span style="color:#3b866a;font-weight:700;">✦ 本钱已 100% 回平！累计纯赚 +${fmtMoney(ms.netShopProfit)}</span>`
                  : `<span style="color:#9e6d2b;font-weight:600;">已回本 ${ms.breakEvenPct}% · 再进账 ${fmtMoney(-ms.netShopProfit)} 即彻底回平本钱</span>`)}
          </div>
          <div style="margin-top:4px;">
            ${renderPuppyProgressBar(ms.breakEvenPct, { tone: "earn", compact: true })}
          </div>
        </div>

        <!-- 自己赚钱条 -->
        <div class="boudoir-tile">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px;">
              <div>
                <span class="badge badge-mint">第三根条 · 自己赚钱条</span>
                <span class="serif-num" style="font-size:24px;font-weight:700;color:#3b866a;margin-left:8px;">本月已赚 ${fmtMoney(ms.monthEarn)}</span>
              </div>
              <span style="font-size:12px;color:var(--text-muted);">累计自己赚钱 ${fmtMoney(ms.totalEarnAll)} · 本月小目标 ${fmtMoney(ms.earnGoal)}</span>
            </div>
            <div style="margin-top:4px;">
              ${renderPuppyProgressBar(ms.earnPct, { tone: "earn" })}
            </div>
          </div>

          <div>
            <div class="cat-chip-row" style="margin:4px 0 8px;">
              ${EARN_CATS.map((c) => `
                <button type="button" class="cat-chip ${selectedEarnCat === c ? "active" : ""}" style="padding:3px 10px;font-size:11.8px;" data-earn-cat="${c}">${c}</button>
              `).join("")}
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;">
              <input type="number" step="0.01" min="0" id="inpEarnAmt" class="input" style="width:130px;padding:6px 10px;" placeholder="赚钱金额 (元)" />
              <input type="text" id="inpEarnNote" class="input" style="flex:1;min-width:150px;padding:6px 10px;" placeholder="来源备注（选填，如：店铺首单回款）" />
              <button type="button" class="btn btn-sm btn-primary" id="btnAddEarn">＋记一笔赚钱</button>
            </div>
          </div>
        </div>
      </section>

      <!-- 第四根条：工资底盘条 -->
      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>第四根条 · 固定工资余量条<i class="sparkle">✦</i></h2>
            <p class="card-desc">每月月初自动满格 ${fmtMoney(ms.salaryGoal)}；你每还一笔账、花一笔日常开销或投一笔本钱，这根工资条就会实时往下扣减，一眼看清手里工资还剩多少。</p>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" id="btnEditSalaryGoal">改固定月薪</button>
        </div>

        <div class="boudoir-tile">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px;">
              <div>
                <span class="badge badge-pink">第四根条 · 固定工资余量</span>
                <span class="serif-num" style="font-size:24px;font-weight:700;color:${ms.salaryRemain >= 0 ? "var(--primary-deep)" : "var(--danger)"};margin-left:8px;">本月还剩 ${fmtMoney(ms.salaryRemain)}</span>
              </div>
              <span style="font-size:12px;color:var(--text-muted);">固定月薪 ${fmtMoney(ms.salaryGoal)}${ms.monthSalary > ms.salaryGoal ? `（含补贴共 ${fmtMoney(ms.monthSalary)}）` : ""} · 本月已用 ${fmtMoney(ms.salaryUsed)}</span>
            </div>
            <div style="margin-top:4px;">
              ${renderPuppyProgressBar(ms.salaryPct, { tone: "salary" })}
            </div>
            <div style="font-size:11.8px;color:var(--text-muted);margin-top:5px;">
              已用明细：本月还账 <strong>${fmtMoney(ms.monthRepay)}</strong> ＋ 日常花销 <strong>${fmtMoney(ms.monthExpense)}</strong> ＋ 投本钱 <strong>${fmtMoney(ms.monthInvest)}</strong>（下个月 1 号自动回满 ${fmtMoney(ms.salaryGoal)}）
            </div>
          </div>

          <div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;">
              <input type="number" step="0.01" min="0" id="inpSalaryAmt" class="input" style="width:145px;padding:6px 10px;" placeholder="额外奖金/补贴 (元)" />
              <input type="text" id="inpSalaryNote" class="input" style="flex:1;min-width:140px;padding:6px 10px;" placeholder="备注（选填，如：绩效补贴）" />
              <button type="button" class="btn btn-sm btn-soft" id="btnAddSalary">＋加记额外补贴</button>
            </div>
          </div>
        </div>
      </section>

      <!-- 最近账目流水与一键撤回纠错 -->
      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h2 class="card-title"><i class="sparkle">✦</i>账目流水明细（共 ${allRecs.length} 笔）<i class="sparkle">✦</i></h2>
            <p class="card-desc">记错了点右侧「撤回」即可删掉；撤回某笔平台还款时会自动把那笔额度加回该平台的剩余欠款里。</p>
          </div>
        </div>

        <div class="cat-chip-row" style="margin-top:0;">
          ${[
            { k: "all", n: "全部" },
            { k: "expense", n: "日常花销" },
            { k: "repay", n: "平台还款" },
            { k: "invest", n: "店铺本钱" },
            { k: "earn", n: "自己赚钱" },
            { k: "salary", n: "工资" }
          ].map((f) => `
            <button type="button" class="cat-chip ${moneyLedgerFilter === f.k ? "active" : ""}" style="padding:3px 11px;font-size:12px;" data-money-filter="${f.k}">${f.n}</button>
          `).join("")}
        </div>

        ${filteredRecs.length === 0 ? `
          <div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13px;background:var(--card-warm);border-radius:16px;border:1px dashed var(--border);">
            这里还没有记录，想到哪笔随时记一笔就好～
          </div>
        ` : `
          <div style="max-height:340px;overflow-y:auto;padding-right:2px;">
            ${filteredRecs.slice(0, 80).map((r) => {
              const meta = typeMeta[r.type] || typeMeta.expense;
              const titleText = r.type === "repay"
                ? `${r.platformName || "平台"}还款${r.note ? " · " + r.note : ""}`
                : `${r.category || meta.label}${r.note ? " · " + r.note : ""}`;
              return `
                <div class="ledger-row">
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <span class="badge ${meta.badge}" style="font-size:10.5px;padding:1px 7px;">${meta.label}</span>
                      <strong style="word-break:break-word;">${escapeHtml(titleText)}</strong>
                    </div>
                    <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${escapeHtml(r.date || "")}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                    <strong class="serif-num" style="font-size:16px;color:${meta.sign === "+" ? "#3b866a" : "var(--primary-deep)"};">
                      ${state.money.hideAmounts ? "¥ ****" : (meta.sign + formatRawYuan(r.amount))}
                    </strong>
                    <button type="button" class="btn btn-sm btn-ghost" style="padding:2px 7px;font-size:11px;" data-del-money-rec="${r.id}">撤回</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </section>
    `;

    document.getElementById("btnBackFromMoney").onclick = () => switchTab("home");
    document.getElementById("btnMoneyToggleMask").onclick = () => {
      state.money.hideAmounts = !state.money.hideAmounts;
      saveState();
      renderAll();
    };

    // 分类胶囊切换
    container.querySelectorAll("[data-exp-cat]").forEach((b) => {
      b.onclick = () => { selectedExpenseCat = b.getAttribute("data-exp-cat"); renderAll(); };
    });
    container.querySelectorAll("[data-inv-cat]").forEach((b) => {
      b.onclick = () => { selectedInvestCat = b.getAttribute("data-inv-cat"); renderAll(); };
    });
    container.querySelectorAll("[data-earn-cat]").forEach((b) => {
      b.onclick = () => { selectedEarnCat = b.getAttribute("data-earn-cat"); renderAll(); };
    });
    container.querySelectorAll("[data-sal-cat]").forEach((b) => {
      b.onclick = () => { selectedSalaryCat = b.getAttribute("data-sal-cat"); renderAll(); };
    });
    container.querySelectorAll("[data-money-filter]").forEach((b) => {
      b.onclick = () => { moneyLedgerFilter = b.getAttribute("data-money-filter"); renderAll(); };
    });

    // 添加通用账目流水辅助函数（纯粹记账，绝不触发贴纸抽卡）
    function pushSimpleMoneyRecord(type, category, amtInputId, noteInputId, labelToast) {
      const amtEl = document.getElementById(amtInputId);
      const noteEl = document.getElementById(noteInputId);
      const amt = roundMoney(amtEl ? amtEl.value : 0);
      if (!(amt > 0)) return showToast("请输入大于 0 的金额哦");
      const note = noteEl ? (noteEl.value || "").trim() : "";
      state.money.records.push({
        id: "mr_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        date: todayStr(),
        type,
        category,
        amount: amt,
        note
      });
      saveState();
      showToast(`已记下${labelToast}：${formatRawYuan(amt)}`);
      renderAll();
    }

    document.getElementById("btnAddExpense").onclick = () =>
      pushSimpleMoneyRecord("expense", selectedExpenseCat, "inpExpenseAmt", "inpExpenseNote", `「${selectedExpenseCat}」花销`);
    document.getElementById("inpExpenseAmt").onkeydown = (e) => {
      if (e.key === "Enter") document.getElementById("btnAddExpense").click();
    };
    document.getElementById("inpExpenseNote").onkeydown = (e) => {
      if (e.key === "Enter") document.getElementById("btnAddExpense").click();
    };

    document.getElementById("btnAddInvest").onclick = () =>
      pushSimpleMoneyRecord("invest", selectedInvestCat, "inpInvestAmt", "inpInvestNote", `店铺本钱「${selectedInvestCat}」`);
    document.getElementById("btnAddEarn").onclick = () =>
      pushSimpleMoneyRecord("earn", selectedEarnCat, "inpEarnAmt", "inpEarnNote", `赚钱进账「${selectedEarnCat}」`);
    document.getElementById("btnAddSalary").onclick = () =>
      pushSimpleMoneyRecord("salary", "奖金绩效", "inpSalaryAmt", "inpSalaryNote", "额外奖金/补贴");

    bindDebtLongBarEvents(container);
    document.getElementById("btnEditShopGoals").onclick = openEditShopGoalsModal;
    document.getElementById("btnEditSalaryGoal").onclick = openEditSalaryGoalModal;

    container.querySelectorAll("[data-del-money-rec]").forEach((b) => {
      b.onclick = () => {
        const rid = b.getAttribute("data-del-money-rec");
        const idx = state.money.records.findIndex((x) => x.id === rid);
        if (idx < 0) return;
        const rec = state.money.records[idx];
        if (rec.type === "repay" && rec.platformId) {
          const pf = state.money.debtPlatforms.find((p) => p.id === rec.platformId);
          if (pf) {
            const restore = roundMoney(rec.actualDeducted !== undefined ? rec.actualDeducted : rec.amount);
            pf.remainingAmount = roundMoney(pf.remainingAmount + restore);
          }
        }
        state.money.records.splice(idx, 1);
        saveState();
        showToast("已撤回该笔记录");
        renderAll();
      };
    });
  }

  function openDebtPlatformModal(editId) {
    const existing = editId ? (state.money.debtPlatforms || []).find((p) => p.id === editId) : null;
    openModal(`
      <h3 style="font-family:var(--title-font);margin:0 0 6px;font-size:19px;">
        ✦ ${existing ? `修改「${escapeHtml(existing.name)}」额度与计划` : "添加还款平台"}
      </h3>
      <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 12px;">把各个平台的欠款分开列清楚，以后每月在哪个平台还了钱，点一下就能自动扣减。</p>
      <div style="display:flex;flex-direction:column;gap:9px;">
        <div>
          <label style="font-size:12px;color:var(--text-muted);">平台名称（如：花呗 / 招行信用卡 / 京东白条）</label>
          <input id="pfName" class="input" style="width:100%;margin-top:3px;" value="${escapeHtml(existing ? existing.name : "")}" placeholder="输入平台名称..." />
        </div>
        <div>
          <label style="font-size:12px;color:var(--text-muted);">当前剩余欠款总额 (元)</label>
          <input type="number" step="0.01" min="0" id="pfRem" class="input" style="width:100%;margin-top:3px;" value="${existing && existing.remainingAmount > 0 ? existing.remainingAmount : ""}" placeholder="例如：6500" />
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label style="font-size:12px;color:var(--text-muted);">每月计划还多少 (选填)</label>
            <input type="number" step="0.01" min="0" id="pfPlan" class="input" style="width:100%;margin-top:3px;" value="${existing && existing.monthlyPlan ? existing.monthlyPlan : ""}" placeholder="如：1200" />
          </div>
          <div>
            <label style="font-size:12px;color:var(--text-muted);">每月几号还款 (1-31选填)</label>
            <input type="number" min="1" max="31" id="pfDue" class="input" style="width:100%;margin-top:3px;" value="${existing && existing.dueDay ? existing.dueDay : ""}" placeholder="如：10" />
          </div>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:15px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" style="flex:1;" id="btnSavePf">保存平台</button>
        ${existing ? `<button type="button" class="btn btn-ghost" id="btnRemovePf" style="color:#b84a62;">移出平台</button>` : ""}
        <button type="button" class="btn btn-ghost" onclick="window._closeModal()">取消</button>
      </div>
    `);
    document.getElementById("btnSavePf").onclick = () => {
      const name = (document.getElementById("pfName").value || "").trim();
      const rem = roundMoney(document.getElementById("pfRem").value);
      const plan = Math.max(0, roundMoney(document.getElementById("pfPlan").value));
      const dueRaw = parseInt(document.getElementById("pfDue").value, 10);
      const dueDay = (!isNaN(dueRaw) && dueRaw >= 1 && dueRaw <= 31) ? dueRaw : null;
      if (!name) return showToast("请填一下平台名字哦");
      if (rem < 0) return showToast("剩余欠款不能为负数");
      if (existing) {
        const loggedRepaid = (state.money.records || [])
          .filter((r) => r.type === "repay" && r.platformId === existing.id)
          .reduce((acc, r) => roundMoney(acc + roundMoney(r.actualDeducted !== undefined ? r.actualDeducted : r.amount)), 0);
        existing.name = name;
        existing.remainingAmount = rem;
        existing.initialAmount = roundMoney(rem + loggedRepaid);
        existing.monthlyPlan = plan;
        existing.dueDay = dueDay;
      } else {
        state.money.debtPlatforms.push({
          id: "pf_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
          name,
          initialAmount: rem,
          remainingAmount: rem,
          monthlyPlan: plan,
          dueDay
        });
      }
      saveState();
      closeModal();
      showToast(`已保存还款平台「${name}」`);
      renderAll();
    };
    const btnRem = document.getElementById("btnRemovePf");
    if (btnRem && existing) {
      btnRem.onclick = () => {
        state.money.debtPlatforms = state.money.debtPlatforms.filter((p) => p.id !== existing.id);
        saveState();
        closeModal();
        showToast(`已移出「${existing.name}」`);
        renderAll();
      };
    }
  }

  function openRepayPlatformModal(platformId) {
    const pf = (state.money.debtPlatforms || []).find((p) => p.id === platformId);
    if (!pf) return;
    const defaultRepay = pf.monthlyPlan > 0 ? Math.min(pf.monthlyPlan, pf.remainingAmount) : pf.remainingAmount;
    openModal(`
      <h3 style="font-family:var(--title-font);margin:0 0 6px;font-size:19px;">✦ 记一笔「${escapeHtml(pf.name)}」还款</h3>
      <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 12px;">当前该平台还剩 <strong>${formatRawYuan(pf.remainingAmount)}</strong>，确认还款后将自动扣减该平台余额与总负债条：</p>
      <div style="display:flex;flex-direction:column;gap:9px;">
        <div>
          <label style="font-size:12px;color:var(--text-muted);">本次还款金额 (元)</label>
          <input type="number" step="0.01" min="0" id="inpRepayAmt" class="input" style="width:100%;margin-top:3px;" value="${defaultRepay > 0 ? defaultRepay : ""}" />
        </div>
        <div>
          <label style="font-size:12px;color:var(--text-muted);">备注（选填，如：12月账单已还）</label>
          <input type="text" id="inpRepayNote" class="input" style="width:100%;margin-top:3px;" placeholder="选填..." />
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:15px;">
        <button type="button" class="btn btn-primary" style="flex:1;" id="btnConfirmRepay">✓ 确认还款并缩减负债条</button>
        <button type="button" class="btn btn-ghost" onclick="window._closeModal()">取消</button>
      </div>
    `);
    document.getElementById("btnConfirmRepay").onclick = () => {
      const amt = roundMoney(document.getElementById("inpRepayAmt").value);
      const note = (document.getElementById("inpRepayNote").value || "").trim();
      if (!(amt > 0)) return showToast("请输入大于 0 的还款金额");
      const before = pf.remainingAmount;
      pf.remainingAmount = Math.max(0, roundMoney(before - amt));
      const actualDeducted = roundMoney(before - pf.remainingAmount);
      state.money.records.push({
        id: "mr_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        date: todayStr(),
        type: "repay",
        category: "平台还款",
        platformId: pf.id,
        platformName: pf.name,
        amount: amt,
        actualDeducted,
        note
      });
      saveState();
      closeModal();
      showToast(pf.remainingAmount <= 0 ? `🎉 「${pf.name}」已彻底结清归零！` : `已从「${pf.name}」扣减 ${formatRawYuan(amt)}，还剩 ${formatRawYuan(pf.remainingAmount)}`);
      renderAll();
    };
  }

  function openEditShopGoalsModal() {
    openModal(`
      <h3 style="font-family:var(--title-font);margin:0 0 8px;font-size:18px;">✦ 调整店铺本钱预算 & 本月赚钱刻度</h3>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div>
          <label style="font-size:12px;color:var(--text-muted);">店铺阶段投入本钱预算上限刻度 (元)</label>
          <input type="number" min="100" step="100" id="inpGoalInvest" class="input" style="width:100%;margin-top:3px;" value="${state.money.investBudgetGoal || 10000}" />
        </div>
        <div>
          <label style="font-size:12px;color:var(--text-muted);">本月自己赚钱目标刻度 (元)</label>
          <input type="number" min="100" step="100" id="inpGoalEarn" class="input" style="width:100%;margin-top:3px;" value="${state.money.monthlyEarnGoal || 5000}" />
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:14px;">
        <button type="button" class="btn btn-primary" style="flex:1;" id="btnSaveShopGoals">保存刻度</button>
        <button type="button" class="btn btn-ghost" onclick="window._closeModal()">取消</button>
      </div>
    `);
    document.getElementById("btnSaveShopGoals").onclick = () => {
      state.money.investBudgetGoal = Math.max(100, roundMoney(document.getElementById("inpGoalInvest").value || 10000));
      state.money.monthlyEarnGoal = Math.max(100, roundMoney(document.getElementById("inpGoalEarn").value || 5000));
      saveState();
      closeModal();
      showToast("已更新预算与赚钱目标刻度");
      renderAll();
    };
  }

  function openEditSalaryGoalModal() {
    openModal(`
      <h3 style="font-family:var(--title-font);margin:0 0 8px;font-size:18px;">✦ 调整每月工资刻度</h3>
      <div>
        <label style="font-size:12px;color:var(--text-muted);">预期月薪刻度 (元)</label>
        <input type="number" min="100" step="100" id="inpGoalSal" class="input" style="width:100%;margin-top:3px;" value="${state.money.monthlySalaryGoal || 6000}" />
      </div>
      <div style="display:flex;gap:8px;margin-top:14px;">
        <button type="button" class="btn btn-primary" style="flex:1;" id="btnSaveSalGoal">保存刻度</button>
        <button type="button" class="btn btn-ghost" onclick="window._closeModal()">取消</button>
      </div>
    `);
    document.getElementById("btnSaveSalGoal").onclick = () => {
      state.money.monthlySalaryGoal = Math.max(100, roundMoney(document.getElementById("inpGoalSal").value || 6000));
      saveState();
      closeModal();
      showToast("已更新每月工资刻度");
      renderAll();
    };
  }

  function openFocusModal(task) {
    let secLeft = Math.round((parseFloat(task.hours) || 1) * 3600);
    let paused = false;
    openModal(`
      <div style="text-align:center;">
        <span class="badge badge-pink">全屏心流 · 早干完早收工变美</span>
        <h3 style="font-family:var(--title-font);margin:10px 0 4px;font-size:18px;">${escapeHtml(task.title)}</h3>
        <div id="focusClock" class="serif-num" style="font-size:42px;margin:16px 0;color:var(--primary-deep);"></div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="btn btn-soft" id="btnFocusPause">暂停</button>
          <button type="button" class="btn btn-primary" id="btnFocusFinish">✓ 这项干完了！</button>
          <button type="button" class="btn btn-ghost" onclick="window._closeModal()">收起</button>
        </div>
      </div>
    `);
    const clockEl = document.getElementById("focusClock");
    const fmt = (s) => `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(s % 60)}`;
    clockEl.textContent = fmt(secLeft);
    activeTimerInterval = setInterval(() => {
      if (paused) return;
      if (secLeft > 0) { secLeft--; clockEl.textContent = fmt(secLeft); }
    }, 1000);
    document.getElementById("btnFocusPause").onclick = (e) => { paused = !paused; e.target.textContent = paused ? "继续" : "暂停"; };
    document.getElementById("btnFocusFinish").onclick = () => {
      task.done = true;
      saveState();
      checkWorkCompletionReward();
      closeModal();
      renderAll();
    };
  }

  function openMicroBreakModal() {
    openModal(`
      <h3 style="font-family:var(--title-font);margin:0 0 6px;font-size:18px;">✦ 工作间隙 · 抽几分钟变美微操</h3>
      <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 10px;">等 AI 跑结果或坐久了，顺手挑一个做完：</p>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <button type="button" class="btn btn-soft" id="mbBreath">8分钟 90/90 肋骨内收呼吸（内置跟球）</button>
        ${CATALOG.microRoutines.map((m) => `
          <a href="${escapeHtml(getCourseUrl(m))}" target="_blank" rel="noopener" class="btn btn-soft" style="text-decoration:none;justify-content:space-between;">
            <span>✦ ${m.name}</span><span class="badge badge-muted">${m.duration}</span>
          </a>
        `).join("")}
      </div>
      <button type="button" class="btn btn-ghost" style="width:100%;margin-top:12px;" onclick="window._closeModal()">返回工作</button>
    `);
    document.getElementById("mbBreath").onclick = openBreatherModal;
  }

  function openBreatherModal() {
    let round = 1, maxRounds = 10, phase = "inhale";
    openModal(`
      <div style="text-align:center;">
        <span class="badge badge-pink">90/90 仰卧双脚踩墙 · 肋骨内收呼吸</span>
        <p style="font-size:12.5px;color:var(--text-muted);margin:8px 0;">肩颈放松、尾骨微轻不挺腰，跟着圆球吸气展开后背、慢呼让下肋回落：</p>
        <div id="breathBall" class="breath-circle inhale">鼻吸 3 秒</div>
        <div id="breathCount" style="font-size:13px;font-weight:600;margin-bottom:12px;">第 1 / 10 次呼吸</div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-primary" style="flex:1;" id="btnDoneBreathNow">✓ 练完打卡</button>
          <button type="button" class="btn btn-ghost" onclick="window._closeModal()">关闭</button>
        </div>
      </div>
    `);
    const ball = document.getElementById("breathBall");
    const cnt = document.getElementById("breathCount");
    function stepBreath() {
      if (!document.getElementById("breathBall")) return;
      if (phase === "inhale") {
        phase = "exhale";
        ball.className = "breath-circle exhale";
        ball.textContent = "缩唇慢呼 5 秒";
        activeTimerInterval = setTimeout(stepBreath, 5000);
      } else {
        if (round >= maxRounds) { ball.textContent = "完成啦 ✦"; return; }
        round++;
        cnt.textContent = `第 ${round} / ${maxRounds} 次呼吸`;
        phase = "inhale";
        ball.className = "breath-circle inhale";
        ball.textContent = "鼻吸 3 秒";
        activeTimerInterval = setTimeout(stepBreath, 3000);
      }
    }
    activeTimerInterval = setTimeout(stepBreath, 3000);
    document.getElementById("btnDoneBreathNow").onclick = () => {
      state.todayBreathDone = true;
      saveState();
      closeModal();
      showToast("今日肋骨内收呼吸已完成！");
      renderAll();
    };
  }

  function openSimpleCountdownModal(title, seconds, tip, onFinish) {
    let left = seconds;
    openModal(`
      <div style="text-align:center;">
        <h3 style="font-family:var(--title-font);margin:0 0 6px;font-size:18px;">${title}</h3>
        <p style="font-size:12.5px;color:var(--text-muted);margin:0;">${tip}</p>
        <div id="simpleCd" class="serif-num" style="font-size:42px;color:var(--primary-deep);margin:16px 0;"></div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-primary" style="flex:1;" id="btnSimpleDone">✓ 已完成打卡</button>
          <button type="button" class="btn btn-ghost" onclick="window._closeModal()">关闭</button>
        </div>
      </div>
    `);
    const el = document.getElementById("simpleCd");
    const renderSec = () => { el.textContent = `${pad2(Math.floor(left / 60))}:${pad2(left % 60)}`; };
    renderSec();
    activeTimerInterval = setInterval(() => {
      if (left > 0) { left--; renderSec(); }
      else { clearInterval(activeTimerInterval); el.textContent = "时间到 ✦"; }
    }, 1000);
    document.getElementById("btnSimpleDone").onclick = () => {
      closeModal();
      if (onFinish) onFinish();
      showToast(`✓ ${title}已完成！`);
    };
  }

  function openBackupModal() {
    openModal(`
      <h3 style="font-family:var(--title-font);margin:0 0 6px;font-size:18px;">✦ 换新手机备份 & 恢复</h3>
      <div style="background:var(--mint-soft);border:1px solid #9fd4be;border-radius:14px;padding:9px 12px;font-size:12px;color:var(--mint);margin-bottom:9px;line-height:1.5;">
        <strong>平时完全不用手动点这里！</strong> 你每天打勾、记账、改收工时间和存入的对比照，在点下的那一秒就已 100% 自动保存在你这台手机里了。
      </div>
      <p style="font-size:12.5px;color:var(--text-muted);line-height:1.55;margin:0;">
        只有以后换新手机、或者你想额外导出一份存档文件发到微信/电脑留底时，才用到下方按钮：
      </p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-primary" id="btnExportJson">导出我的完整存档 (.json)</button>
        <label class="btn btn-soft" style="cursor:pointer;">
          从存档文件恢复进度
          <input type="file" id="inpImportJson" accept="application/json,.json" style="display:none;" />
        </label>
      </div>
      <button type="button" class="btn btn-ghost" style="width:100%;margin-top:12px;" onclick="window._closeModal()">关闭</button>
    `);
    document.getElementById("btnExportJson").onclick = async () => {
      const photos = window.PhotoVault ? await window.PhotoVault.exportAll() : [];
      const payload = Object.assign({}, state, { _privatePhotoVaultBackup: photos });
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `星星完整存档_含私密对比册_${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("完整存档（含私密蜕变对比相册）已导出！");
    };
    document.getElementById("inpImportJson").onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          const vaultItems = parsed._privatePhotoVaultBackup;
          delete parsed._privatePhotoVaultBackup;
          if (Array.isArray(vaultItems) && window.PhotoVault) {
            await window.PhotoVault.importAll(vaultItems);
          }
          localStorage.setItem(STORE_KEY, JSON.stringify(parsed));
          state = loadState();
          await syncPhotoVaultCounts();
          closeModal();
          showToast("存档与私密对比相册已完整恢复！");
          renderAll();
        } catch (err) {
          showToast("存档文件格式不正确");
        }
      };
      r.readAsText(f);
    };
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function renderAll() {
    renderHeader();
    const main = document.getElementById("mainView");
    if (state.activeTab === "home") renderHome(main);
    else if (state.activeTab === "work") renderWork(main);
    else if (state.activeTab === "sport") renderSport(main);
    else if (state.activeTab === "beauty") renderBeauty(main);
    else if (state.activeTab === "makeup") renderMakeup(main);
    else if (state.activeTab === "food") renderFood(main);
    else if (state.activeTab === "money") renderMoney(main);
    else renderPuppy(main);
    renderNav();
  }

  window._closeModal = closeModal;
  window._goTab = switchTab;

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  // 请求 iOS Safari / 桌面轻应用开启持久化本地存储保护，防止系统自动清理7天离线记录
  if (navigator.storage && typeof navigator.storage.persist === "function") {
    navigator.storage.persist().catch(() => {});
  }
  // 首次打开 6 秒后，以每次仅 2 张的温和排队方式静默缓存贴纸，绝不抢占当前页面可见小狗的加载带宽！
  if ("caches" in window && location.protocol.startsWith("http")) {
    setTimeout(async () => {
      try {
        const cache = await caches.open("xingxing-pretty-v25");
        const priorityDogs = [
          "assets/stickers_couture/companions/COMP-03.webp",
          "assets/stickers_couture/companions/COMP-07.webp",
          "assets/stickers_couture/companions/COMP-08.webp",
          "assets/stickers_couture/companions/COMP-12.webp",
          "assets/stickers_couture/companions/COMP-04.webp",
          "assets/stickers_couture/companions/COMP-10.webp"
        ].map(verUrl);
        const urls = new Set(priorityDogs);
        (CATALOG.companions || []).forEach((c) => c.img && urls.add(verUrl(c.img)));
        (STICKERS.small || []).forEach((s) => s.img && urls.add(verUrl(s.img)));
        (STICKERS.big || []).forEach((b) => b.img && urls.add(verUrl(b.img)));
        const queue = Array.from(urls);
        let cursor = 0;
        async function worker() {
          while (cursor < queue.length) {
            const u = queue[cursor++];
            try {
              const hit = await cache.match(u, { ignoreSearch: true });
              if (!hit) await cache.add(u);
            } catch (_) {}
          }
        }
        await Promise.all([worker(), worker()]);
      } catch (_) {}
    }, 6000);
  }

  async function syncPhotoVaultCounts() {
    if (!window.PhotoVault) return;
    if (state.browMasterImg) {
      await window.PhotoVault.addEntry({
        albumId: "brow_master",
        date: todayStr(),
        note: "店里定型的标准素眉母版照",
        imgDataUrl: state.browMasterImg
      });
      state.browMasterImg = null;
    }
    state.photoCounts = await window.PhotoVault.getAllCounts();
    saveState();
  }

  setInterval(renderHeader, 60000);
  renderAll();
  syncPhotoVaultCounts().then(() => renderAll());
})();
