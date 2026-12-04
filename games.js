/**
 * 體感互動遊戲註冊表（GAMES_REGISTRY）
 * 支援「一碼通關」主殼掛載：所有遊戲以全螢幕 iframe 動態載入，
 * 切換遊戲時手機不斷線、不重掃，自動依 controllerMode 變形為對應手把。
 */
window.GAMES_REGISTRY = [
  {
    id: 'aero-sol-3d',
    title: 'AERO SOL 3D',
    subtitle: '晴空 3D 體感飛行！閃避九宮格雷暴光柵，擊破風暴母艦飛碟！',
    subjectTag: '3D 飛行 · 體感射擊',
    emoji: '✈️',
    gradient: 'from-sky-400 via-blue-500 to-indigo-600',
    themeColor: '#0284C7',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: '單手導航＋板機連射',
    playersLabel: '1 人主控',
    hintText: '傾斜或滑動操控滑翔機，按板機發射光脈衝、甩動翻滾加速！',
    url: './aero-sol-3d/index.html'
  },
  {
    id: 'phantom-darkroom',
    title: '靈異顯影室',
    subtitle: '維多利亞暗房抓鬼攝影！依 EMF 震動盲拍幽靈，甩動手機顯影拍立得。',
    subjectTag: '暗房攝影 · 1P/2P',
    emoji: '📸',
    gradient: 'from-rose-600 via-red-700 to-amber-700',
    themeColor: '#E11D48',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: '指向快門＋甩動顯影',
    playersLabel: '1-2 人協作',
    hintText: '瞄準幽靈按下板機拍照，拍下後快速搖晃手機完成顯影！',
    url: './phantom-darkroom/index.html'
  },
  {
    id: 'titans-hand-3d',
    title: '巨神之手 3D',
    subtitle: '廣角俯瞰 3D 微縮城市！隔空揮手彈飛障礙物、按住抓取拯救小人！',
    subjectTag: '3D 物理 · 城市救援',
    emoji: '🖐️',
    gradient: 'from-emerald-500 via-teal-600 to-amber-500',
    themeColor: '#10B981',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: '隔空移動＋按住抓取',
    playersLabel: '1 人操控',
    hintText: '移動準心控制巨神之手位置，按住板機握拳抓取小人！',
    url: './titans-hand-3d/index.html'
  },
  {
    id: 'abyss-submarine',
    title: '深淵特遣隊：失控潛艇',
    subtitle: '深海潛艇生存任務！操控潛艇深度、抓取水晶觸手、搖晃降溫與聲納震波。',
    subjectTag: '深海生存 · 多人協作',
    emoji: '🌊',
    gradient: 'from-cyan-500 via-blue-600 to-slate-800',
    themeColor: '#06B6D4',
    controllerMode: 'STEER_WHEEL',
    gripLabel: '傾斜控深＋聲納降溫',
    playersLabel: '1-3 人協作',
    hintText: '滑動或傾斜控制潛艇與機械臂，按 A 發射聲納、搖晃降溫！',
    url: './abyss-submarine/index.html'
  },
  {
    id: 'balloon-pop',
    title: '體感氣球靶場',
    subtitle: '多人同屏隔空瞄準射擊，即時顯示各玩家色點與積分，驗證一碼通關！',
    subjectTag: '多人靶場 · Demo',
    emoji: '🎈',
    gradient: 'from-orange-400 via-coral to-rose-500',
    themeColor: '#F97316',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: '單手指向',
    playersLabel: '1-8 人同樂',
    hintText: '舉起手機瞄準螢幕上的彩色氣球，按下板機射擊！',
    url: './demo-game.html'
  }
];
