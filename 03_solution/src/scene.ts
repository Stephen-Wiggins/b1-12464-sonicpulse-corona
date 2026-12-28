import { ray } from "./light";
import {
  type State,
  type C,
  sin,
  cos,
  PI,
  TAU,
  rand,
  dot,
  glow,
  abs,
} from "./drawing";
import { grain, fractal } from "./paper";
import { pianoOnsets } from "./score";
import { drawBackdrop, applyBackdropFinish } from "./backdrop";
import { drawWaterDisplacement } from "./water";
import {
  drawCloudOcclusion,
  drawFoliageWindSway,
  drawValleyMistBand,
  getPainterlyWash,
  sampleBgRgb,
} from "./atmosphere";

export function readout(s: State) {
  return s.value ? s.value + "/16" : "旁通";
}

function drawSolarCoronaBehindClouds(g: C, s: State, cx: number, cy: number) {
  const { p, t, beat, progress, value, mode, mask, levels, energy } = s;
  const phi = t * 0.34 - 1.18;
  const r = 49 + 4 * sin(progress * PI) + energy * 7.5;

  // Sample true twilight sky rgb behind eclipse so dark lunar core harmonizes natively with sunset indigo.
  const [sr, sg, sb] = sampleBgRgb(cx, cy);
  const discR = Math.round(sr * 0.42 + 12);
  const discG = Math.round(sg * 0.38 + 10);
  const discB = Math.round(sb * 0.54 + 26);
  const discHex =
    "#" +
    [discR, discG, discB]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0"))
      .join("");

  const washSoft = getPainterlyWash(
    "corona-wash-soft-v12",
    256,
    [
      [0, "#ffd49e68"],
      [0.38, "#e6a8d028"],
      [1, "#ffffff00"],
    ],
    0.26,
    3,
  );

  g.save();
  g.translate(cx, cy);

  // Subtle atmospheric twilight scatter behind cumulus puffs.
  g.globalCompositeOperation = "screen";
  g.globalAlpha = 0.56 + energy * 0.22;
  g.drawImage(washSoft, -220, -180, 440, 360);
  glow(g, 0, 0, 130, p.c + "3a");

  // Crisp, razor-structured magnetic solar coronal streamers radiating outward from dark limb!
  for (let i = 0; i < 64; i++) {
    const a = (i * TAU) / 64 + phi * 0.14 - PI / 2;
    const lv = levels[i];
    const asym =
      0.65 +
      0.65 * abs(sin(a * 2 + 0.35 + t * 0.22)) +
      0.3 * fractal(a * 4.5, 3);
    const len = ray(i, lv, (16 + energy * 24) * asym, 72 * asym);
    const r0 = r * 0.96;
    const r1 = r + len;
    const grad = g.createLinearGradient(
      cos(a) * r0,
      sin(a) * r0,
      cos(a) * r1,
      sin(a) * r1,
    );
    grad.addColorStop(
      0,
      lv > 0.45 ? "rgba(255, 224, 178, 0.85)" : "rgba(236, 198, 245, 0.72)",
    );
    grad.addColorStop(0.35, "rgba(255, 206, 152, 0.36)");
    grad.addColorStop(1, "rgba(255, 206, 152, 0)");
    g.globalAlpha = 0.38 + lv * 0.5;
    g.beginPath();
    g.moveTo(cos(a - 0.025) * r0, sin(a - 0.025) * r0);
    g.lineTo(cos(a) * r1, sin(a) * r1);
    g.lineTo(cos(a + 0.025) * r0, sin(a + 0.025) * r0);
    g.closePath();
    g.fillStyle = grad;
    g.fill();
  }

  // Delay echo atmospheric sky waves (crisper solar shockwave arcs veiled behind clouds).
  if (mask & 4 && value) {
    for (let i = 1; i <= 3; i++) {
      const past = beat - (i * value) / 4;
      const v = past - (pianoOnsets.filter((on) => on <= past).at(-1) ?? -9);
      if (v > 2.3) continue;
      const baseR = r + 16 + i * 20 + v * 58;
      const fade = 1 - v / 2.3;
      const echoSprite = getPainterlyWash(
        "echo-ring-v12-" + i,
        256,
        [
          [0, "#ffffff00"],
          [0.64, "#ffffff00"],
          [0.73, i === 1 ? "#ffd094a8" : "#d8c2f49c"],
          [0.8, "#ffebd0b8"],
          [0.87, i === 1 ? "#ffc88848" : "#d8c2f444"],
          [1, "#ffffff00"],
        ],
        0.2,
        11 + i,
      );
      g.save();
      g.globalAlpha = fade * 0.52;
      const d = (baseR + 24) * 2;
      g.drawImage(echoSprite, -d / 2, -d / 2, d, d);
      g.restore();
    }
  }

  if (!mode) {
    // Crisp twilight lunar occultation disc with tight solar chromosphere rim (NOT a blurry dark smudge!).
    g.globalCompositeOperation = "source-over";
    const moonGrad = g.createRadialGradient(
      -r * 0.16,
      r * 0.12,
      r * 0.1,
      0,
      0,
      r,
    );
    moonGrad.addColorStop(0, discHex + "e8");
    moonGrad.addColorStop(0.84, discHex + "ec");
    moonGrad.addColorStop(0.95, "#c98b78d8");
    moonGrad.addColorStop(1, "#ffcf96aa");
    g.globalAlpha = 0.94;
    dot(g, 0, 0, r, moonGrad);

    // Subtle crisp warm corona inner edge glow biased toward diamond ring contact.
    g.save();
    g.globalCompositeOperation = "screen";
    for (let seg = -6; seg <= 6; seg++) {
      const a = phi + seg * 0.22;
      const falloff = Math.cos(seg * 0.2);
      g.globalAlpha = (0.36 + energy * 0.22) * falloff * falloff;
      glow(g, cos(a) * r, sin(a) * r, 14 + falloff * 10, "#ffd498");
    }
    g.restore();
  } else {
    // Paired open paths around the two magnetic poles. The centre remains sky.
    g.save();
    g.rotate(-0.31 + 0.12 * sin(t * 0.54));
    g.globalCompositeOperation = "screen";
    for (const side of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const d = side * (26 + i * 15 + 8 * sin(t + i * 0.31)),
          h = r * 0.5 + i * 4;
        const v = levels[(i * 5 + (side > 0 ? 16 : 0)) % 64];
        g.beginPath();
        g.moveTo(side * 6, -r * 0.39);
        g.bezierCurveTo(d * 0.72, -h * 1.8, d * 1.3, -h * 0.71, d, 0.3);
        g.bezierCurveTo(
          d * 0.8,
          h * 1.13,
          d * 0.58,
          h * 1.48,
          side * 7,
          r * 0.38,
        );
        g.globalAlpha = 0.46 + 0.48 * v;
        g.lineWidth = 0.87 + 0.8 * v;
        g.strokeStyle = i % 2 ? "#ffe3b1" : "#e1cbfc";
        g.stroke();
        const u = (t * 0.23 + i * 0.179) % 1;
        dot(g, d * sin(u * PI), h * (2 * u - 1), 1.12 + v, "#fff8dc");
      }
    glow(g, 0, -r * 0.39, 31, "#ffbd85dc");
    glow(g, 0, r * 0.38, 27, "#bdaaffdb");
    g.restore();
  }
  g.restore();
}
function animateLakesAndWetStreet(
  g: C,
  s: State,
  cx: number,
  bgTransform: { zoom: number; panY: number },
) {
  const { t, energy, levels, pulse, progress, mask, value } = s;
  const delayShimmer = mask & 4 && value ? 0.06 * (value / 16) : 0;

  // Clip actual volcanic lake carefully around the dark central peninsula island.
  g.save();
  g.beginPath();
  g.moveTo(-255, 25);
  g.lineTo(52, 26);
  g.lineTo(42, 62);
  g.lineTo(74, 82);
  g.lineTo(205, 76);
  g.lineTo(232, 42);
  g.lineTo(640, 32);
  g.lineTo(640, 168);
  g.lineTo(240, 162);
  g.lineTo(15, 130);
  g.lineTo(-145, 95);
  g.lineTo(-265, 50);
  g.closePath();
  g.clip();
  drawWaterDisplacement(g, {
    tag: "corona-lake",
    yMin: 22,
    yMax: 170,
    t,
    ampX: 2.6,
    ampY: 0.65,
    freqX: 0.08,
    freqY: 0.42,
    speed: 2.1,
    shimmer: 0.22 + energy * 0.2 + delayShimmer,
    shimmerCenterX: cx + 80,
    shimmerTint: [255, 220, 185],
  });
  g.restore();

  // Clip wet hillside asphalt street & warp real rain-slicked reflections.
  g.save();
  g.beginPath();
  g.moveTo(-485, 360);
  g.lineTo(-335, 138);
  g.lineTo(-275, 140);
  g.lineTo(-10, 360);
  g.closePath();
  g.clip();
  drawWaterDisplacement(g, {
    tag: "corona-road",
    yMin: 136,
    yMax: 360,
    t,
    ampX: 1.4,
    ampY: 0.4,
    freqX: 0.12,
    freqY: 0.55,
    speed: 2.5,
    shimmer: 0.12 + energy * 0.12,
    shimmerCenterX: -320,
    shimmerTint: [255, 210, 175],
  });
  g.globalCompositeOperation = "screen";
  for (let i = 0; i < 6; i++) {
    const px = -395 + rand(i * 17 + 5) * 195;
    const py = 190 + rand(i * 23 + 9) * 150;
    const cycle = (t * 0.62 + rand(i * 31)) % 1;
    const rx = 5 + cycle * 22;
    g.globalAlpha = (1 - cycle) * 0.18;
    g.beginPath();
    g.ellipse(px, py, rx, rx * 0.34, 0.08, 0, TAU);
    g.strokeStyle = "#f7d4bb";
    g.lineWidth = 0.9;
    g.stroke();
  }
  g.restore();

  // Valley lake mist drifting along the volcanic mountain folds.
  drawValleyMistBand(g, t, progress, -2, "#e8e3f9", 0.055);

  // Foreground wind-swayed dark trees & hillside hydrangeas carved directly from Muse's bgImage!
  drawFoliageWindSway(
    g,
    {
      tag: "corona-canopy-tl",
      x: -640,
      y: -360,
      w: 280,
      h: 295,
      t,
      swayX: 3.1,
      swayY: 0.8,
      speed: 1.35,
      anchor: "top",
      lumaMax: 52,
      lumaFeather: 22,
    },
    bgTransform,
  );
  drawFoliageWindSway(
    g,
    {
      tag: "corona-hydrangea-bl",
      x: -640,
      y: 120,
      w: 210,
      h: 240,
      t,
      swayX: 2.2,
      swayY: 0.6,
      speed: 1.55,
      phase: 1.2,
      anchor: "bottom",
      lumaMax: 78,
      lumaFeather: 28,
    },
    bgTransform,
  );
  drawFoliageWindSway(
    g,
    {
      tag: "corona-bush-br",
      x: 420,
      y: 190,
      w: 220,
      h: 170,
      t,
      swayX: 1.8,
      swayY: 0.5,
      speed: 1.25,
      phase: 2.4,
      anchor: "bottom",
      lumaMax: 50,
      lumaFeather: 18,
    },
    bgTransform,
  );

  // Gentle village house window embers & twilight motes + distant birds.
  g.save();
  g.globalCompositeOperation = "screen";
  for (const [wx, wy, r] of [
    [95, 245, 10],
    [138, 258, 8],
    [35, 198, 7],
    [225, 212, 7],
  ] as const) {
    g.globalAlpha = 0.14 + 0.08 * sin(t * 2.1 + wx) + pulse * 0.09;
    glow(g, wx, wy, r * 2.2, "#ffd093");
  }
  for (let i = 0; i < 20; i++) {
    const mx = -610 + rand(i * 11) * 1220 + sin(t * 0.7 + i) * 20;
    const my = -240 + rand(i * 13) * 520 + cos(t * 0.6 + i) * 12;
    const lv = levels[i % 64];
    g.globalAlpha = (0.1 + 0.2 * abs(sin(t * 1.4 + i))) * (0.7 + lv * 0.5);
    dot(g, mx, my, 0.8 + rand(i) * 1.1, "#fff2df");
  }
  g.restore();

  g.save();
  for (let k = 0; k < 7; k++) {
    const bx = -400 + t * (24 + (k % 3) * 4) + k * 28;
    const by = -82 + 16 * sin(k * 0.55 + t * 0.42) + rand(k + 5) * 20;
    const flap = sin(k * 1.9 + t * 4.2) * 4.4;
    const span = 6.5 + rand(k * 3) * 4.8;
    g.globalAlpha = 0.34;
    g.beginPath();
    g.moveTo(bx - span, by + flap);
    g.quadraticCurveTo(bx - span * 0.42, by - 2.2, bx, by + 1.6);
    g.quadraticCurveTo(bx + span * 0.42, by - 2.2, bx + span, by + flap);
    g.strokeStyle = "#484870";
    g.lineWidth = 1.05;
    g.stroke();
  }
  g.restore();
}

