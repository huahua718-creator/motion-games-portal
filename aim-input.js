(function (global) {
  'use strict';

  const clamp = value => Math.min(1, Math.max(0, value));
  const center = 0.5;
  const neutral = 0.012;
  const settleDistance = 0.0015;
  const timing = { TOUCH: 15, GYRO: 27, GESTURE: 31 };

  // All sources fill the same [0, 1] playfield. Give sensor inputs a soft neutral zone.
  function sensorAxis(unit) {
    const distance = unit - center;
    const outside = Math.max(0, Math.abs(distance) - neutral);
    return clamp(center + Math.sign(distance) * outside * center / (center - neutral));
  }

  global.AimInput = {
    touch(x, y, rect) {
      return { nx: clamp((x - rect.left) / rect.width), ny: clamp((y - rect.top) / rect.height) };
    },

    gyro(orientation, base, flying) {
      const yaw = ((orientation.alpha - base.alpha + 540) % 360) - 180;
      const pitch = orientation.beta - base.beta;
      return {
        nx: sensorAxis(center - yaw / (flying ? 54 : 62)),
        ny: sensorAxis(center - pitch / 48)
      };
    },

    gesture(palm) {
      return {
        nx: sensorAxis((0.84 - palm.x) / 0.68),
        ny: sensorAxis((palm.y - 0.16) / 0.68)
      };
    },

    step(pointer, target, source, elapsed) {
      const weight = 1 - Math.exp(-elapsed / timing[source]);
      function axis(current, wanted) {
        const next = current + (wanted - current) * weight;
        return Math.abs(wanted - next) < settleDistance ? wanted : next;
      }
      return { nx: axis(pointer.nx, target.nx), ny: axis(pointer.ny, target.ny) };
    }
  };
})(window);
