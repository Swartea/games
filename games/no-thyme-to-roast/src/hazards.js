'use strict';

(() => {
  const { clamp, lerp, touches, segmentDistance } = Thyme;

  function ovenPhase(stage, time) {
    const phase = (time + .4) % stage.heat.period;
    if (phase >= 2.64) return 'hot';
    if (phase >= 1.94) return 'warning';
    return 'cool';
  }

  function bladeState(stage, time) {
    const { start, end, period } = stage.knife;
    const phase = (time + .38) % period;
    const active = phase >= 1.37 && phase < 2.02;
    const warning = phase >= .5 && phase < 1.37;
    const t = clamp((phase - 1.37) / .65, 0, 1);
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    return { active, warning, x: lerp(start.x, end.x, t), y: lerp(start.y, end.y, t), angle, t };
  }

  function hazardAt(run, dt) {
    if (!run.stage.heat) return null;
    const { stage, stageTime, turkey: p } = run;
    const phase = ovenPhase(stage, stageTime);
    const previousPhase = ovenPhase(stage, stageTime - dt);
    if (phase === 'hot' && previousPhase !== phase) run.events.push('oven');
    const blade = bladeState(stage, stageTime);
    const previousBlade = bladeState(stage, stageTime - dt);
    if (blade.active && !previousBlade.active) run.events.push('knife');

    if (phase === 'hot' && touches(p.x, p.y, 8, stage.heat)) return 'oven';
    if (blade.active && p.z < 22) {
      const a = {
        x: (previousBlade.active ? previousBlade.x : blade.x) - Math.cos(blade.angle) * 25,
        y: (previousBlade.active ? previousBlade.y : blade.y) - Math.sin(blade.angle) * 25,
      };
      const b = {
        x: blade.x + Math.cos(blade.angle) * 32,
        y: blade.y + Math.sin(blade.angle) * 32,
      };
      if (segmentDistance(p.x, p.y, a, b) < 21) return 'knife';
    }
    return null;
  }

  Object.assign(Thyme, { ovenPhase, bladeState, hazardAt });
})();