export function draw(g: C, s: State) {
  const { progress, t, energy } = s;
  const theme = s.theme ?? 0;

  const zoom = 1 + 0.02 * sin(progress * PI * 0.9);
  const panY = -4 * progress + 1.2 * sin(t * 0.4);
  const bgOpts = {
    zoom,
    panY,
    theme,
    tintStrength: 0.2,
    horizonGlowY: 8,
    vignette: 0.14,
    deferFinish: true,
  };
  drawBackdrop(g, s, bgOpts);

  const cx = -42;
  const cy = -152 + 10 * cos(progress * PI) + panY * 0.4;

  // 1) Draw celestial solar corona & delay blooms directly onto open twilight sky.
  drawSolarCoronaBehindClouds(g, s, cx, cy);

  // 2) Composite Muse's warm illuminated clouds & top-left leaves IN FRONT of the corona.
  drawCloudOcclusion(
    g,
    {
      tag: "corona-cloud-matte",
      yMin: -360,
      yMax: 40,
      alphaFn: (r, _gr, b, luma, sx, sy) => {
        // Dark overhanging top-left tree canopy is 100% foreground.
        if (sx < -360 && luma < 64) return 1;
        // Distant mountains near bottom of sky strip.
        if (sy > -35) return 0.92;
        // Warm sunset clouds & bright sunlit edges (r >= b - 10 or high luminance cloud wisps).
        const warmth = r - b;
        const warmCloud = Math.max(0, Math.min(1, (warmth + 8) / 24));
        const brightCloud = Math.max(0, Math.min(1, (luma - 146) / 36));
        return Math.max(warmCloud * 0.92, brightCloud * 0.85);
      },
    },
    { zoom, panY },
  );

  // Subtle sunlit coral kiss on upper cumulus puffs responding to music energy.
  g.save();
  g.globalCompositeOperation = "screen";
  g.globalAlpha = 0.055 + energy * 0.075;
  for (const [rx, ry, rw] of [
    [-385, -145, 220],
    [470, -165, 240],
  ] as const) {
    const cg = g.createRadialGradient(rx, ry, 12, rx, ry, rw);
    cg.addColorStop(0, "#ffd4a6");
    cg.addColorStop(1, "#ffd4a600");
    g.fillStyle = cg;
    g.fillRect(rx - rw, ry - rw, rw * 2, rw * 2);
  }
  g.restore();

  // 3) Animate lakes, wet street reflections, valley mist, and wind-swayed foreground greenery.
  animateLakesAndWetStreet(g, s, cx, { zoom, panY });

  // 4) Unified color palette grade + gentle framing over the composed scene.
  applyBackdropFinish(g, s, bgOpts);
  grain(g, 0.01);
}
