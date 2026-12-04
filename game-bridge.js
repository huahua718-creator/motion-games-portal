/**
 * MotionBridge SDK v1.0 (game-bridge.js)
 * 標準化「一碼通關」主殼 ↔ 子遊戲（iframe）postMessage 橋接層
 *
 * 使用方式：
 *   MotionBridge.init({
 *     onPlayers(players) {},
 *     onSensor(frame) {},   // { playerId, ts, pointer: { nx, ny }, orientation: { alpha, beta, gamma }, accel: { x, y, z } }
 *     onAction(action) {}   // { playerId, action: "TRIGGER_DOWN" | "TRIGGER_UP" | "SHAKE" | "BTN_A" | "BTN_B" | "RECENTER" | "HOME_HOLD" }
 *   });
 *   MotionBridge.vibrate(playerId, [40]);
 *   MotionBridge.exitToLobby();
 *
 * 獨立開啟子遊戲 HTML（非在主殼 iframe 內）時不報錯，保留原本單機運作能力。
 */
(function (global) {
  'use strict';

  const MotionBridge = {
    _initialized: false,
    _handlers: {
      onPlayers: null,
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
      this._handlers.onSensor = typeof options.onSensor === 'function' ? options.onSensor : this._handlers.onSensor;
      this._handlers.onAction = typeof options.onAction === 'function' ? options.onAction : this._handlers.onAction;

      if (!this._initialized) {
        this._initialized = true;
        global.addEventListener('message', (event) => {
          const data = event && event.data;
          if (!data || data.source !== 'MOTION_PORTAL') return;

          const { event: evtName, payload } = data;
          if (evtName === 'PLAYERS_SYNC') {
            this._players = Array.isArray(payload) ? payload : [];
            if (this._handlers.onPlayers) this._handlers.onPlayers(this._players);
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
        } catch (_) {
          // 忽略跨網域例外
        }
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
