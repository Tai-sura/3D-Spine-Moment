/**
 * Full Bilingual (Traditional Chinese zh-HK / English) Dictionary for
 * 3D Spine Moment & Lever Interactive Lab (HKDSE / IGCSE Q32).
 */

export const I18N = {
  zh: {
    pageTitle: '3D 脊柱力矩與槓桿互動實驗室 — HKDSE / IGCSE',
    appTitle: '3D 脊柱力矩與槓桿物理實驗室',
    appSubtitle: 'HKDSE / IGCSE Q32 彎腰搬箱全 6 分考點互動教具 · Three.js 3D 解剖模型',
    view3d: '3D 側斜全景',
    viewSide: '📐 正側考卷 (Fig x)',
    viewPivot: '支點 P 特寫',
    resetView: '重設視角',
    resetSim: '重設模擬',

    tabControls: '模擬控制',
    tabDiagram: '考卷圖解＋算式',
    tabQuiz: '必考小測 (5題)',

    formulaTitle: '即時動態 Marking Scheme（全 6 分評分步驟）',
    formulaB1: '(b)(i) 對支點 P 取力矩（2 分）：',
    formulaB2: '(b)(ii) 沿脊柱分量 R∥（2 分）：',
    formulaA: '(a) 支點反作用力 R 方向（1 分）：',
    formulaB3: '(b)(iii) 傷腰原因（1 分）：',

    secPresets: '4 大必考定格捷徑',
    prQ32: 'Q32 原題 (Fig w)',
    prGuessR: '課堂提問：隱藏 R',
    prUpright: '正常直立 (Fig y)',
    prHeavy: '雙倍重箱 (L=200N)',

    secPosture: '姿勢彎曲度與 X 光透視',
    playPosture: '▶ 動畫對比：彎腰 ↔ 直立',
    pausePosture: '⏸ 暫停動畫',
    postureLabel: '上身角度（0° 彎腰 Fig w → 90° 直立 Fig y）',
    xrayLabel: 'X 光透視層',
    xrayBody: '3D 人體',
    xrayBlend: 'X 光透視',
    xrayRod: '純考卷 Fig x',

    secParams: 'What-If 變題物理參數',
    paramL: '手與紙箱重量 L',
    paramW: '上身重量 W',
    paramTheta: '背肌拉力夾角 θ',

    secOverlays: '考點分解圖層與開關',
    toggleR: '顯示支點力 R（可隱藏提問）',
    toggleMomentArm: '垂直力臂 (0.35 sin θ)',
    toggleComponents: '正交分力 (Fcosθ / Fsinθ)',
    toggleDims: '顯示尺寸標註 (30/35/50 cm)',
    ecoMode: '省電模式（停用陰影）',

    partPickerLabel: '快速檢視零件考綱定義',
    partPickerPlaceholder: '— 選擇或點擊 3D 零件 —',

    legendF: 'F 背肌拉力（紫）',
    legendW: 'W 上身重（紅）',
    legendL: 'L 紙箱重（橙）',
    legendR: 'R 支點反作用力（綠）',
    legendArm: 'd⊥ 垂直力臂（青）',

    clickHint: '💡 點擊左側 3D 模型零件（支點 P、脊柱 PQ、背肌 F、重量 W、紙箱 L、綠箭頭 R）即可查看考綱詳解！',
    onboardHint: '操作提示：拖曳旋轉 3D · 滾輪縮放 · 紫 F / 紅 W / 橙 L / 綠 R',
    inspectorTitle: '3D 零件考綱詳解',
    close: '關閉',
    webglErrTitle: '此裝置無法啟用 3D WebGL 畫面',
    webglErrDesc: '右方「考卷圖解＋算式」與「必考小測」仍可完全正常使用。',

    diagramTitle: '同步 2D 考卷受力圖 (Fig x) 與脊柱壓力對比',
    diagramUpperLabel: 'Fig x 考卷平面受力圖（支點 P）',
    hiddenRHint: 'R = ?（請先估方向）',
    gaugeTitle: '脊柱軸向壓力 R∥ 對比（與直立 Fig y 比較）',
    gaugeNormal: '正常直立',
    gaugeCurrent: '目前壓迫',
    riskSafe: '● 安全範圍',
    riskWarn: '● 中高負荷',
    riskDanger: '⚠️ 嚴重傷腰風險',

    schemeTitle: 'HKDSE Q32 標準 6 分滿分答題結構',
    glossaryTitle: 'HKDSE ↔ IGCSE 雙語物理術語表',
    glossaryRows: [
      ['支點／轉軸', 'Pivot / Fulcrum (P)', '腰椎受力轉軸，取力矩時可消去未知力 R'],
      ['力矩平衡', 'Principle of Moments', '靜止平衡時：順時針總力矩 = 逆時針總力矩'],
      ['垂直距離（力臂）', 'Perpendicular distance', '由支點到力作用線之垂直距離 d⊥ = 0.35 sin θ'],
      ['支點反作用力', 'Reaction force at pivot (R)', '同時平衡 W、L 與 F 的關節支撐力（指向右上方）'],
      ['正交分解', 'Component along spine', '背肌斜拉將脊柱大幅壓向支點：R∥ = F cos θ'],
    ],

    statusDanger: '危險負荷！脊柱受壓達直立的 {ratio}×（{r} N）→ 極易傷及椎間盤！',
    statusWarn: '中高負荷：脊柱受壓為直立的 {ratio}×（{r} N），注意搬運姿勢。',
    statusSafe: '安全直立姿勢（Fig y）：順時針力矩接近 0 → 脊柱只承托 {r} N（{ratio}×）。',
    statusGuessR: '課堂提問模式：支點力 R 已隱藏！提示：F 向左上拉 3290 N，而 F sin 10° < W + L，R 應指向哪個象限？',

    quizProgress: '問題',
    quizScore: '得分',
    quizDemoBtn: '🔬 3D 現場演示',
    quizPrev: '← 上一題',
    quizNext: '下一題 →',
    quizFinish: '查看結果 ✓',
    quizRestart: '重新測驗',
    quizRetryWrong: '只重做錯題',
    quizAutoDemo: '切換題目時自動同步 3D 場景',
    quizSummaryTitle: 'Q32 全 6 分考點小測總結',
    quizAllCorrect: '🎉 滿分通關！你已完全掌握彎腰搬箱力矩題所有必考得分步驟！',
    quizNeedsReview: '建議點擊「只重做錯題」重溫以下重點：',
    quizCorrect: '✅ 答對了！',
    quizWrong: '❌ 再想想！',
    footerAttr: '3D 引擎：Three.js r169 (MIT) · HKDSE / IGCSE Mechanics Interactive Lab',
  },
  en: {
    pageTitle: '3D Spine Moment & Lever Interactive Lab — HKDSE / IGCSE',
    appTitle: '3D Spine Moment & Lever Physics Lab',
    appSubtitle: 'HKDSE / IGCSE Q32 Full 6-Mark Biomechanics Lab · Three.js 3D Model',
    view3d: '3D Perspective',
    viewSide: '📐 Side Exam (Fig x)',
    viewPivot: 'Pivot P Close-up',
    resetView: 'Reset View',
    resetSim: 'Reset Sim',

    tabControls: 'Controls',
    tabDiagram: '2D Fig x & Steps',
    tabQuiz: 'Exam Quiz (5 Qs)',

    formulaTitle: 'Live Marking Scheme (All 6 Marks)',
    formulaB1: '(b)(i) Moments about P (2 marks):',
    formulaB2: '(b)(ii) Component along spine R∥ (2 marks):',
    formulaA: '(a) Direction of R at P (1 mark):',
    formulaB3: '(b)(iii) Injury explanation (1 mark):',

    secPresets: '4 Exam Keyframe Presets',
    prQ32: 'Q32 Original (Fig w)',
    prGuessR: 'Class Prompt: Hide R',
    prUpright: 'Upright Standing (Fig y)',
    prHeavy: 'Double Load (L=200N)',

    secPosture: 'Posture Bend & X-Ray View',
    playPosture: '▶ Animate: Bent ↔ Upright',
    pausePosture: '⏸ Pause Animation',
    postureLabel: 'Torso Angle (0° Bent Fig w → 90° Upright Fig y)',
    xrayLabel: 'X-Ray Layer',
    xrayBody: '3D Body',
    xrayBlend: 'X-Ray View',
    xrayRod: 'Pure Fig x Rod',

    secParams: 'What-If Physics Parameters',
    paramL: 'Hands + Box Load L',
    paramW: 'Upper Body Weight W',
    paramTheta: 'Back Muscle Angle θ',

    secOverlays: 'Visual Overlays & Performance',
    toggleR: 'Show Pivot Reaction R',
    toggleMomentArm: 'Perpendicular Arm (0.35 sin θ)',
    toggleComponents: 'Force Components (Fcosθ / Fsinθ)',
    toggleDims: 'Show Dimensions (30/35/50 cm)',
    ecoMode: 'Low-Power Mode (No Shadows)',

    partPickerLabel: 'Quick Inspect Part',
    partPickerPlaceholder: '— Select or click a 3D part —',

    legendF: 'F Muscle Force (Purple)',
    legendW: 'W Upper Body (Red)',
    legendL: 'L Box Load (Orange)',
    legendR: 'R Pivot Reaction (Emerald)',
    legendArm: 'd⊥ Moment Arm (Cyan)',

    clickHint: '💡 Click any 3D part (Pivot P, Spine PQ, Muscle F, Weight W, Box L, Reaction R) to view its exam role!',
    onboardHint: 'Tip: Drag to orbit · Scroll to zoom · Purple F / Red W / Orange L / Green R',
    inspectorTitle: '3D Part Exam Inspector',
    close: 'Close',
    webglErrTitle: '3D WebGL is unavailable on this browser',
    webglErrDesc: 'The synchronized 2D Fig x diagram, live equations, and Exam Quiz remain fully functional.',

    diagramTitle: 'Synchronized 2D Fig x Diagram & Spine Stress Gauge',
    diagramUpperLabel: 'Fig x Free-Body Schematic (Pivot P)',
    hiddenRHint: 'R = ? (Predict quadrant)',
    gaugeTitle: 'Spine Compression R∥ vs Fig y',
    gaugeNormal: 'Normal Upright',
    gaugeCurrent: 'Current Load',
    riskSafe: '● Safe Load',
    riskWarn: '● Moderate Strain',
    riskDanger: '⚠️ Spine Injury Risk',

    schemeTitle: 'HKDSE Q32 Complete 6-Mark Solution Breakdown',
    glossaryTitle: 'HKDSE ↔ IGCSE Mechanics Glossary',
    glossaryRows: [
      ['支點／轉軸', 'Pivot / Fulcrum (P)', 'Lumbar pivot where unknown R passes through (zero moment)'],
      ['力矩平衡', 'Principle of Moments', 'At equilibrium: sum of CW moments = sum of ACW moments'],
      ['垂直力臂', 'Perpendicular distance', 'Shortest distance from P to line of action: 0.35 sin θ'],
      ['支點反作用力', 'Pivot reaction (R)', 'Balances W, L, and F; points up to the right (top right)'],
      ['沿脊柱分量', 'Component along spine', 'Horizontal/axial compression balancing F cos θ (= 3240 N)'],
    ],

    statusDanger: 'Danger! Spine compression is {ratio}× upright weight ({r} N) — high risk of spinal injury!',
    statusWarn: 'Moderate strain: Spine compression is {ratio}× upright weight ({r} N). Keep loads close!',
    statusSafe: 'Safe Upright Posture (Fig y): Clockwise moment ≈ 0 → spine supports only {r} N ({ratio}×).',
    statusGuessR: 'Prompt Mode: Reaction R is hidden! Clue: F pulls left-up at 3290 N while F sin 10° < W + L. Which way must R point?',

    quizProgress: 'Question',
    quizScore: 'Score',
    quizDemoBtn: '🔬 Demo in 3D',
    quizPrev: '← Prev',
    quizNext: 'Next →',
    quizFinish: 'Finish Quiz ✓',
    quizRestart: 'Restart Quiz',
    quizRetryWrong: 'Retry Missed',
    quizAutoDemo: 'Auto-sync 3D scene when switching questions',
    quizSummaryTitle: 'Q32 6-Mark Exam Quiz Summary',
    quizAllCorrect: '🎉 Perfect score! You mastered all Q32 biomechanics moment steps.',
    quizNeedsReview: 'Review or retry any missed questions below:',
    quizCorrect: '✅ Correct!',
    quizWrong: '❌ Not quite!',
    footerAttr: '3D Engine: Three.js r169 (MIT) · HKDSE / IGCSE Mechanics Interactive Lab',
  },
};

