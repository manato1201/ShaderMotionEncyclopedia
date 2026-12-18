/* 予告サイン付きのカード出現(Three.js)
   アプリ画面のようなカードの並びの中で、新着カードが入る場所にまず小さな予告
   (点滅する点と広がる輪)が出て、視線が集まってからカード本体が現れる。
   off は予告なしで同じ時刻に突然現れる。ループの頭と尻は「まだ何もない」で一致。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const LOOP = 8;
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export type Anticipation = {
  group: THREE.Group;
  /** 予告の進み 0..1 / カードの出現 0..1(HUD 用の実値) */
  state: { cue: number; reveal: number };
  update(t: number, on: boolean): void;
};

function card(w: number, h: number, body: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new RoundedBoxGeometry(w, h, 0.07, 4, 0.05),
    new THREE.MeshStandardMaterial({ color: body, roughness: 0.55 }),
  );
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  // アイコンの丸と、タイトル・本文のバー(UI の実物らしく)
  const icon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.03, 32),
    new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.55,
      roughness: 0.4,
    }),
  );
  icon.rotation.x = Math.PI / 2;
  icon.position.set(-w / 2 + 0.24, h / 2 - 0.26, 0.05);
  g.add(icon);
  const barMat = new THREE.MeshStandardMaterial({ color: "#c9ced6", roughness: 0.7 });
  const dimMat = new THREE.MeshStandardMaterial({ color: "#6d7480", roughness: 0.7 });
  const title = new THREE.Mesh(new RoundedBoxGeometry(w * 0.42, 0.07, 0.02, 2, 0.03), barMat);
  title.position.set(-w / 2 + 0.48 + w * 0.21, h / 2 - 0.26, 0.045);
  g.add(title);
  for (let i = 0; i < 2; i++) {
    const line = new THREE.Mesh(
      new RoundedBoxGeometry(w * (0.78 - i * 0.18), 0.045, 0.02, 2, 0.02),
      dimMat,
    );
    line.position.set(-w / 2 + 0.2 + (w * (0.78 - i * 0.18)) / 2, h / 2 - 0.52 - i * 0.16, 0.045);
    g.add(line);
  }
  return g;
}

export function createAnticipationCueReveal(): Anticipation {
  const group = new THREE.Group();
  const state = { cue: 0, reveal: 0 };

  // 画面の板(タブレットのような枠)
  const screen = new THREE.Mesh(
    new RoundedBoxGeometry(3.5, 2.5, 0.09, 4, 0.08),
    new THREE.MeshStandardMaterial({ color: "#191d24", roughness: 0.45, metalness: 0.25 }),
  );
  screen.position.set(0, 1.45, -0.08);
  screen.castShadow = true;
  screen.receiveShadow = true;
  group.add(screen);
  const header = new THREE.Mesh(
    new RoundedBoxGeometry(0.9, 0.09, 0.02, 2, 0.04),
    new THREE.MeshStandardMaterial({ color: "#e8ecf2", roughness: 0.6 }),
  );
  header.position.set(-1.05, 2.42, 0.0);
  group.add(header);

  // 既にあるカード 5 枚(2 列グリッド、右下が空きスロット)
  const cols = [-0.86, 0.86];
  const rows = [1.95, 1.22, 0.49];
  const palette: [string, string][] = [
    ["#232936", "#3fd8c7"],
    ["#2b2436", "#9a8cff"],
    ["#33261e", "#ffb056"],
    ["#1e2e33", "#38bdf8"],
    ["#33202a", "#ff6f61"],
  ];
  let idx = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      if (r === 2 && c === 1) continue; // 空きスロット
      const [body, accent] = palette[idx++]!;
      const cd = card(1.52, 0.62, body, accent);
      cd.position.set(cols[c]!, rows[r]!, 0.02);
      group.add(cd);
    }
  }

  // 空きスロットの薄い枠
  const slot = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 0.62, 0.02, 3, 0.05),
    new THREE.MeshStandardMaterial({
      color: "#2c333f",
      roughness: 0.8,
      transparent: true,
      opacity: 0.55,
    }),
  );
  slot.position.set(cols[1]!, rows[2]!, 0.0);
  group.add(slot);

  // 主役の新着カード
  const hero = card(1.52, 0.62, "#123a36", "#3fd8c7");
  hero.position.set(cols[1]!, rows[2]!, 0.1);
  group.add(hero);

  // 予告: 点滅する点と、スロットから広がる輪
  const dotMat = new THREE.MeshStandardMaterial({
    color: "#0c0e11",
    emissive: "#3fd8c7",
    emissiveIntensity: 3,
    roughness: 0.5,
    transparent: true,
  });
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 18), dotMat);
  dot.position.set(cols[1]!, rows[2]!, 0.14);
  group.add(dot);
  const ringMat = new THREE.MeshBasicMaterial({
    color: "#3fd8c7",
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1.0, 64), ringMat);
  ring.position.set(cols[1]!, rows[2]!, 0.12);
  group.add(ring);

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // 0.30〜0.48 予告 → 0.50〜0.62 出現 → 保持 → 0.88〜1.0 消えて頭へ戻る
      const cue = on ? smooth(0.3, 0.36, ph) * (1 - smooth(0.48, 0.54, ph)) : 0;
      const reveal = smooth(0.5, 0.62, ph) * (1 - smooth(0.88, 1.0, ph));
      state.cue = cue;
      state.reveal = reveal;

      // 予告の点は 3 回点滅し、輪はスロットの大きさまで広がって薄れる
      const blink = 0.45 + 0.55 * Math.abs(Math.sin(clamp01((ph - 0.3) / 0.2) * Math.PI * 3));
      dotMat.opacity = cue;
      dotMat.emissiveIntensity = 3.2 * blink;
      dot.scale.setScalar(0.7 + 0.5 * blink);
      dot.visible = cue > 0.01;
      const ringP = clamp01((ph - 0.32) / 0.18);
      ring.scale.set(0.12 + ringP * 0.72, 0.05 + ringP * 0.29, 1);
      ringMat.opacity = on ? 0.85 * Math.sin(ringP * Math.PI) * smooth(0.3, 0.34, ph) : 0;
      ring.visible = ringMat.opacity > 0.01;

      // カード本体: 少し下から、弾むように拡大して現れる
      const pop = reveal <= 0 ? 0 : 1 + Math.sin(clamp01(reveal) * Math.PI) * 0.06;
      hero.visible = reveal > 0.005;
      hero.scale.setScalar(Math.max(0.001, reveal * pop));
      hero.position.y = rows[2]! - (1 - reveal) * 0.16;
      hero.position.z = 0.1 + reveal * 0.05;
      slot.visible = reveal < 0.6;
    },
  };
}
