// 星星变漂亮养成记 · 核心课程、排期、食材与19只小狗伙伴真值数据
window.APP_CATALOG = {
  // 30只不同品种的专属陪伴小狗角色（100%全员统一法式奶油水彩轻高定画风，与多犬剧场大贴纸零张重复！）
  companions: [
    { id: "dog_01", name: "伯恩山犬", img: "assets/stickers_couture/companions/COMP-01.webp", initUnlocked: true, vibe: "守着玫瑰茶壶陪你按时收工不熬夜" },
    { id: "dog_14", name: "棉花面纱犬", img: "assets/stickers_couture/companions/COMP-07.webp", initUnlocked: true, vibe: "中分蓬松长棉絮毛，陪你认真涂面霜护肤" },
    { id: "dog_07", name: "奶金约克夏", img: "assets/stickers_couture/companions/COMP-08.webp", initUnlocked: true, vibe: "香槟奶金配樱花蝴蝶结，陪你精致打腮红" },
    { id: "dog_20", name: "比熊犬", img: "assets/stickers_couture/companions/COMP-02.webp", initUnlocked: false, vibe: "圆滚滚棉花糖卷毛头，拿着蕾丝粉扑陪你护肤" },
    { id: "dog_04", name: "马尔济斯犬", img: "assets/stickers_couture/companions/COMP-09.webp", initUnlocked: false, vibe: "纯白丝缎直毛配薄荷小揪揪，陪你珍珠梳养发" },
    { id: "dog_08", name: "奶油可卡布", img: "assets/stickers_couture/companions/COMP-10.webp", initUnlocked: false, vibe: "蜜杏大波浪垂耳泰迪卷，陪你慢品玫瑰花茶" },
    { id: "dog_21", name: "查理王小猎犬", img: "assets/stickers_couture/companions/COMP-11.webp", initUnlocked: false, vibe: "法式宫廷栗白丝缎长耳，陪你喷上晚安香氛" },
    { id: "dog_22", name: "蝴蝶犬", img: "assets/stickers_couture/companions/COMP-12.webp", initUnlocked: false, vibe: "翩翩蝴蝶大耳羽，陪你轻盈练芭蕾好体态" },
    { id: "dog_23", name: "奶油博美犬", img: "assets/stickers_couture/companions/COMP-13.webp", initUnlocked: false, vibe: "蓬松甜美小狐狸绒球，陪你轻拍服帖底妆" },
    { id: "dog_24", name: "威尔士柯基", img: "assets/stickers_couture/companions/COMP-14.webp", initUnlocked: false, vibe: "系草莓蕾丝领巾的小短腿，陪你手账打卡" },
    { id: "dog_25", name: "喜乐蒂牧羊犬", img: "assets/stickers_couture/companions/COMP-15.webp", initUnlocked: false, vibe: "雪白大围脖温柔小牧羊，衔来薰衣草晚安香" },
    { id: "dog_26", name: "奶金西施犬", img: "assets/stickers_couture/companions/COMP-16.webp", initUnlocked: false, vibe: "扎粉缎小冲天辫，陪你粉玉刮痧紧致轮廓" },
    { id: "dog_27", name: "贝灵顿梗", img: "assets/stickers_couture/companions/COMP-17.webp", initUnlocked: false, vibe: "软萌珍珠小绵羊造型，抱真丝眼罩催你早睡" },
    { id: "dog_28", name: "英国可卡犬", img: "assets/stickers_couture/companions/COMP-18.webp", initUnlocked: false, vibe: "蜜金丝绒长垂耳，替你守护鎏金首饰八音盒" },
    { id: "dog_05", name: "标准雪纳瑞", img: "assets/stickers_couture/companions/COMP-03.webp", initUnlocked: false, vibe: "系薄荷格纹小领结，陪你用羽毛笔写火漆手账" },
    { id: "dog_15", name: "意大利灵缇", img: "assets/stickers_couture/companions/COMP-04.webp", initUnlocked: false, vibe: "系粉缎芭蕾蕾丝领圈，优雅修长线条代言狗" },
    { id: "dog_11", name: "法国斗牛犬", img: "assets/stickers_couture/companions/COMP-05.webp", initUnlocked: false, vibe: "举着鎏金雕花手镜陪你每天臭美变漂亮" },
    { id: "dog_13", name: "玩具贵宾犬", img: "assets/stickers_couture/companions/COMP-06.webp", initUnlocked: false, vibe: "戴刺绣蕾丝睡帽抱星星枕陪你准点入睡" },
    { id: "dog_03", name: "长毛吉娃娃", img: "assets/stickers_couture/companions/COMP-19.webp", initUnlocked: false, vibe: "系樱花蕾丝小领圈，陪你挑选最衬肤色的玫瑰口红" },
    { id: "dog_02", name: "边境牧羊犬", img: "assets/stickers_couture/companions/COMP-20.webp", initUnlocked: false, vibe: "系薄荷丝带蝴蝶结，活力满满陪你芭杆拉伸" },
    { id: "dog_06", name: "古代牧羊犬", img: "assets/stickers_couture/companions/COMP-21.webp", initUnlocked: false, vibe: "毛茸茸温柔大暖狗，守着水彩盘陪你记漂亮日常" },
    { id: "dog_09", name: "迷你小黑柴", img: "assets/stickers_couture/companions/COMP-22.webp", initUnlocked: false, vibe: "圆脸豆豆眉小黑柴，每天提醒你吃一勺香香黑芝麻" },
    { id: "dog_10", name: "金毛寻回犬", img: "assets/stickers_couture/companions/COMP-23.webp", initUnlocked: false, vibe: "暖阳奶油小金毛，替你守护鎏金丝带今日心愿单" },
    { id: "dog_12", name: "阿富汗猎犬", img: "assets/stickers_couture/companions/COMP-24.webp", initUnlocked: false, vibe: "香槟丝缎长耳羽，陪你给秀发喷上温柔香雾" },
    { id: "dog_16", name: "微笑萨摩耶", img: "assets/stickers_couture/companions/COMP-25.webp", initUnlocked: false, vibe: "雪白微笑小天使，备好玫瑰牛奶浴给你满满好气色" },
    { id: "dog_17", name: "长毛腊肠犬", img: "assets/stickers_couture/companions/COMP-26.webp", initUnlocked: false, vibe: "系薄荷刺绣领圈，守着软软针织袜呵护你的足弓" },
    { id: "dog_18", name: "西高地白梗", img: "assets/stickers_couture/companions/COMP-27.webp", initUnlocked: false, vibe: "圆圆白菊花小脸，扶着复古粉色相机记录你的蜕变" },
    { id: "dog_19", name: "绒绒小土松", img: "assets/stickers_couture/companions/COMP-28.webp", initUnlocked: false, vibe: "戴金铃铛红丝带，憨萌守护你的玫瑰茶杯与漂亮小窝" },
    { id: "dog_29", name: "大白熊幼犬", img: "assets/stickers_couture/companions/COMP-29.webp", initUnlocked: false, vibe: "系珍珠薄荷宽丝带，守着薰衣草软枕陪你安稳入眠" },
    { id: "dog_30", name: "香槟哈瓦那犬", img: "assets/stickers_couture/companions/COMP-30.webp", initUnlocked: false, vibe: "别着草莓蕾丝小发夹，提醒你打开珍珠花盒吃维他命" }
  ],

  // 100天状态挑战 · 每日22分钟精致微操（截图4项短课）
  microRoutines: [
    {
      id: "micro_eye",
      name: "眼神操 3.0",
      duration: "04:42",
      author: "小伢儿乖乖",
      tip: "练眼神聚焦与灵动感，工作盯屏幕累了做最解乏",
      url: "https://www.bilibili.com/video/BV12L9DBXEkW/"
    },
    {
      id: "micro_neck",
      name: "淡化颈纹 · 颈部放松操",
      duration: "05:00",
      author: "1米93的大毛",
      tip: "极干皮铁律：做之前必须先涂润面霜或颈霜，绝不干扯脖子皮肤！",
      url: "https://www.bilibili.com/video/BV1nu411p7X2/"
    },
    {
      id: "micro_chopstick",
      name: "日本筷子操 · 改善大小脸跟练",
      duration: "10:00",
      author: "中文提示跟练版",
      tip: "嘴角轻含找两边对称提拉感即可，千万别死咬硬啃防下巴关节酸痛",
      url: "https://www.bilibili.com/video/BV1FM411K7XA/"
    },
    {
      id: "micro_arch",
      name: "直腿必练 · 建立足弓力量",
      duration: "05:26",
      author: "瑜伽TING",
      tip: "照顾拇外翻与足弓力线，减少小腿外翻代偿，无痛范围内跟练",
      url: "https://www.bilibili.com/video/BV1fF411M74L/"
    }
  ],

  // 欧阳春晓《芭杆运动14天曼妙挑战》精确秒级直达表（B站实测核查）
  barre14Days: [
    { day: 1, label: "Day 1", duration: "40分34秒", rest: false, url: "https://www.bilibili.com/video/BV1iuTt6xE4g/?t=57" },
    { day: 2, label: "Day 2", duration: "40分06秒", rest: false, url: "https://www.bilibili.com/video/BV1iuTt6xE4g/?t=2491" },
    { day: 3, label: "Day 3 · 休", duration: "休息日(57秒)", rest: true, url: "https://www.bilibili.com/video/BV1iuTt6xE4g/?t=4897" },
    { day: 4, label: "Day 4", duration: "36分53秒", rest: false, url: "https://www.bilibili.com/video/BV1iuTt6xE4g/?t=4954" },
    { day: 5, label: "Day 5", duration: "36分07秒", rest: false, url: "https://www.bilibili.com/video/BV1iuTt6xE4g/?t=7167" },
    { day: 6, label: "Day 6 · 休", duration: "休息日(53秒)", rest: true, url: "https://www.bilibili.com/video/BV1iuTt6xE4g/?t=9334" },
    { day: 7, label: "Day 7", duration: "33分07秒", rest: false, url: "https://www.bilibili.com/video/BV1iuTt6xE4g/?t=9387" },
    { day: 8, label: "Day 8", duration: "33分09秒", rest: false, url: "https://www.bilibili.com/video/BV1qANw62Ek6/?t=27" },
    { day: 9, label: "Day 9", duration: "43分19秒", rest: false, url: "https://www.bilibili.com/video/BV1qANw62Ek6/?t=2016" },
    { day: 10, label: "Day 10 · 休", duration: "休息日(1分半)", rest: true, url: "https://www.bilibili.com/video/BV1qANw62Ek6/?t=4615" },
    { day: 11, label: "Day 11", duration: "38分54秒", rest: false, url: "https://www.bilibili.com/video/BV1qANw62Ek6/?t=4704" },
    { day: 12, label: "Day 12 · 休", duration: "休息日(25秒)", rest: true, url: "https://www.bilibili.com/video/BV1qANw62Ek6/?t=7038" },
    { day: 13, label: "Day 13", duration: "42分11秒", rest: false, url: "https://www.bilibili.com/video/BV1qANw62Ek6/?t=7063" },
    { day: 14, label: "Day 14", duration: "35分46秒", rest: false, url: "https://www.bilibili.com/video/BV1qANw62Ek6/?t=9594" }
  ],

  // 塑形大主课随选池（欧阳春晓6节独立芭杆 + 100天截图3节王牌大课）
  mainWorkouts: [
    {
      id: "mw_posture_queen",
      tag: "专治圆肩耸肩",
      name: "体态大师 · 气场女王2020（改善驼背/头前伸/斜方肌）",
      duration: "31:11",
      url: "https://www.bilibili.com/video/BV1MA411h7A1/"
    },
    {
      id: "mw_hourglass_3",
      tag: "100天同款收腰",
      name: "欧阳春晓 · 沙漏腰3.0进阶（站立无跑跳+胸椎髋灵活）",
      duration: "29:59",
      url: "https://www.bilibili.com/video/BV13DJVzsEkK/"
    },
    {
      id: "mw_jo_cardio",
      tag: "100天快乐燃脂",
      name: "Jo姐 · 30分钟无跳跃无深蹲全身燃脂HIIT操",
      duration: "30:00",
      url: "https://www.bilibili.com/video/BV1cY4y1L7yS/"
    },
    {
      id: "mw_barre_new40",
      tag: "芭杆全身最新",
      name: "欧阳春晓 · 40MIN芭杆肩背臀腿（含热身拉伸·可空手）",
      duration: "41:25",
      url: "https://www.bilibili.com/video/BV1sjCxzzEjv/"
    },
    {
      id: "mw_barre_arm20",
      tag: "芭杆薄背手臂",
      name: "欧阳春晓 · 20分钟Barre芭杆练手臂×薄背",
      duration: "24:32",
      url: "https://www.bilibili.com/video/BV11Autz4EoV/"
    },
    {
      id: "mw_barre_upper30",
      tag: "芭杆体态薄背",
      name: "欧阳春晓 · 30分钟Barre上肢雕刻·体态薄背",
      duration: "35:03",
      url: "https://www.bilibili.com/video/BV1qQc4zxEsi/"
    },
    {
      id: "mw_barre_waist30",
      tag: "芭杆沙漏腰",
      name: "欧阳春晓 · 芭杆版沙漏腰30分钟完整版",
      duration: "36:18",
      url: "https://www.bilibili.com/video/BV14rZcB4EtH/"
    },
    {
      id: "mw_barre_hip1",
      tag: "芭杆臀腿核心",
      name: "欧阳春晓 · 30分钟Barre臀腿紧致×腰腹核心",
      duration: "33:27",
      url: "https://www.bilibili.com/video/BV1hTWBzvEXn/"
    },
    {
      id: "mw_barre_hip2",
      tag: "芭杆臀腿平衡",
      name: "欧阳春晓 · 30分钟Barre站立臀腿雕刻｜平衡与控制",
      duration: "36:32",
      url: "https://www.bilibili.com/video/BV1FczFBcEBQ/"
    }
  ],

  // 171cm 薄肌紧致围度比例系数
  measurementDefs: [
    { id: "waist", name: "腰围（最细处）", ratioLow: 0.351, ratioHigh: 0.362, defaultInit: "65", defaultCurr: "65", defaultGoal: "60.5", tip: "肋骨呼吸+芭杆收紧深层腹横肌" },
    { id: "underbust", name: "呼气胸下围（看肋骨）", ratioLow: 0.398, ratioHigh: 0.415, defaultInit: "", defaultCurr: "", defaultGoal: "69.5", tip: "观察肋骨外扩往里收平最准" },
    { id: "hip", name: "臀围（侧面最翘处）", ratioLow: 0.520, ratioHigh: 0.538, defaultInit: "", defaultCurr: "", defaultGoal: "90.5", tip: "臀线上提拉长腿、配薄腰出沙漏比", isHip: true },
    { id: "thigh", name: "大腿围（臀下最粗）", ratioLow: 0.278, ratioHigh: 0.290, defaultInit: "", defaultCurr: "", defaultGoal: "48.5", tip: "大腿内侧紧实不松晃" },
    { id: "calf", name: "小腿围（小腿肚）", ratioLow: 0.184, ratioHigh: 0.195, defaultInit: "", defaultCurr: "", defaultGoal: "32.2", tip: "足弓发力顺了减少小腿外翻水肿" },
    { id: "arm", name: "大臂围（自然下垂）", ratioLow: 0.135, ratioHigh: 0.143, defaultInit: "", defaultCurr: "", defaultGoal: "23.8", tip: "薄背手臂课收紧大臂后侧" }
  ],

  // 脂溢性皮炎 7 步滚动洗头队列
  shampooCycle: [
    { step: 1, key: "med", name: "药用洗剂（当前：酮康唑）", desc: "泡沫在头皮轻柔停留 3～5 分钟再冲净，控炎去屑" },
    { step: 2, key: "ha", name: "玻尿酸温和洗发水", desc: "日常温和清洁保湿，不抓挠头皮" },
    { step: 3, key: "rest", name: "休息不洗头", desc: "给头皮屏障自然喘息恢复一天" },
    { step: 4, key: "med", name: "药用洗剂（当前：酮康唑）", desc: "泡沫在头皮轻柔停留 3～5 分钟再冲净，控炎去屑" },
    { step: 5, key: "ha", name: "玻尿酸温和洗发水", desc: "日常温和清洁保湿，护发素只涂发尾不碰头皮" },
    { step: 6, key: "rest", name: "休息不洗头", desc: "给头皮屏障自然喘息恢复一天" },
    { step: 7, key: "ha", name: "玻尿酸温和洗发水", desc: "日常温和清洁保湿，洗完吹干发根不湿发睡觉" }
  ],

  // 零基础变漂亮化妆闯关课（第0关修眉母版 → 唐毅干皮底妆 → 程十安/姜乘澜细节与全妆 → 毛戈平光影）
  makeupStages: [
    {
      id: "mk_stage_0",
      badge: "第 0 关 · 精气神开关",
      title: "出去定一次标准眉型 + 学会自己清杂毛与顺框画眉",
      desc: "纯新手别第一次自己拿刀盲刮！先去专柜/美妆店花小钱定好自然眉底型，拍素眉照存进上方「我的眉型母版」，以后每6天照着母版只刮框外小黑茬，顺框填色3分钟提气神。",
      lessons: [
        {
          id: "mk_0_1",
          title: "0-1 专业修眉认识眉头·眉峰·眉尾安全边界",
          teacher: "毛戈平学校官方",
          focus: "看懂标准眉型三点定位；极干皮刮杂毛前必涂一点乳液润滑防起皮",
          url: "https://www.bilibili.com/video/BV1BB4y1g7BG/"
        },
        {
          id: "mk_0_2",
          title: "0-2 零基础顺框画眉（眉头轻、眉腰稳、眉尾收）",
          teacher: "程十安基础实操",
          focus: "顺着修好的底框填缝隙，不画成死黑毛毛虫",
          url: "https://www.bilibili.com/video/BV1n7411t7YF/"
        },
        {
          id: "mk_0_3",
          title: "0-3 按自己的脸型微调眉形走势",
          teacher: "程十安基础实操",
          focus: "看眉尾长短怎样显得脸更窄更精神",
          url: "https://www.bilibili.com/video/BV1BE411p7zA/"
        }
      ]
    },
    {
      id: "mk_stage_1",
      badge: "第 1 关 · 极干皮服帖底妆（重中之重）",
      title: "告别不会打底妆：唐毅大师干皮薄透底妆 + 程十安保姆工具课",
      desc: "干皮底妆70%靠妆前和轻拍手法！先把这一关5小步练到近看不卡粉、脖子无色差，你的化妆就已经成功了一大半。",
      lessons: [
        {
          id: "mk_1_1",
          title: "1-1 认清底妆工具：美妆蛋怎么浸湿挤干、粉底刷怎么用",
          teacher: "唐毅 + 程十安",
          focus: "工具用对一半功劳，不买一堆闲置刷子",
          url: "https://www.bilibili.com/video/BV1JT4y1u7JM/"
        },
        {
          id: "mk_1_2",
          title: "1-2 唐毅干皮妆前秘密：做好妆前护肤提升底妆服帖度（防搓泥卡粉）",
          teacher: "唐毅 TangYi",
          focus: "不糊十层护肤品，掌心温热揉进纹理再用纸巾轻抿浮油",
          url: "https://www.bilibili.com/video/BV1zw41177xg/?p=1"
        },
        {
          id: "mk_1_3",
          title: "1-3 黄豆量粉底「垂直内力轻拍」与逆毛孔服帖手法",
          teacher: "唐毅 + 程十安",
          focus: "从面中向外薄拍过渡，发际线下颌线只用余粉，拒绝假面",
          url: "https://www.bilibili.com/video/BV1Q44y1A7Da/"
        },
        {
          id: "mk_1_4",
          title: "1-4 干皮减法点涂遮瑕：遮黑眼圈痘印不卡眼下干纹",
          teacher: "姜乘澜本人实操",
          focus: "眼下极薄不厚叠粉底，小刷子精准点在最暗一条线上",
          url: "https://www.bilibili.com/video/BV1exJA6DE1G/"
        },
        {
          id: "mk_1_5",
          title: "1-5 干皮遮瑕与分层轻定妆：T区鼻翼轻扫 + 两颊留奶油光泽",
          teacher: "唐毅 大师课第3讲",
          focus: "不全脸猛扑散粉变干裂面具，锁妆同时保住润泽感",
          url: "https://www.bilibili.com/video/BV1zw41177xg/?p=3"
        }
      ]
    },
    {
      id: "mk_stage_2",
      badge: "第 2 关 · 干净五官与好气色",
      title: "不显脏的消肿眼妆 + 腮红唇妆气色平衡",
      desc: "底妆干净、眉毛精神之后，五官只做干净利落的减法修饰。",
      lessons: [
        {
          id: "mk_2_1",
          title: "2-1 零基础消肿大地眼影（打底色+结构色干净晕染）",
          teacher: "姜乘澜本人实操",
          focus: "范围不乱飞，眼睛自然深邃有神",
          url: "https://www.bilibili.com/video/BV1L7MS6WEcj/"
        },
        {
          id: "mk_2_2",
          title: "2-2 不戳眼的新手眼线与防晕持妆",
          teacher: "姜乘澜本人实操",
          focus: "先用眼影画草稿再贴睫毛根部拉一点眼尾",
          url: "https://www.bilibili.com/video/BV1U53t6dEeu/"
        },
        {
          id: "mk_2_3",
          title: "2-3 腮红位置打法：一秒提气色又显脸小",
          teacher: "程十安基础实操",
          focus: "找准苹果肌与颧骨过渡区，不画成猴屁股",
          url: "https://www.bilibili.com/video/BV1sG411N76Y/"
        },
        {
          id: "mk_2_4",
          title: "2-4 唇形修饰与整脸色彩主次（眼唇不抢戏）",
          teacher: "程十安 + 川音公开课",
          focus: "模糊生硬唇线，一眼看去干净显贵",
          url: "https://www.bilibili.com/video/BV1mp4y167X2/"
        }
      ]
    },
    {
      id: "mk_stage_3",
      badge: "第 3 关 · 15分钟完整出门妆",
      title: "串起来！独立画出一套清透伪素颜 / 得体日常全妆",
      desc: "把前两关串成一套15分钟随时能漂亮出门的固定拿手妆。",
      lessons: [
        {
          id: "mk_3_1",
          title: "3-1 超详细全流程日常全妆跟练（新老手皆宜）",
          teacher: "姜乘澜本人实操",
          focus: "14分钟完整顺完护肤→底妆→眉眼→腮红口红",
          url: "https://www.bilibili.com/video/BV1hk5k6yE1z/"
        },
        {
          id: "mk_3_2",
          title: "3-2 清透伪素颜减法妆（像天生皮肤好）",
          teacher: "姜乘澜本人实操",
          focus: "自然光下零粉感、零假白断层",
          url: "https://www.bilibili.com/video/BV1kK7a6gEq9/"
        },
        {
          id: "mk_3_3",
          title: "3-3 现实得体又上镜的通勤拍照妆",
          teacher: "姜乘澜本人实操",
          focus: "兼顾肉眼耐看与手机镜头吃妆度",
          url: "https://www.bilibili.com/video/BV152EE6bEmh/"
        }
      ]
    },
    {
      id: "mk_stage_4",
      badge: "第 4 关 · 大师骨相光影进阶",
      title: "唐毅倒三角提亮 + 毛戈平骨相明暗立体感",
      desc: "日常妆稳了之后，用高光提亮代替厚粉，把面部平整度和立体感拉满。",
      lessons: [
        {
          id: "mk_4_1",
          title: "4-1 唐毅老大难瑕疵全解：精准遮瑕与面部凹陷暗沉提亮",
          teacher: "唐毅 TangYi",
          focus: "精准提亮泪沟、法令纹与面中凹陷，定妆不带跑遮瑕",
          url: "https://www.bilibili.com/video/BV1S26rBYEXG/"
        },
        {
          id: "mk_4_2",
          title: "4-2 颧骨/面部轮廓自然修容（不显脏不显凶）",
          teacher: "姜乘澜 + 毛戈平结构",
          focus: "明暗柔和转折，贴合自己骨相微调",
          url: "https://www.bilibili.com/video/BV1tSKo6oEn7/"
        },
        {
          id: "mk_4_3",
          title: "4-3 自然鼻影结构（告别两条生硬黑直线）",
          teacher: "姜乘澜本人实操",
          focus: "只强调眉心三角与鼻头立体感",
          url: "https://www.bilibili.com/video/BV1BhVm6eEuZ/"
        }
      ]
    }
  ],

  // 吃饭冷启动舱：5秒点块算大卡快捷食材库（养发紧致高蛋白干净饮食）
  quickFoods: [
    { id: "fd_egg", name: "水煮蛋/煎蛋 1个", kcal: 75, protein: 6 },
    { id: "fd_steak", name: "原切牛排 1块(150g)", kcal: 230, protein: 30 },
    { id: "fd_chicken", name: "鸡胸肉/去皮鸡腿 1掌心", kcal: 165, protein: 28 },
    { id: "fd_shrimp", name: "大虾仁 1碗(150g)", kcal: 140, protein: 26 },
    { id: "fd_fish", name: "清蒸鱼/三文鱼 1块", kcal: 210, protein: 25 },
    { id: "fd_milk", name: "纯牛奶/无糖豆浆 1杯", kcal: 130, protein: 8 },
    { id: "fd_yogurt", name: "无糖希腊酸奶 1盒", kcal: 100, protein: 10 },
    { id: "fd_sesame", name: "无糖熟黑芝麻粉 1小勺(10g)", kcal: 56, protein: 2 },
    { id: "fd_rice", name: "米饭/杂粮饭 小半碗", kcal: 130, protein: 3 },
    { id: "fd_corn", name: "甜玉米/红薯 1根", kcal: 150, protein: 4 },
    { id: "fd_oat", name: "纯燕麦片 40g", kcal: 150, protein: 5 },
    { id: "fd_veggie", name: "少油绿叶菜/菌菇 1大盘", kcal: 70, protein: 3 },
    { id: "fd_fruit", name: "苹果/蓝莓/番茄 1份", kcal: 65, protein: 1 },
    { id: "fd_glowjuice", name: "自制抗炎美肌汁 1杯", kcal: 145, protein: 3 }
  ],

  // 美肌汁标准7样原料（可一键导入待买采购单）
  glowJuiceIngredients: [
    "番茄（番茄红素抗氧）",
    "苹果（温和清甜果胶）",
    "胡萝卜（β-胡萝卜素养肤）",
    "熟鸡蛋黄（天然油脂助脂溶性营养吸收）",
    "姜黄粉（核心抗炎提亮）",
    "黑胡椒粉（含胡椒碱，帮姜黄素吸收翻倍）",
    "温水（破壁机打匀随早饭温热喝）"
  ]
};