export const PART_INFO = {
  pivotP: {
    zh: {
      name: '支點 P / 腰椎關節 (Pivot P)',
      desc: '直桿 PQ 的轉動支點。對 P 取力矩時，通過 P 的反作用力 R 垂直距離為 0，所以公式中只需處理 W、L 與 F！但在評估傷腰風險時，沿脊柱壓向 P 的分力高達 3240 N（正常 6.5 倍）。',
    },
    en: {
      name: 'Pivot P / Lumbar Joint',
      desc: 'Fulcrum of spine rod PQ. Taking moments about P eliminates unknown R (zero moment arm), leaving W, L, and F. Axial compression here reaches 3240 N (~6.5× normal upright weight).',
    },
  },
  spineRod: {
    zh: {
      name: '脊柱直桿 PQ (Spine Rod PQ, 50 cm)',
      desc: '考卷 Fig x 用全長 0.50 m 的均勻或指定受力直桿代表上身脊柱。W 作用於 30 cm、背肌 F 作用於 35 cm、手與箱 L 作用於端點 Q (50 cm)。',
    },
    en: {
      name: 'Spine Lever Rod PQ (50 cm)',
      desc: 'Schematic 0.50 m straight rod representing the spine in Fig x. W acts at 30 cm, muscle F pulls at 35 cm, and load L acts at shoulder end Q (50 cm).',
    },
  },
  muscleF: {
    zh: {
      name: '背部肌肉拉力 F (Back Muscle Force)',
      desc: '紫色拉力以僅 10° 細角斜拉脊柱，因此對 P 的垂直力臂極短（0.35 sin 10° ≈ 6.1 cm），必須用極大的拉力 F = 3290 N 才可平衡僅 200 N m 的順時針力矩！',
    },
    en: {
      name: 'Back Muscle Resultant Force F',
      desc: 'Purple tensile force acting at only 10° to the spine. Its tiny perpendicular moment arm (0.35 sin 10° ≈ 6.1 cm) demands a massive F = 3290 N to balance 200 N m.',
    },
  },
  weightW: {
    zh: {
      name: '上身重量 W (Weight of Upper Body, 500 N)',
      desc: '紅色向下重力作用於距支點 P 30 cm 處。彎腰時 (Fig w) 貢獻 500 × 0.30 = 150 N m 順時針力矩；挺直站立時 (Fig y) 力線通過支點 P，力矩歸零。',
    },
    en: {
      name: 'Upper Body Weight W (500 N)',
      desc: 'Acts vertically downward at 0.30 m from P, creating 500 × 0.30 = 150 N m clockwise moment when bent (Fig w), and 0 N m when upright (Fig y).',
    },
  },
  loadL: {
    zh: {
      name: '雙手及紙箱負荷 L (Load at Q, 100 N)',
      desc: '橙色向下負荷作用於最遠端 Q（距 P 50 cm），雖只有 100 N，因距離遠所以貢獻 100 × 0.50 = 50 N m 順時針力矩，間接放大 822 N 的背肌拉力！',
    },
    en: {
      name: 'Hands & Box Load L (100 N)',
      desc: 'Acts downward at Q (0.50 m from P), adding 100 × 0.50 = 50 N m clockwise moment—requiring over 820 N extra muscle tension due to poor leverage.',
    },
  },
  reactionR: {
    zh: {
      name: '支點反作用力 R (Pivot Reaction at P)',
      desc: '翠綠色平衡力必須同時抗衡 F 向左的水平拉力（Rx = F cos 10° = 3240 N）以及淨向下餘力（Ry = 600 - 3290 sin 10° ≈ +29 N），故整體指向「右上方 (top right)」。',
    },
    en: {
      name: 'Pivot Reaction Force R (at P)',
      desc: 'Emerald reaction balancing leftward pull F cos 10° (Rx = 3240 N right) AND net vertical shortfall 600 − F sin 10° (+29 N up), therefore pointing to the top right.',
    },
  },
};

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    demo: { postureDeg: 0, W: 500, L: 100, muscleAngleDeg: 10, xrayMix: 0.94, showR: false, showComponents: true, showMomentArm: false },
    zh: {
      q: '1. 【(a) 題 · 1 分】在 Fig x 靜止平衡中，背肌力 F 向左上方拉，W 與 L 向下。支點 P 對脊柱的反作用力 R 應指向哪個方向？',
      opts: [
        'A. 水平向右（→）',
        'B. 右上方（↗ to the top right）',
        'C. 左上方（↖ to the top left）',
        'D. 垂直向上（↑）',
      ],
      ans: 1,
      exp: '因為水平方向 R 必須向右平衡 F cos 10°（3240 N）；垂直方向 F sin 10° ≈ 571 N 仍小於 W + L = 600 N，故 R 還需向上補上 ~29 N，因此明確指向「右上方」！',
    },
    en: {
      q: '1. [(a) · 1 mark] In Fig x equilibrium, F pulls up-left while W & L act down. What is the exact direction of pivot reaction R at P?',
      opts: [
        'A. Horizontally to the right (→)',
        'B. Up to the right (↗ to the top right)',
        'C. Up to the left (↖ to the top left)',
        'D. Vertically upwards (↑)',
      ],
      ans: 1,
      exp: 'Horizontally R must balance F cos 10° (3240 N right); vertically F sin 10° ≈ 571 N < W + L (600 N), so R also points slightly up (+29 N) → top right!',
    },
  },
  {
    id: 2,
    demo: { postureDeg: 0, W: 500, L: 100, muscleAngleDeg: 10, xrayMix: 0.94, showR: true, showComponents: false, showMomentArm: true },
    zh: {
      q: '2. 【(b)(i) 題 · 2 分】取 W = 500 N、L = 100 N，對 P 取力矩求背肌拉力 F 的大小，下列哪項算式與答案完全正確？',
      opts: [
        'A. 500(0.30) + 100(0.50) = F(0.35) ⇒ F = 571 N',
        'B. 500(0.30) + 100(0.50) = F(0.35) cos 10° ⇒ F = 580 N',
        'C. 500(0.30) + 100(0.50) = F(0.35) sin 10° ⇒ F = 3290 N',
        'D. 500(0.35) + 100(0.50) = F(0.30) sin 10° ⇒ F = 4320 N',
      ],
      ans: 2,
      exp: '大忌漏乘 sin 10°！背肌 F 對支點 P 的垂直距離為 d⊥ = 0.35 sin 10°，故 200 = F(0.35 sin 10°) ⇒ F = 3290 N。',
    },
    en: {
      q: '2. [(b)(i) · 2 marks] Given W = 500 N and L = 100 N, which equation correctly finds the magnitude of F by taking moments about P?',
      opts: [
        'A. 500(0.30) + 100(0.50) = F(0.35) ⇒ F = 571 N',
        'B. 500(0.30) + 100(0.50) = F(0.35) cos 10° ⇒ F = 580 N',
        'C. 500(0.30) + 100(0.50) = F(0.35) sin 10° ⇒ F = 3290 N',
        'D. 500(0.35) + 100(0.50) = F(0.30) sin 10° ⇒ F = 4320 N',
      ],
      ans: 2,
      exp: 'The perpendicular moment arm of F about P is 0.35 sin 10° (not 0.35 or cos 10°!). Thus 200 = F(0.35 sin 10°) ⇒ F = 3290 N.',
    },
  },
  {
    id: 3,
    demo: { postureDeg: 0, W: 500, L: 100, muscleAngleDeg: 10, xrayMix: 0.94, showR: true, showComponents: true, showMomentArm: false },
    zh: {
      q: '3. 【(b)(ii) 題 · 2 分】承上題，沿脊柱方向作用於 P 點的分力 R∥ 大小是多少？',
      opts: [
        'A. 3290 sin 10° = 571 N',
        'B. 3290 cos 10° = 3240 N',
        'C. 500 + 100 = 600 N',
        'D. 3290 + 600 = 3890 N',
      ],
      ans: 1,
      exp: '沿脊柱水平方向只有 F 的水平分量與 R∥ 平衡：R_along spine = F cos 10° = 3290 cos 10° = 3240 N！',
    },
    en: {
      q: '3. [(b)(ii) · 2 marks] What is the component of reaction force R along the horizontal spine PQ?',
      opts: [
        'A. 3290 sin 10° = 571 N',
        'B. 3290 cos 10° = 3240 N',
        'C. 500 + 100 = 600 N',
        'D. 3290 + 600 = 3890 N',
      ],
      ans: 1,
      exp: 'Along the spine, R balances the axial component of muscle force F: R_along spine = 3290 cos 10° = 3240 N.',
    },
  },
  {
    id: 4,
    demo: { postureDeg: 0, W: 500, L: 100, muscleAngleDeg: 10, xrayMix: 0.35, showR: true, showComponents: false, showMomentArm: false },
    zh: {
      q: '4. 【(b)(iii) 題 · 1 分】正常直立 (Fig y) 時沿脊柱支點力為 500 N。為何如 Fig w 般彎腰搬 100 N 重箱會導致脊柱受傷？',
      opts: [
        'A. 因為紙箱會令上身重量 W 變成兩倍',
        'B. 因為此時沿脊柱力高達 3240 N，約為正常 500 N 的 6.5 倍，負荷過大易傷及脊柱',
        'C. 因為彎腰時地心吸力會增加至 65 m s⁻²',
        'D. 因為支點 P 的力矩突然變成零',
      ],
      ans: 1,
      exp: '滿分關鍵數據比較：正常直立為 500 N，彎腰搬箱時沿脊柱壓迫力高達 3240 N，約為正常的 6.5 倍（6.5 times），遠超日常負荷導致受傷。',
    },
    en: {
      q: '4. [(b)(iii) · 1 mark] Normally when upright (Fig y), the axial force at P is 500 N. Why does lifting as in Fig w risk spine injury?',
      opts: [
        'A. The box doubles the upper body weight W',
        'B. Axial force at P reaches 3240 N, about 6.5 times the 500 N normal force',
        'C. Gravity increases to 65 m s⁻² when bending',
        'D. Moment about P drops to zero',
      ],
      ans: 1,
      exp: 'Full-mark comparison: Normally 500 N; with the bent posture and load it surges to 3240 N (~6.5 times normal), risking spine injury.',
    },
  },
  {
    id: 5,
    demo: { postureDeg: 90, W: 500, L: 0, muscleAngleDeg: 10, xrayMix: 0.25, showR: true, showComponents: false, showMomentArm: false },
    zh: {
      q: '5. 【變題應用】若想避免搬重物時傷腰，以下哪種力學原理最有效減低背肌拉力 F 與脊柱壓力 R∥？',
      opts: [
        'A. 把腰彎得更低令背肌角度 θ 更細',
        'B. 改為曲膝並盡量保持脊柱直立（減少 W 與 L 對腰椎的順時針力矩）',
        'C. 手伸直把紙箱拿離身體更遠',
        'D. 閉氣加速用力猛拉',
      ],
      ans: 1,
      exp: '保持脊柱接近垂直直立（就像 Fig y）會大幅縮短 W 與 L 對支點 P 的水平距離，令順時針力矩驟減，背肌拉力 F 亦隨之大跌！',
    },
    en: {
      q: '5. [Ergonomics Extension] To minimize F and spinal compression R∥ when lifting, which strategy works best mechanically?',
      opts: [
        'A. Bend lower to reduce muscle angle θ',
        'B. Bend knees and keep the spine nearly upright to minimize horizontal moment arms of W and L',
        'C. Hold the box farther away from the body',
        'D. Pull suddenly with maximum jerk',
      ],
      ans: 1,
      exp: 'Keeping the spine upright dramatically shrinks the perpendicular distances of W and L from pivot P, slashing clockwise moment and back-muscle tension!',
    },
  },
];
