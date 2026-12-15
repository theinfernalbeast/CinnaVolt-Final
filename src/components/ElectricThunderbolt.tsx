import React, { useEffect, useRef } from 'react';

export interface ThunderStormTrigger {
  id: number;
  originX: number;
  originY: number;
}

interface ElectricThunderboltProps {
  storms: ThunderStormTrigger[];
  onWavePulse?: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface BoltBranch {
  points: Point[];
  thickness: number;
  intensity: number;
  depth: number;
  flickerPhase: number;
}

interface ActiveStrike {
  activateAt: number;
  leaderDuration: number;
  duration: number;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  branches: BoltBranch[];
  restrike1At: number;
  restrike2At: number;
  pulsed: boolean;
  isFromOrigin: boolean;
}

/**
 * Clean dielectric-breakdown path generator.
 * Produces organic jagged lightning channels with asymmetric bends and
 * occasional sharp kinks rather than uniform sawtooth zig-zags.
 */
function buildNaturalLightningPath(
  start: Point,
  end: Point,
  initialDisp: number,
  generations: number,
  wander = 0.2
): Point[] {
  const dx0 = end.x - start.x;
  const dy0 = end.y - start.y;
  const dist0 = Math.hypot(dx0, dy0) || 1;
  const nx0 = -dy0 / dist0;
  const ny0 = dx0 / dist0;

  const b1 = (Math.random() - 0.5) * dist0 * wander;
  const b2 = b1 * 0.5 + (Math.random() - 0.5) * dist0 * wander * 0.85;

  let pts: Point[] = [
    start,
    { x: start.x + dx0 * 0.34 + nx0 * b1, y: start.y + dy0 * 0.34 + ny0 * b1 },
    { x: start.x + dx0 * 0.68 + nx0 * b2, y: start.y + dy0 * 0.68 + ny0 * b2 },
    end,
  ];

  let disp = initialDisp;

  for (let g = 0; g < generations; g++) {
    const next: Point[] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];

      const splitT = 0.34 + Math.random() * 0.32;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const segLen = Math.hypot(dx, dy) || 1;
      const nx = -dy / segLen;
      const ny = dx / segLen;

      const snap = Math.random() < 0.16 ? 1.38 : 0.3 + Math.random() * 0.72;
      const offset = (Math.random() < 0.5 ? -1 : 1) * disp * snap;

      next.push({
        x: a.x + dx * splitT + nx * offset,
        y: a.y + dy * splitT + ny * offset,
      });
      next.push(b);
    }
    pts = next;
    disp *= 0.52;
  }

  return pts;
}

/**
 * Builds a clean, well-proportioned lightning bolt with sparse, graceful forks
 * so every strike reads clearly without visual clutter.
 */
function generateCleanNaturalBolt(
  originX: number,
  originY: number,
  targetX: number,
  targetY: number,
  spreadDir: number
): BoltBranch[] {
  const branches: BoltBranch[] = [];

  const dx = targetX - originX;
  const dy = targetY - originY;
  const mainLen = Math.hypot(dx, dy) || 400;
  const mainAngle = Math.atan2(dy, dx);

  const mainPoints = buildNaturalLightningPath(
    { x: originX, y: originY },
    { x: targetX, y: targetY },
    Math.max(18, mainLen * 0.082),
    5,
    0.2
  );

  branches.push({
    points: mainPoints,
    thickness: 1.45,
    intensity: 1,
    depth: 0,
    flickerPhase: Math.random() * Math.PI * 2,
  });

  // 4 to 6 clean, well-spaced forks branching naturally downward
  const forkSlots = [0.16, 0.31, 0.47, 0.63, 0.78];
  forkSlots.forEach((slot, idx) => {
    if (idx > 0 && Math.random() > 0.76) return;

    const ptIdx = Math.min(
      mainPoints.length - 4,
      Math.max(2, Math.floor(mainPoints.length * (slot + (Math.random() - 0.5) * 0.05)))
    );
    const anchor = mainPoints[ptIdx];
    const side = idx === 0 ? spreadDir : idx % 2 === 0 ? spreadDir : -spreadDir;
    const branchAngle = mainAngle + side * (0.26 + Math.random() * 0.46);
    const branchLen = mainLen * (0.22 + Math.random() * 0.24) * (1.05 - slot * 0.42);

    const branchEnd = {
      x: anchor.x + Math.cos(branchAngle) * branchLen,
      y: anchor.y + Math.sin(branchAngle) * branchLen,
    };

    const subPoints = buildNaturalLightningPath(
      anchor,
      branchEnd,
      Math.max(8, branchLen * 0.09),
      4,
      0.22
    );

    branches.push({
      points: subPoints,
      thickness: Math.max(0.65, 0.92 * (1 - slot * 0.32)),
      intensity: 0.72 * (1 - slot * 0.25),
      depth: 1,
      flickerPhase: Math.random() * Math.PI * 2,
    });

    // Occasional single delicate tip fork on upper/mid branches
    if (idx < 3 && Math.random() < 0.62 && subPoints.length > 6) {
      const subAnchor = subPoints[Math.floor(subPoints.length * (0.35 + Math.random() * 0.3))];
      const microAngle =
        branchAngle + (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.42);
      const microLen = branchLen * (0.34 + Math.random() * 0.24);

      const microPoints = buildNaturalLightningPath(
        subAnchor,
        {
          x: subAnchor.x + Math.cos(microAngle) * microLen,
          y: subAnchor.y + Math.sin(microAngle) * microLen,
        },
        Math.max(4, microLen * 0.095),
        3,
        0.18
      );

      branches.push({
        points: microPoints,
        thickness: 0.46,
        intensity: 0.44,
        depth: 2,
        flickerPhase: Math.random() * Math.PI * 2,
      });
    }
  });

  return branches;
}

