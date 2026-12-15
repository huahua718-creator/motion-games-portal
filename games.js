/**
 * 體感互動遊戲註冊表（GAMES_REGISTRY）
 * 包含 5 款遊戲的「一碼通關」控制選項（controlOptions）與嘉年華紙雕立牌（renderDioramaSVG）。
 */
window.GAMES_REGISTRY = [
  {
    id: 'aero-sol-3d',
    title: 'AERO SOL 3D',
    shortTag: '晴空飛行 · 雙人爭霸',
    subtitle: '單人挑戰雷翼帝梟，或用兩支手機同屏搶分 90 秒！',
    subjectTag: '3D 飛行 · 體感射擊',
    emoji: '✈️',
    themeColor: '#0284C7',
    ribbonBg: '#E0F2FE',
    ribbonText: '#0369A1',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: '陀螺儀 / AI 手勢 / 觸控',
    playersLabel: '1–2 人',
    hintText: '躲進綠框避開衝撞，擊破四枚翼核後，趁蓄力連射白核！',
    controlOptions: [
      { id: 'GYRO', icon: '📱', title: '陀螺儀體感', desc: '傾斜手機飛行・按鍵射擊與加速・甩動翻滾' },
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢', desc: '張掌控制方向・握拳射擊・捏合加速・揮手翻滾' },
      { id: 'TOUCH', icon: '👆', title: '觸控搖桿模式', desc: '滑動飛行・按鍵射擊、加速與翻滾' }
    ],
    url: './aero-sol-3d/index.html',
    renderDioramaSVG: () => `
      <svg viewBox="0 0 240 225" class="w-full h-full overflow-visible">
        <polygon class="spotlight-cone" points="72,-40 168,-40 228,212 12,212" fill="rgba(253, 224, 71, 0.25)"/>
        <circle cx="120" cy="24" r="6" fill="#0284C7" stroke="#FFFFFF" stroke-width="2.5"/>
        <!-- 晴空拱門底板 -->
        <path d="M22,198 C22,94 60,34 120,34 C180,34 218,94 218,198 Z" fill="#0284C7" stroke="#FFFFFF" stroke-width="6"/>
        <path d="M32,192 C32,102 66,46 120,46 C174,46 208,102 208,192 Z" fill="#BAE6FD"/>
        <!-- 九宮格光柵背景線 -->
        <path d="M84,188 L84,66 M156,188 L156,66 M44,114 L196,114 M38,154 L202,154" stroke="#F59E0B" stroke-width="2.2" stroke-dasharray="5 4" opacity="0.65"/>
        <!-- 雷翼帝梟 -->
        <g class="animate-bob">
          <g transform="translate(149 77)">
            <g transform="scale(1 1)">
              <path d="M8 0 53 -22 42 -3 48 -5 34 12 39 11 23 23 9 12Z" fill="#282451" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>
              <path d="M13 0 50 -19 40 -8Z" fill="#ffc24c"/>
              <path d="M24 3 43 -3 33 5ZM23 9 34 12 24 17Z" fill="#ff4169"/>
              <g fill="#38e5ff" stroke="#ffce59" stroke-width="2"><circle cx="20" cy="-1" r="4"/><circle cx="20" cy="11" r="4"/></g>
            </g>
            <g transform="scale(-1 1)">
              <path d="M8 0 53 -22 42 -3 48 -5 34 12 39 11 23 23 9 12Z" fill="#282451" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>
              <path d="M13 0 50 -19 40 -8Z" fill="#ffc24c"/>
              <path d="M24 3 43 -3 33 5ZM23 9 34 12 24 17Z" fill="#ff4169"/>
              <g fill="#38e5ff" stroke="#ffce59" stroke-width="2"><circle cx="20" cy="-1" r="4"/><circle cx="20" cy="11" r="4"/></g>
            </g>
            <path d="M-19 -21 -6 -14 0 -17 6 -14 19 -21 13 10 0 22 -13 10Z" fill="#191837" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M-19 -21 -6 -14 0 -17 6 -14 19 -21 12 -9 0 -6 -12 -9Z M0 -7 4 -3 0 3 -4 -3Z" fill="#ffbf45"/>
            <path d="M-13 -8 -4 -6 -6 -2 -10 -3Z M13 -8 4 -6 6 -2 10 -3Z" fill="#ff355a"/>
            <path d="M-7 5H7M-7 10H7M-7 15H7" stroke="#ff4169" stroke-width="3" stroke-dasharray="4 1"/>
            <path d="M-7 5H-3M3 15H7" stroke="#35ffd1" stroke-width="3"/>
          </g>
        </g>
        <!-- 晴空金環 -->
        <circle cx="72" cy="96" r="18" fill="none" stroke="#F59E0B" stroke-width="6"/>
        <circle cx="72" cy="96" r="13" fill="none" stroke="#10B981" stroke-width="2.5"/>
        <!-- 立體木棍支架 -->
        <rect x="116" y="132" width="8" height="64" rx="4" fill="#D4A373" stroke="#FFFFFF" stroke-width="2.5"/>
        <!-- 白色珊瑚橘滑翔機 -->
        <g class="animate-bob">
          <g transform="translate(106, 134) rotate(-12)">
            <path d="M-46,-10 L28,-22 L38,-10 L-40,2 Z" fill="#EA580C" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M-52,4 C-52,-10 -18,-15 26,-12 C48,-10 58,-2 58,6 C58,13 44,19 16,19 L-42,14 Z" fill="#FFFFFF" stroke="#0284C7" stroke-width="4" stroke-linejoin="round"/>
            <path d="M-24,6 L38,6" stroke="#EA580C" stroke-width="4.5" stroke-linecap="round"/>
            <ellipse cx="10" cy="-4" rx="12" ry="6" fill="#0EA5E9" stroke="#FFFFFF" stroke-width="2.5"/>
            <path d="M-50,4 L-62,-14 L-42,-12 L-36,2 Z" fill="#0284C7" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round"/>
            <g transform="translate(60, 6)">
              <ellipse cx="0" cy="0" rx="4" ry="20" fill="#FFFDF7" stroke="#F59E0B" stroke-width="2.5" class="animate-prop"/>
              <circle cx="0" cy="0" r="5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="2"/>
            </g>
          </g>
        </g>
        <!-- 前景白雲 -->
        <path d="M22,194 C13,194 12,178 24,173 C28,158 50,156 58,167 C68,160 85,170 80,185 C83,191 77,194 70,194 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
        <path d="M162,195 C154,195 152,180 164,175 C170,162 191,162 198,173 C211,170 222,184 214,195 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
        <!-- 3D 機械鉸鏈底座 -->
        <rect x="44" y="191" width="152" height="16" rx="6" fill="#5E361E" stroke="#FFFDF7" stroke-width="3"/>
        <circle cx="62" cy="199" r="3" fill="#FDE047"/>
        <circle cx="178" cy="199" r="3" fill="#FDE047"/>
      </svg>
    `
  },
  {
    id: 'phantom-darkroom',
    title: '靈異顯影室',
    shortTag: '五夜探索 · 限時抓拍',
    subtitle: '《第十三張底片》五夜探索，或挑戰限時抓鬼。跟著訊號拍照，甩動顯影。',
    subjectTag: '暗房攝影 · 1P/2P',
    emoji: '📸',
    themeColor: '#7C3AED',
    ribbonBg: '#EDE9FE',
    ribbonText: '#5B21B6',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: '指向快門＋甩動顯影',
    playersLabel: '1-2 人協作',
    hintText: '甩動切換模式，快門確認。雙人時 1P 紫光定身、2P 拍照顯影。',
    controlOptions: [
      { id: 'GYRO', icon: '📱', title: '陀螺儀取景器', desc: '舉起手機瞄準暗房・按板機拍照・甩動顯影' },
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢', desc: '張掌取景・握拳拍照・揮手顯影' },
      { id: 'TOUCH', icon: '👆', title: '觸控取景模式', desc: '滑動螢幕移動取景框・點擊拍照與顯影' }
    ],
    url: './phantom-darkroom/index.html',
    renderDioramaSVG: () => `
      <svg viewBox="0 0 240 225" class="w-full h-full overflow-visible">
        <polygon class="spotlight-cone" points="72,-40 168,-40 228,212 12,212" fill="rgba(196, 181, 253, 0.3)"/>
        <circle cx="120" cy="24" r="6" fill="#A855F7" stroke="#FFFFFF" stroke-width="2.5"/>
        <path d="M22,198 C22,94 60,34 120,34 C180,34 218,94 218,198 Z" fill="#311B5C" stroke="#FFFFFF" stroke-width="6"/>
        <path d="M168,62 A20,20 0 1,0 192,88 A15,15 0 1,1 168,62 Z" fill="#FDE047" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="62" cy="76" r="3.5" fill="#FEF08A"/>
        <circle cx="144" cy="58" r="2.8" fill="#FEF08A"/>
        <!-- 維多利亞剪紙洋房 -->
        <g>
          <polygon points="58,194 68,104 148,100 160,194" fill="#5B3E96" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/>
          <polygon points="50,108 108,52 166,104" fill="#231245" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/>
          <rect x="134" y="64" width="16" height="28" rx="3" fill="#4C2F85" stroke="#FFFFFF" stroke-width="3"/>
          <polygon points="82,122 104,120 102,144 84,145" fill="#FDE047" stroke="#231245" stroke-width="3"/>
          <polygon points="116,122 138,125 136,147 117,144" fill="#FDE047" stroke="#231245" stroke-width="3"/>
          <path d="M96,194 L96,162 C96,152 122,152 122,162 L122,194 Z" fill="#231245" stroke="#C4B5FD" stroke-width="3"/>
        </g>
        <!-- 吊線晃動小幽靈 -->
        <g transform="translate(178, 70)" class="animate-ghost-swing">
          <line x1="0" y1="0" x2="0" y2="28" stroke="#E9D5FF" stroke-width="2" stroke-dasharray="3 3"/>
          <path d="M-19,52 C-19,30 19,30 19,52 L19,75 L10,69 L0,77 L-10,69 L-19,75 Z" fill="#FFFFFF" stroke="#C4B5FD" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="-6" cy="49" r="3.2" fill="#231245"/>
          <circle cx="6" cy="49" r="3.2" fill="#231245"/>
          <ellipse cx="0" cy="58" rx="4.5" ry="3.2" fill="#F472B6"/>
        </g>
        <!-- 復古拍立得與閃光 -->
        <g transform="translate(26, 128) rotate(-8)">
          <rect x="14" y="48" width="38" height="32" rx="4" fill="#FFFFFF" stroke="#2E2119" stroke-width="2.5"/>
          <rect x="19" y="52" width="28" height="18" fill="#4C2F85"/>
          <circle cx="33" cy="61" r="5" fill="#FFFFFF"/>
          <rect x="0" y="10" width="68" height="48" rx="12" fill="#FFFDF7" stroke="#2E2119" stroke-width="3.5"/>
          <rect x="0" y="28" width="68" height="10" fill="#E11D48"/>
          <circle cx="34" cy="34" r="14" fill="#1E293B" stroke="#FFFFFF" stroke-width="3"/>
          <circle cx="34" cy="34" r="7" fill="#38BDF8"/>
          <circle cx="31" cy="31" r="2.5" fill="#FFFFFF"/>
          <rect x="47" y="15" width="12" height="8" rx="2" fill="#FDE047" stroke="#2E2119" stroke-width="2"/>
          <polygon class="animate-camera-flash" points="56,-4 59,7 70,10 59,13 56,24 53,13 42,10 53,7" fill="#FDE047" stroke="#FFFFFF" stroke-width="1.5"/>
        </g>
        <rect x="44" y="191" width="152" height="16" rx="6" fill="#5E361E" stroke="#FFFDF7" stroke-width="3"/>
        <circle cx="62" cy="199" r="3" fill="#FDE047"/>
        <circle cx="178" cy="199" r="3" fill="#FDE047"/>
      </svg>
    `
  },
  {
    id: 'titans-hand-3d',
    title: '巨神之手 3D',
    shortTag: '微縮城市 · 巨手救援',
    subtitle: '廣角俯瞰 3D 微縮城市！隔空揮手彈飛障礙物、握拳抓取拯救小人！',
    subjectTag: '3D 物理 · 城市救援',
    emoji: '🖐️',
    themeColor: '#13A36B',
    ribbonBg: '#D1FAE5',
    ribbonText: '#065F46',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: 'AI 手勢 / 陀螺儀 / 觸控',
    playersLabel: '1 人操控',
    hintText: '移動巨神之手彈飛障礙物，握拳或按住板機拯救小人！',
    controlOptions: [
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢（推薦）', desc: '張掌移動・握拳抓取・捏合衝擊・揮手橫掃・合掌震波' },
      { id: 'GYRO', icon: '📱', title: '陀螺儀指揮', desc: '轉動手機移動・按住抓取・甩動橫掃・按鍵衝擊與震波' },
      { id: 'TOUCH', icon: '👆', title: '觸控指揮模式', desc: '滑動移動・按住抓取・按鍵橫掃、衝擊與震波' }
    ],
    url: './titans-hand-3d/index.html',
    renderDioramaSVG: () => `
      <svg viewBox="0 0 240 225" class="w-full h-full overflow-visible">
        <polygon class="spotlight-cone" points="72,-40 168,-40 228,212 12,212" fill="rgba(52, 211, 153, 0.25)"/>
        <circle cx="120" cy="24" r="6" fill="#13A36B" stroke="#FFFFFF" stroke-width="2.5"/>
        <!-- 陽光微縮城市拱門 -->
        <path d="M22,198 C22,94 60,34 120,34 C180,34 218,94 218,198 Z" fill="#0F766E" stroke="#FFFFFF" stroke-width="6"/>
        <path d="M32,192 C32,102 66,46 120,46 C174,46 208,102 208,192 Z" fill="#A7F3D0"/>
        <!-- 微縮積木大樓剪影 -->
        <rect x="44" y="134" width="28" height="58" rx="4" fill="#F59E0B" stroke="#FFFFFF" stroke-width="3.5"/>
        <rect x="51" y="144" width="6" height="6" fill="#FFFBEB"/><rect x="61" y="144" width="6" height="6" fill="#FFFBEB"/>
        <rect x="51" y="156" width="6" height="6" fill="#FFFBEB"/><rect x="61" y="156" width="6" height="6" fill="#FFFBEB"/>
        <rect x="78" y="118" width="34" height="74" rx="4" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3.5"/>
        <rect x="86" y="128" width="7" height="7" fill="#FFFFFF"/><rect x="98" y="128" width="7" height="7" fill="#FFFFFF"/>
        <rect x="86" y="142" width="7" height="7" fill="#FFFFFF"/><rect x="98" y="142" width="7" height="7" fill="#FFFFFF"/>
        <rect x="166" y="138" width="30" height="54" rx="4" fill="#FB7185" stroke="#FFFFFF" stroke-width="3.5"/>
        <rect x="173" y="148" width="6" height="6" fill="#FFFFFF"/><rect x="183" y="148" width="6" height="6" fill="#FFFFFF"/>
        <!-- 墜落隕石障礙物 -->
        <g transform="translate(66, 84)" class="animate-bob">
          <circle cx="0" cy="0" r="16" fill="#EF4444" stroke="#FFFFFF" stroke-width="3.5"/>
          <circle cx="-5" cy="-4" r="4" fill="#FCA5A5"/>
          <path d="M-16,-14 L-26,-24 M-4,-18 L-10,-28" stroke="#FDE047" stroke-width="3" stroke-linecap="round"/>
        </g>
        <!-- 巨神之手紙雕（帶節點光點） -->
        <g transform="translate(132, 108) rotate(-10)" class="animate-shield-pulse">
          <path d="M-24,42 L-24,2 C-24,-6 -14,-6 -14,2 L-14,14 L-14,-12 C-14,-20 -4,-20 -4,-12 L-4,12 L-4,-15 C-4,-23 6,-23 6,-15 L6,12 L6,-6 C6,-14 16,-14 16,-6 L16,24 L27,12 C33,7 40,14 34,21 L18,46 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>
          <circle cx="-19" cy="2" r="3" fill="#10B981"/>
          <circle cx="-9" cy="-11" r="3" fill="#10B981"/>
          <circle cx="1" cy="-14" r="3" fill="#10B981"/>
          <circle cx="11" cy="-5" r="3" fill="#10B981"/>
          <circle cx="0" cy="24" r="5" fill="#059669" stroke="#FFFFFF" stroke-width="2"/>
        </g>
        <!-- 待救援小人 -->
        <g transform="translate(132, 174)">
          <circle cx="0" cy="-10" r="6" fill="#F97316" stroke="#FFFFFF" stroke-width="2.5"/>
          <rect x="-5" y="-3" width="10" height="14" rx="4" fill="#2563EB" stroke="#FFFFFF" stroke-width="2"/>
        </g>
        <rect x="44" y="191" width="152" height="16" rx="6" fill="#5E361E" stroke="#FFFDF7" stroke-width="3"/>
        <circle cx="62" cy="199" r="3" fill="#FDE047"/>
        <circle cx="178" cy="199" r="3" fill="#FDE047"/>
      </svg>
    `
  },
  {
    id: 'abyss-submarine',
    title: '深淵特遣隊：失控潛艇',
    shortTag: '深海逃生 · 巨章來襲',
    subtitle: '穿越五層海域，閃避巨章拍擊、掙脫觸手，奪回三顆金色核心！',
    subjectTag: '深海生存 · 多人協作',
    emoji: '🌊',
    themeColor: '#06B6D4',
    ribbonBg: '#CFFAFE',
    ribbonText: '#0E7490',
    controllerMode: 'STEER_WHEEL',
    gripLabel: '陀螺儀 / AI 手勢 / 觸控',
    playersLabel: '1-3 人協作',
    hintText: '閃避警示帶，抓粉紅吸盤解救隊友，聲納清墨，收集三顆金核！',
    controlOptions: [
      { id: 'GYRO', icon: '📱', title: '陀螺儀舵手', desc: '傾斜控制深度與機械臂・按鍵抓取及聲納・甩動降溫' },
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢', desc: '張掌控制深度與機械臂・握拳抓取・捏合聲納・揮手降溫' },
      { id: 'TOUCH', icon: '👆', title: '觸控艦橋模式', desc: '滑動控制深度與機械臂・按鍵抓取、聲納與降溫' }
    ],
    url: './abyss-submarine/index.html',
    renderDioramaSVG: () => `
      <svg viewBox="0 0 240 225" class="w-full h-full overflow-visible">
        <polygon class="spotlight-cone" points="72,-40 168,-40 228,212 12,212" fill="rgba(34, 211, 238, 0.25)"/>
        <circle cx="120" cy="24" r="6" fill="#06B6D4" stroke="#FFFFFF" stroke-width="2.5"/>
        <path d="M22,198 C22,94 60,34 120,34 C180,34 218,94 218,198 Z" fill="#0369A1" stroke="#FFFFFF" stroke-width="6"/>
        <path d="M28,136 Q58,116 88,136 T148,136 T212,136 L212,194 L28,194 Z" fill="#0EA5E9" stroke="#FFFFFF" stroke-width="4"/>
        <!-- 聲納震波環 -->
        <circle cx="88" cy="122" r="34" fill="none" stroke="#67E8F9" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.75"/>
        <!-- 深海巨型章魚觸手 -->
        <g class="animate-tentacle">
          <path d="M160,152 C145,118 158,88 178,78 C194,70 200,92 184,102" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/>
          <path d="M160,152 C145,118 158,88 178,78 C194,70 200,92 184,102" fill="none" stroke="#FB7185" stroke-width="11" stroke-linecap="round"/>
          <path d="M150,165 C132,146 122,124 133,104" fill="none" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round"/>
          <path d="M150,165 C132,146 122,124 133,104" fill="none" stroke="#F43F5E" stroke-width="9" stroke-linecap="round"/>
          <ellipse cx="176" cy="144" rx="28" ry="26" fill="#FB7185" stroke="#FFFFFF" stroke-width="4.5"/>
          <circle cx="167" cy="141" r="4.8" fill="#FFFFFF"/><circle cx="166" cy="141" r="2.6" fill="#1E293B"/>
          <circle cx="183" cy="141" r="4.8" fill="#FFFFFF"/><circle cx="182" cy="141" r="2.6" fill="#1E293B"/>
          <path d="M170,153 Q175,157 180,153" fill="none" stroke="#881337" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <!-- 黃色紙雕潛水艇 -->
        <g class="animate-bob" transform="translate(88, 122)">
          <path d="M-2,-18 L-2,-34 L-12,-34" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M-2,-18 L-2,-34 L-12,-34" fill="none" stroke="#F59E0B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="-14" y="-22" width="26" height="18" rx="6" fill="#FBBF24" stroke="#FFFFFF" stroke-width="4"/>
          <ellipse cx="0" cy="4" rx="44" ry="22" fill="#FACC15" stroke="#FFFFFF" stroke-width="5"/>
          <circle cx="-18" cy="4" r="9.5" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3"/>
          <circle cx="4" cy="4" r="7.5" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3"/>
          <rect x="40" y="-4" width="12" height="16" rx="4" fill="#E84838" stroke="#FFFFFF" stroke-width="3"/>
          <circle cx="58" cy="-4" r="5" fill="#E0F2FE" stroke="#FFFFFF" stroke-width="2"/>
          <circle cx="67" cy="-14" r="3.5" fill="#E0F2FE" stroke="#FFFFFF" stroke-width="1.5"/>
        </g>
        <!-- 發光深海水晶 -->
        <polygon points="56,162 66,144 76,162 66,176" fill="#22D3EE" stroke="#FFFFFF" stroke-width="3"/>
        <path d="M26,168 Q58,148 90,168 T154,168 T214,168 L214,196 L26,196 Z" fill="#38BDF8" stroke="#FFFFFF" stroke-width="4.5"/>
        <rect x="44" y="191" width="152" height="16" rx="6" fill="#5E361E" stroke="#FFFDF7" stroke-width="3"/>
        <circle cx="62" cy="199" r="3" fill="#FDE047"/>
        <circle cx="178" cy="199" r="3" fill="#FDE047"/>
      </svg>
    `
  },
  {
    id: 'balloon-pop',
    title: '體感氣球靶場',
    shortTag: '多人同屏 · 氣球射擊',
    subtitle: '多人同屏隔空瞄準射擊，即時顯示各玩家色點與積分，完成可登榜！',
    subjectTag: '多人靶場 · 1-8 人',
    emoji: '🎈',
    themeColor: '#F97316',
    ribbonBg: '#FFEDD5',
    ribbonText: '#C2410C',
    controllerMode: 'AIM_TRIGGER',
    gripLabel: '光束槍 / AI 手勢 / 觸控',
    playersLabel: '1-8 人同樂',
    hintText: '瞄準螢幕上的彩色氣球開火射擊，結束可登入排行榜！',
    controlOptions: [
      { id: 'GYRO', icon: '📱', title: '陀螺儀光束槍', desc: '舉起手機瞄準氣球・扣下板機射擊' },
      { id: 'GESTURE', icon: '🖐️', title: 'AI 相機手勢射擊', desc: '張掌移動準心・握拳觸發光束射擊' },
      { id: 'TOUCH', icon: '👆', title: '觸控瞄準盤', desc: '手指滑動準心・每按一次板機發射一發' }
    ],
    url: './demo-game.html',
    renderDioramaSVG: () => `
      <svg viewBox="0 0 240 225" class="w-full h-full overflow-visible">
        <polygon class="spotlight-cone" points="72,-40 168,-40 228,212 12,212" fill="rgba(251, 146, 60, 0.28)"/>
        <circle cx="120" cy="24" r="6" fill="#F97316" stroke="#FFFFFF" stroke-width="2.5"/>
        <path d="M22,198 C22,94 60,34 120,34 C180,34 218,94 218,198 Z" fill="#EA580C" stroke="#FFFFFF" stroke-width="6"/>
        <path d="M32,192 C32,102 66,46 120,46 C174,46 208,102 208,192 Z" fill="#FFF7ED"/>
        <!-- 彩色漂浮氣球群 -->
        <g class="animate-bob">
          <line x1="76" y1="126" x2="82" y2="184" stroke="#94A3B8" stroke-width="2.5"/>
          <ellipse cx="76" cy="104" rx="22" ry="26" fill="#3B82F6" stroke="#FFFFFF" stroke-width="4.5"/>
          <circle cx="68" cy="94" r="5" fill="#FFFFFF" opacity="0.55"/>
        </g>
        <g class="animate-bob" style="animation-delay:0.4s;">
          <line x1="164" y1="130" x2="158" y2="184" stroke="#94A3B8" stroke-width="2.5"/>
          <ellipse cx="164" cy="108" rx="21" ry="25" fill="#10B981" stroke="#FFFFFF" stroke-width="4.5"/>
          <circle cx="156" cy="98" r="4.5" fill="#FFFFFF" opacity="0.55"/>
        </g>
        <g class="animate-bob" style="animation-delay:0.2s;">
          <line x1="120" y1="112" x2="120" y2="186" stroke="#94A3B8" stroke-width="2.5"/>
          <ellipse cx="120" cy="86" rx="26" ry="30" fill="#F59E0B" stroke="#FFFFFF" stroke-width="5"/>
          <text x="120" y="93" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF">★30</text>
        </g>
        <!-- 瞄準準心 -->
        <g transform="translate(120, 148)">
          <circle cx="0" cy="0" r="22" fill="none" stroke="#E84838" stroke-width="4" stroke-dasharray="10 6"/>
          <circle cx="0" cy="0" r="6" fill="#E84838" stroke="#FFFFFF" stroke-width="2"/>
          <line x1="-28" y1="0" x2="-14" y2="0" stroke="#E84838" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="14" y1="0" x2="28" y2="0" stroke="#E84838" stroke-width="3.5" stroke-linecap="round"/>
        </g>
        <rect x="44" y="191" width="152" height="16" rx="6" fill="#5E361E" stroke="#FFFDF7" stroke-width="3"/>
        <circle cx="62" cy="199" r="3" fill="#FDE047"/>
        <circle cx="178" cy="199" r="3" fill="#FDE047"/>
      </svg>
    `
  }
];
