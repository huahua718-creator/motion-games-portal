/**
 * 體感互動遊戲註冊表（GAMES_REGISTRY）
 * 每款遊戲宣告支援的 controlOptions，進入遊戲後玩家先在手機端選擇控制方式，
 * 完成設定（如手勢相機就緒）後再雙端同步開始遊戲。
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
    gripLabel: '陀螺儀 / 觸控 / AI 手勢',
    playersLabel: '1 人主控',
    hintText: '操控滑翔機閃避九宮格光柵，發射光脈衝擊破飛碟！',
    controlOptions: [
      { id: 'GYRO', icon: '📱', title: '陀螺儀體感', desc: '傾斜手機飛行・盲按板機連射・甩動翻滾' },
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢', desc: '張掌控制方向・握拳連續射擊・揮手翻滾' },
      { id: 'TOUCH', icon: '👆', title: '觸控搖桿模式', desc: '手指滑動瞄準盤飛行・按鍵射擊與加速' }
    ],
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
    hintText: '瞄準幽靈按下快門拍照，拍下後快速搖晃手機完成顯影！',
    controlOptions: [
      { id: 'GYRO', icon: '📱', title: '陀螺儀取景器', desc: '舉起手機瞄準暗房・按板機拍照・甩動顯影' },
      { id: 'TOUCH', icon: '👆', title: '觸控取景模式', desc: '滑動螢幕移動取景框・點擊拍照與顯影' }
    ],
    url: './phantom-darkroom/index.html'
  },
  {
    id: 'titans-hand-3d',
    title: '巨神之手 3D',
    subtitle: '廣角俯瞰 3D 微縮城市！隔空揮手彈飛障礙物、握拳抓取拯救小人！',
    subjectTag: '3D 物理 · 城市救援',
    emoji: '🖐️',
    gradient: 'from-emerald-500 via-teal-600 to-amber-500',
    themeColor: '#10B981',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: 'AI 手勢 / 陀螺儀 / 觸控',
    playersLabel: '1 人操控',
    hintText: '移動巨神之手彈飛障礙物，握拳或按住板機拯救小人！',
    controlOptions: [
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢（推薦）', desc: '張掌移動巨手・握拳抓取小人・揮手橫掃' },
      { id: 'GYRO', icon: '📱', title: '陀螺儀指揮', desc: '傾斜手機移動巨手・按住板機抓取小人' },
      { id: 'TOUCH', icon: '👆', title: '觸控指揮模式', desc: '滑動觸控盤移動巨手・按住板機抓取' }
    ],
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
    gripLabel: '陀螺儀 / 觸控 / AI 手勢',
    playersLabel: '1-3 人協作',
    hintText: '控制潛艇深度與機械臂抓取，按聲納震波、搖晃降溫！',
    controlOptions: [
      { id: 'GYRO', icon: '📱', title: '陀螺儀舵手', desc: '傾斜手機控制潛艇深度・按鈕抓取與發射聲納' },
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢', desc: '手掌升降控深・握拳抓取水晶・揮手降溫' },
      { id: 'TOUCH', icon: '👆', title: '觸控艦橋模式', desc: '滑動控制深度與機械臂・點擊聲納與降溫' }
    ],
    url: './abyss-submarine/index.html'
  },
  {
    id: 'balloon-pop',
    title: '體感氣球靶場',
    subtitle: '多人同屏隔空瞄準射擊，即時顯示各玩家色點與積分，完成可登榜！',
    subjectTag: '多人靶場 · Demo',
    emoji: '🎈',
    gradient: 'from-orange-400 via-coral to-rose-500',
    themeColor: '#F97316',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: '光束槍 / AI 手勢 / 觸控',
    playersLabel: '1-8 人同樂',
    hintText: '瞄準螢幕上的彩色氣球開火射擊，結束可登入排行榜！',
    controlOptions: [
      { id: 'GYRO', icon: '📱', title: '陀螺儀光束槍', desc: '舉起手機瞄準氣球・扣下板機射擊' },
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢射擊', desc: '張掌移動準心・握拳觸發光束射擊' },
      { id: 'TOUCH', icon: '👆', title: '觸控瞄準盤', desc: '手指滑動準心・按板機連發射擊' }
    ],
    url: './demo-game.html'
  }
];