function strokeTaperedPolyline(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  maxRatio: number,
  baseWidth: number,
  taperEndFactor = 0.24
) {
  const count = Math.max(2, Math.floor(points.length * Math.min(1, maxRatio)));
  if (count < 2) return;

  const bands = 4;
  const bandSize = Math.max(1, Math.ceil((count - 1) / bands));

  for (let b = 0; b < bands; b++) {
    const startIdx = b * bandSize;
    if (startIdx >= count - 1) break;
    const endIdx = Math.min(count - 1, (b + 1) * bandSize);
    const t = b / (bands - 1);
    ctx.lineWidth = Math.max(0.28, baseWidth * (1 - t * (1 - taperEndFactor)));

    ctx.beginPath();
    ctx.moveTo(points[startIdx].x, points[startIdx].y);
    for (let i = startIdx + 1; i <= endIdx; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
  }
}

export const ElectricThunderbolt: React.FC<ElectricThunderboltProps> = ({
  storms,
  onWavePulse,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrikesRef = useRef<ActiveStrike[]>([]);
  const lastProcessedIdRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const pulseCbRef = useRef(onWavePulse);
  const stormVeilUntilRef = useRef<number>(0);
  const stormStartRef = useRef<number>(0);

  useEffect(() => {
    pulseCbRef.current = onWavePulse;
  }, [onWavePulse]);

  useEffect(() => {
    if (!storms.length) return;

    const latest = storms[storms.length - 1];
    if (latest.id <= lastProcessedIdRef.current) return;
    lastProcessedIdRef.current = latest.id;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const now = performance.now();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ox = latest.originX;
    const oy = latest.originY;

    stormStartRef.current = now;
    stormVeilUntilRef.current = now + (prefersReducedMotion ? 650 : 2950);

    const waveConfigs = prefersReducedMotion
      ? [
          {
            delay: 0,
            leaderDuration: 0,
            duration: 620,
            originX: ox,
            originY: oy,
            targetX: vw * 0.8,
            targetY: vh * 0.78,
            spreadDir: 1,
            isFromOrigin: true,
          },
        ]
      : [
          {
            // Strike 1: Clean primary discharge arcing from the Cinnavolt V emblem
            delay: 0,
            leaderDuration: 45,
            duration: 1550,
            originX: ox,
            originY: oy,
            targetX: vw * (0.7 + Math.random() * 0.18),
            targetY: vh * (0.74 + Math.random() * 0.16),
            spreadDir: 1,
            isFromOrigin: true,
          },
          {
            // Strike 2: Clean echoing upper-right storm strike
            delay: 720 + Math.random() * 90,
            leaderDuration: 42,
            duration: 1620,
            originX: vw * (0.64 + Math.random() * 0.22),
            originY: -8,
            targetX: vw * (0.3 + Math.random() * 0.24),
            targetY: vh * (0.8 + Math.random() * 0.14),
            spreadDir: -1,
            isFromOrigin: false,
          },
          {
            // Strike 3: Final crisp discharge from the Cinnavolt V sweeping left-down
            delay: 1460 + Math.random() * 90,
            leaderDuration: 44,
            duration: 1480,
            originX: ox,
            originY: oy,
            targetX: vw * (0.16 + Math.random() * 0.22),
            targetY: vh * (0.78 + Math.random() * 0.14),
            spreadDir: -1,
            isFromOrigin: true,
          },
        ];

    for (const cfg of waveConfigs) {
      const branches = generateCleanNaturalBolt(
        cfg.originX,
        cfg.originY,
        cfg.targetX,
        cfg.targetY,
        cfg.spreadDir
      );

      activeStrikesRef.current.push({
        activateAt: now + cfg.delay,
        leaderDuration: cfg.leaderDuration,
        duration: cfg.duration,
        originX: cfg.originX,
        originY: cfg.originY,
        targetX: cfg.targetX,
        targetY: cfg.targetY,
        branches,
        restrike1At: cfg.leaderDuration + 140 + Math.random() * 40,
        restrike2At: cfg.leaderDuration + 360 + Math.random() * 60,
        pulsed: false,
        isFromOrigin: cfg.isFromOrigin,
      });
    }

    if (activeStrikesRef.current.length > 8) {
      activeStrikesRef.current = activeStrikesRef.current.slice(-8);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (
        canvas.width !== Math.floor(w * dpr) ||
        canvas.height !== Math.floor(h * dpr)
      ) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();

    if (rafRef.current !== null) return;

    const renderFrame = (frameNow: number) => {
      syncSize();
      const curW = window.innerWidth;
      const curH = window.innerHeight;
      ctx.clearRect(0, 0, curW, curH);

      // Light, subtle edge contrast veil so bolts pop cleanly without darkening the page
      const veilRemaining = stormVeilUntilRef.current - frameNow;
      if (veilRemaining > 0) {
        const elapsedStorm = frameNow - stormStartRef.current;
        const fadeIn = Math.min(1, elapsedStorm / 90);
        const fadeOut = Math.min(1, veilRemaining / 480);
        const veilStrength = fadeIn * fadeOut;

        const vig = ctx.createRadialGradient(
          curW * 0.5,
          curH * 0.45,
          Math.min(curW, curH) * 0.22,
          curW * 0.5,
          curH * 0.45,
          Math.max(curW, curH) * 0.9
        );
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vig.addColorStop(0.65, `rgba(6, 2, 4, ${0.14 * veilStrength})`);
        vig.addColorStop(1, `rgba(2, 0, 2, ${0.32 * veilStrength})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, curW, curH);
      }

      const remaining: ActiveStrike[] = [];

      for (const strike of activeStrikesRef.current) {
        const age = frameNow - strike.activateAt;
        if (age < 0) {
          remaining.push(strike);
          continue;
        }
        if (age >= strike.duration) continue;

        remaining.push(strike);

        const ld = strike.leaderDuration;
        const isLeaderPhase = !prefersReducedMotion && age < ld;

        if (!strike.pulsed && age >= ld) {
          strike.pulsed = true;
          if (strike.isFromOrigin) {
            pulseCbRef.current?.();
          }
        }

        const leaderRatio = isLeaderPhase
          ? Math.min(1, Math.pow(age / Math.max(1, ld), 0.72))
          : 1;

        // Longer, natural return-stroke envelope: snap leader -> peak -> two clean restrikes -> lingering plasma fade
        let energy = 0;
        let skyFlash = 0;

        if (prefersReducedMotion) {
          energy = (1 - age / strike.duration) * 0.55;
        } else if (isLeaderPhase) {
          energy = 0.24 + (age / Math.max(1, ld)) * 0.22;
        } else {
          const post = age - ld;
          const r1 = strike.restrike1At - ld;
          const r2 = strike.restrike2At - ld;

          if (post < 64) {
            const p = post / 64;
            energy = 1 - Math.pow(p, 1.7) * 0.34;
            skyFlash = (1 - p) * 0.85;
          } else if (post < r1) {
            const p = (post - 64) / Math.max(1, r1 - 64);
            energy = Math.max(0.16, 0.62 * Math.pow(1 - p, 1.75));
            skyFlash = Math.max(0, 0.16 * (1 - p * 1.8));
          } else if (post < r1 + 70) {
            const p = (post - r1) / 70;
            energy = p < 0.24 ? 0.3 + (p / 0.24) * 0.6 : 0.9 - ((p - 0.24) / 0.76) * 0.52;
            skyFlash = (1 - p) * 0.45;
          } else if (post < r2) {
            const p = (post - (r1 + 70)) / Math.max(1, r2 - (r1 + 70));
            energy = Math.max(0.14, 0.42 * Math.pow(1 - p, 1.6));
          } else if (post < r2 + 68) {
            const p = (post - r2) / 68;
            energy = p < 0.22 ? 0.26 + (p / 0.22) * 0.48 : 0.74 - ((p - 0.22) / 0.78) * 0.38;
            skyFlash = (1 - p) * 0.3;
          } else {
            const cool = (post - (r2 + 68)) / Math.max(1, strike.duration - ld - (r2 + 68));
            const subtleShimmer = 0.9 + 0.1 * Math.sin(age * 0.065);
            energy = Math.pow(1 - Math.min(1, cool), 1.85) * 0.44 * subtleShimmer;
          }
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'bevel';

        // Gentle atmospheric sky illumination (broad & soft, never harsh)
        if (!prefersReducedMotion && skyFlash > 0.04) {
          const midX = (strike.originX + strike.targetX) * 0.5;
          const midY = (strike.originY + strike.targetY) * 0.35;
          const skyGlow = ctx.createRadialGradient(
            midX,
            midY,
            24,
            midX,
            midY,
            Math.max(curW, curH) * 0.78
          );
          skyGlow.addColorStop(0, `rgba(215, 236, 255, ${0.075 * skyFlash})`);
          skyGlow.addColorStop(0.32, `rgba(255, 78, 42, ${0.065 * skyFlash})`);
          skyGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = skyGlow;
          ctx.fillRect(0, 0, curW, curH);
        }

        // Compact, clean electrical spark glow at V bolt origin
        if (strike.isFromOrigin && energy > 0.16) {
          const r = 24 + energy * 20;
          const sparkGlow = ctx.createRadialGradient(
            strike.originX,
            strike.originY,
            0,
            strike.originX,
            strike.originY,
            r
          );
          sparkGlow.addColorStop(0, `rgba(255, 255, 255, ${0.52 * energy})`);
          sparkGlow.addColorStop(0.35, `rgba(255, 195, 75, ${0.28 * energy})`);
          sparkGlow.addColorStop(0.7, `rgba(240, 48, 28, ${0.14 * energy})`);
          sparkGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = sparkGlow;
          ctx.beginPath();
          ctx.arc(strike.originX, strike.originY, r, 0, Math.PI * 2);
          ctx.fill();
        }

        for (const branch of strike.branches) {
          const branchRatio =
            branch.depth === 0
              ? leaderRatio
              : isLeaderPhase
                ? Math.max(0, (leaderRatio - 0.15 * branch.depth) / (1 - 0.15 * branch.depth))
                : 1;

          if (branchRatio <= 0.02) continue;

          const branchEnergy =
            energy *
            branch.intensity *
            (0.92 + 0.08 * Math.sin(age * 0.09 + branch.flickerPhase));

          if (branchEnergy <= 0.015) continue;

          if (isLeaderPhase) {
            ctx.strokeStyle = `rgba(205, 232, 255, ${Math.min(0.65, branchEnergy * 1.4)})`;
            strokeTaperedPolyline(
              ctx,
              branch.points,
              branchRatio,
              Math.max(0.32, branch.thickness * 0.65)
            );
            continue;
          }

          // Pass 1: Subtle Cinnavolt crimson-amber atmospheric aura
          ctx.strokeStyle = `rgba(230, 42, 24, ${Math.min(0.24, branchEnergy * 0.24)})`;
          strokeTaperedPolyline(ctx, branch.points, branchRatio, branch.thickness * 5.2);

          // Pass 2: Warm electric crimson-gold fringe
          ctx.strokeStyle = `rgba(255, 118, 52, ${Math.min(0.38, branchEnergy * 0.36)})`;
          strokeTaperedPolyline(ctx, branch.points, branchRatio, branch.thickness * 2.5);

          // Pass 3: Crisp natural electric ice-blue plasma sheath
          ctx.strokeStyle = `rgba(175, 224, 255, ${Math.min(0.84, branchEnergy * 0.82)})`;
          strokeTaperedPolyline(ctx, branch.points, branchRatio, branch.thickness * 1.25);

          // Pass 4: Razor-sharp blinding pure-white lightning core
          const coreAlpha = Math.pow(branchEnergy, 1.08);
          if (coreAlpha > 0.03) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, coreAlpha * 1.25)})`;
            strokeTaperedPolyline(
              ctx,
              branch.points,
              branchRatio,
              Math.max(0.3, branch.thickness * 0.58)
            );
          }
        }

        ctx.restore();
      }

      activeStrikesRef.current = remaining;

      if (remaining.length > 0 || stormVeilUntilRef.current > frameNow) {
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, curW, curH);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(renderFrame);
  }, [storms]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
};
