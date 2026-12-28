export const pianoOnsets: number[] = [];
import { spec } from "./data";
import { step } from "./beat_detector";
import type { Voice, Pair } from "./audio_synth";
export function arrange(play: Voice, _value: number) {
  // Four responses in D major. The upper voice only reaches A5 once.
  const phrases = [
    [
      [0, 69, 1.2],
      [0.77, 74, 1.6],
      [1.47, 76, 1.1],
      [2, 78, 2.17],
      [3.52, 76, 0.8],
    ],
    [
      [0, 73, 2.51],
      [1.52, 69, 1.3],
      [2.55, 71, 1.66],
      [3.49, 73, 1],
    ],
    [
      [0, 74, 2.85],
      [1.53, 66, 1.7],
      [2.54, 69, 1.5],
      [3.28, 71, 0.95],
    ],
    [
      [0.03, 67, 2.5],
      [1.54, 66, 0.75],
      [2.03, 64, 1.6],
      [3.46, 69, 1.1],
    ],
    [
      [0, 74, 1.71],
      [0.75, 76, 1.08],
      [1.51, 78, 1.47],
      [2.02, 81, 2.18],
      [3.54, 78, 1.04],
    ],
    [
      [0, 79, 2.4],
      [1.52, 76, 1.25],
      [2, 74, 1.43],
      [3.03, 71, 1.24],
    ],
    [
      [0, 69, 1.45],
      [0.99, 74, 1.58],
      [1.78, 73, 1.36],
      [2.55, 69, 1.4],
      [3.22, 64, 0.91],
    ],
    [
      [0.03, 62, 4],
      [0.12, 66, 3.85],
      [0.22, 74, 3.61],
    ],
  ];
  if (!pianoOnsets.length)
    phrases.forEach((a, j) =>
      a.forEach(([beat]) => pianoOnsets.push(4 * j + beat)),
    );
  const chords = [
    [50, 57, 66],
    [49, 57, 64],
    [47, 54, 62],
    [43, 50, 59],
    [50, 57, 66],
    [52, 55, 62],
    [45, 52, 61],
    [50, 57, 66],
  ];
  phrases.forEach((phrase, j) => {
    const t = j * 4,
      key = spec.roots[j];
    play(0, "felt", t, key, 4.92, 0.162, -0.11, 0.43);
    play(0, "felt", t + 0.51, key + 12, 3.62, 0.085, 0.17, 0.38);
    for (const [i, k] of chords[j].entries()) {
      if (j > 0)
        play(
          1,
          "bow",
          t + 0.024 * i,
          k,
          4.7,
          (j < 2 ? 0.032 : j === 4 ? 0.083 : 0.061) * [1, 0.83, 0.68][i],
          [-0.48, 0.36, -0.15][i],
          0.56,
        );
      if (j < 7)
        play(
          0,
          "felt",
          t + 0.98 + 0.53 * i,
          k,
          2.66,
          0.078 - i * 0.011,
          (i - 1) * 0.14,
          0.28,
        );
    }
    phrase.forEach(([b, k, d], i) =>
      play(
        2,
        "felt",
        t + b,
        k,
        d + 0.77,
        (0.156 + 0.027 * cos(j + i) + (!i ? 0.032 : 0)) * (j === 7 ? 0.76 : 1),
        0.12 * Math.sin(i),
        0.34,
      ),
    );
  });
  for (let j of [8, 16, 24, 28])
    play(3, "kick", j, 26, 1.64, j === 16 ? 0.21 : 0.091);
  play(3, "swell", 12, 0, 7.6, 0.029, -0.26, 0.55);
  play(3, "ride", 16, 0, 3.31, 0.045, 0.35, 0.36);
}
const cos = Math.cos;
export function processBus(stems: Pair[], value: number) {
  if (!value) return;
  const lead = stems[2],
    dry = lead.map((x) => x.slice());
  for (let k = 1; k <= 3; k++) {
    const delay = Math.round((value * step * k) / 4),
      side = k % 2;
    for (let c = 0; c < 2; c++) {
      const gain = (c === side ? 1 : 0.38) * 0.34 ** k;
      for (let i = delay; i < lead[c].length; i++)
        lead[c][i] += gain * dry[1 - c][i - delay];
    }
  }
}
