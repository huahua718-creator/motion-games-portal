/**
 * MotionBridge SDK v1.1 (game-bridge.js)
 * 標準化「一碼通關」主殼 ↔ 子遊戲（iframe）postMessage 橋接層
 *
 * 使用方式：
 *   MotionBridge.init({
 *     onPlayers(players) {},
 *     onQualityChange(mode) {}, // "standard" | "smooth"
 *     onGameStart(info) {},  // { controlType: "GYRO" | "TOUCH" | "GESTURE" | "PC", playerId }
 *     onSensor(frame) {},    // { playerId, ts, pointer: { nx, ny }, orientation, accel, gesture }
 *     onAction(action) {}    // { playerId, action: "TRIGGER_DOWN" | "TRIGGER_UP" | "SHAKE" | "BTN_A" | "BTN_B" | "RECENTER" | "HOME_HOLD" }
 *   });
 *   MotionBridge.vibrate(playerId, [40]);
 *   MotionBridge.reportScore({ gameId, gameTitle, score, detail });
 *   MotionBridge.exitToLobby();
 *
 * 獨立開啟子遊戲 HTML（非在主殼 iframe 內）時不報錯，保留原本單機運作能力。
 */
(function (global) {
  'use strict';

  const MotionBridge = {
    _initialized: false,
    _started: false,
    _usedLocalInput: false,
    _quality: new URLSearchParams(global.location.search).get('quality') === 'smooth' ? 'smooth' : 'standard',

    isSmooth() { return this._quality === 'smooth'; },
    renderPixelRatio() {
      return Math.min(global.devicePixelRatio || 1, this.isSmooth() ? 0.82 : 2);
    },
    effectCount(count) {
      return this.isSmooth() ? Math.max(1, Math.round(count / 4)) : count;
    },
    _pausedAt: null,
    _pauseElapsed: 0,
    _gameTimers: new Set(),

    isPaused() { return this._pausedAt !== null; },
    now() { return (this._pausedAt ?? performance.now()) - this._pauseElapsed; },

    after(delay, callback) {
      const timer = { due: this.now() + delay, callback };
      this._gameTimers.add(timer);
      this._scheduleTimer(timer);
    },

    _scheduleTimer(timer) {
      if (this.isPaused()) return;
      timer.id = setTimeout(() => {
        this._gameTimers.delete(timer);
        timer.callback();
      }, Math.max(0, timer.due - this.now()));
    },

    _setPaused(paused) {
      if (paused === this.isPaused()) return;
      if (paused) {
        this._pausedAt = performance.now();
        this._gameTimers.forEach(timer => clearTimeout(timer.id));
      } else {
        this._pauseElapsed += performance.now() - this._pausedAt;
        this._pausedAt = null;
        this._gameTimers.forEach(timer => this._scheduleTimer(timer));
      }
    },

    _handlers: {
      onPlayers: null,
      onGameStart: null,
      onQualityChange: null,
      onSensor: null,
      onAction: null
    },
    _players: [],

    /** 是否正在入口網站主殼的 iframe 內執行 */
    isEmbedded() {
      try {
        return global.self !== global.top;
      } catch (_) {
        return true;
      }
    },

    /** 取得目前已知的連線玩家清單 */
    getPlayers() {
      return this._players.slice();
    },

    /** 初始化橋接監聽並通知主殼 GAME_READY */
    init(options = {}) {
      this._handlers.onPlayers = typeof options.onPlayers === 'function' ? options.onPlayers : this._handlers.onPlayers;
      this._handlers.onQualityChange = typeof options.onQualityChange === 'function' ? options.onQualityChange : this._handlers.onQualityChange;
      this._handlers.onGameStart = typeof options.onGameStart === 'function' ? options.onGameStart : this._handlers.onGameStart;
      this._handlers.onSensor = typeof options.onSensor === 'function' ? options.onSensor : this._handlers.onSensor;
      this._handlers.onAction = typeof options.onAction === 'function' ? options.onAction : this._handlers.onAction;

      if (!this._initialized) {
        this._initialized = true;
        if (this.isEmbedded()) {
          global.document.addEventListener('keydown', event => {
            if (event.isTrusted && this._started && !this.isPaused()
              && !event.target.closest?.('input, textarea, select, button, [contenteditable]')
              && /^(Arrow(Up|Down|Left|Right)|Key[WASDQERFXZ]|Space|Shift(Left|Right))$/.test(event.code)) {
              this._usedLocalInput = true;
            }
          }, true);
          global.document.addEventListener('pointerdown', event => {
            if (event.isTrusted && this._started && !this.isPaused() &&
                event.target.closest?.('canvas, #local-touch-panel, [id^="local-"][id$="-btn"]')) {
              this._usedLocalInput = true;
            }
          }, true);
        }
        global.addEventListener('message', (event) => {
          const data = event && event.data;
          if (!data || event.source !== global.parent || data.source !== 'MOTION_PORTAL') return;

          const { event: evtName, payload } = data;
          if (evtName === 'PLAYERS_SYNC') {
            this._players = Array.isArray(payload) ? payload : [];
            if (this._handlers.onPlayers) this._handlers.onPlayers(this._players);
          } else if (evtName === 'GAME_START') {
            this._started = true;
            this._usedLocalInput = false;
            if (this._handlers.onGameStart) this._handlers.onGameStart(payload || {});
          } else if (evtName === 'SET_QUALITY') {
            const mode = payload?.mode === 'smooth' ? 'smooth' : 'standard';
            if (mode !== this._quality) {
              this._quality = mode;
              this._handlers.onQualityChange?.(mode);
            }
          } else if (evtName === 'GAME_PAUSE') {
            this._setPaused(Boolean(payload?.paused));
          } else if (evtName === 'SENSOR_FRAME' && this._handlers.onSensor) {
            this._handlers.onSensor(payload);
          } else if (evtName === 'ACTION' && this._handlers.onAction) {
            this._handlers.onAction(payload);
          }
        });
      }

      if (this.isEmbedded()) {
        try {
          global.parent.postMessage({ source: 'MOTION_GAME', event: 'GAME_READY' }, '*');
        } catch (_) {}
      }
      return this;
    },

    /** 請求主殼對特定玩家（或傳 null 代表全體）發送觸覺震動回饋 */
    vibrate(playerId = null, pattern = [40]) {
      if (!this.isEmbedded()) return;
      try {
        global.parent.postMessage(
          {
            source: 'MOTION_GAME',
            event: 'REQUEST_HAPTIC',
            payload: { playerId, pattern: Array.isArray(pattern) ? pattern : [40] }
          },
          '*'
        );
      } catch (_) {}
    },

    beginRound() {
      if (!this.isEmbedded()) return;
      this._usedLocalInput = false;
      global.parent.postMessage({ source: 'MOTION_GAME', event: 'ROUND_STARTED' }, '*');
    },

    /** 回報本局最終成績至主殼排行榜，讓玩家輸入姓名登入排行榜 */
    reportScore({ gameId, gameTitle, score, detail = '', playerScores } = {}) {
      if (!this.isEmbedded()) return;
      try {
        global.parent.postMessage(
          {
            source: 'MOTION_GAME',
            event: 'REPORT_SCORE',
            payload: {
              gameId: gameId || 'unknown',
              gameTitle: gameTitle || '體感挑戰',
              score: Math.round(Number(score) || 0),
              detail: String(detail || ''),
              localInput: this._usedLocalInput, playerScores
            }
          },
          '*'
        );
        this._usedLocalInput = false;
      } catch (_) {}
    },

    /** 通知主殼結束當前子遊戲並無縫返回大廳 */
    exitToLobby() {
      if (!this.isEmbedded()) return;
      try {
        global.parent.postMessage({ source: 'MOTION_GAME', event: 'EXIT_TO_LOBBY' }, '*');
      } catch (_) {}
    }
  };

  global.MotionBridge = MotionBridge;
})(window);
