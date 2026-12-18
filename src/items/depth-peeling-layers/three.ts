// 半透明レイヤーの分解・深度ピーリング(Three.js)
// 風景を描いたガラス板 5 枚を重ねたレイヤーアート。重ねたままでは色が混ざって
// 一枚の絵に見えるが、奥行き方向へ引き離すと各層の絵柄と前後順が読める。
// これは深度ピーリング(半透明面を層ごとに分けて描く)で得られる分解そのもの。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 8;
export const LAYERS = 5;
export const GAP_MIN = 0.07;
export const GAP_MAX = 0.62;

/** 開き具合 0..1。1 ループで開いて閉じる往復 */
export const openAt = (t: number, on: boolean): number =>
  on ? 0.5 - 0.5 * Math.cos(phase(t, LOOP) * TAU) : 0;
export const gapAt = (t: number, on: boolean): number =>
  GAP_MIN + (GAP_MAX - GAP_MIN) * openAt(t, on);

function flatShape(points: [number, number][], color: string, opacity = 0.92): THREE.Mesh {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshStandardMaterial({
      color, roughness: 0.6, transparent: opacity < 1, opacity, side: THREE.DoubleSide,
    }),
  );
  return mesh;
}

function disc(r: number, color: string, x: number, y: number): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(r, 40),
    new THREE.MeshStandardMaterial({
      color: "#16181c", emissive: new THREE.Color(color), emissiveIntensity: 1.6, roughness: 0.5,
    }),
  );
  m.position.set(x, y, 0.012);
  return m;
}

export function createLayeredGlassArt() {
  const group = new THREE.Group();
  const W = 2.7, H = 1.85;
  const panelCols = ["#bfe3ea", "#a8c8e8", "#8fb8d8", "#7fa8c8", "#6f98b8"];
  const layers: THREE.Group[] = [];

  const motifs: ((g: THREE.Group) => void)[] = [
    // 最奥: 空と太陽
    (g) => { g.add(disc(0.3, "#ffb056", 0.75, 0.42)); },
    // 遠山
    (g) => g.add(flatShape([[-1.35, -0.92], [-0.7, 0.28], [-0.15, -0.25], [0.45, 0.42], [1.35, -0.92]], "#5f7fa8")),
    // 近山と雪
    (g) => {
      g.add(flatShape([[-1.35, -0.92], [-0.45, 0.05], [0.25, -0.5], [0.85, 0.18], [1.35, -0.92]], "#3f5f7a"));
      g.add(flatShape([[-0.62, -0.14], [-0.45, 0.05], [-0.28, -0.14], [-0.45, -0.24]], "#eef4f8"));
    },
    // 松の木
    (g) => {
      for (const x of [-0.95, -0.55, 0.95]) {
        const tree = flatShape(
          [[x - 0.2, -0.92], [x, -0.05], [x + 0.2, -0.92]], "#2e5f4a",
        );
        g.add(tree);
      }
    },
    // 手前: 鳥居と草
    (g) => {
      const torii = "#c94f3d";
      const post = (x: number) => {
        const p = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.95, 0.03),
          new THREE.MeshStandardMaterial({ color: torii, roughness: 0.6 }),
        );
        p.position.set(x, -0.45, 0.012);
        return p;
      };
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.1, 0.03),
        new THREE.MeshStandardMaterial({ color: torii, roughness: 0.6 }),
      );
      beam.position.set(0.1, 0.06, 0.012);
      const beam2 = beam.clone();
      beam2.scale.x = 0.82;
      beam2.position.y = -0.18;
      g.add(post(-0.32), post(0.52), beam, beam2);
      g.add(flatShape([[-1.35, -0.92], [-1.35, -0.68], [-0.6, -0.8], [0.2, -0.66], [1.35, -0.8], [1.35, -0.92]], "#3a6b4a"));
    },
  ];

  for (let i = 0; i < LAYERS; i++) {
    const layer = new THREE.Group();
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(W, H, 0.035),
      new THREE.MeshPhysicalMaterial({
        color: panelCols[i], roughness: 0.15, transparent: true, opacity: i === 0 ? 0.5 : 0.28,
      }),
    );
    panel.castShadow = true;
    layer.add(panel);
    motifs[i]!(layer);
    layer.position.y = 1.35;
    group.add(layer);
    layers.push(layer);
  }

  // 木枠(最前面に固定)
  const frameMat = new THREE.MeshStandardMaterial({ color: "#6b4a33", roughness: 0.8 });
  const mkBar = (w: number, h: number, x: number, y: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), frameMat);
    b.position.set(x, 1.35 + y, 0.1);
    b.castShadow = true;
    group.add(b);
  };
  mkBar(W + 0.16, 0.1, 0, H / 2 + 0.05);
  mkBar(W + 0.16, 0.1, 0, -H / 2 - 0.05);
  mkBar(0.1, H + 0.2, -W / 2 - 0.05, 0);
  mkBar(0.1, H + 0.2, W / 2 + 0.05, 0);

  return {
    group,
    update(t: number, on: boolean) {
      const gap = gapAt(t, on);
      const open = openAt(t, on);
      layers.forEach((layer, i) => {
        // 手前(i=4)を基準に、奥の層ほど後ろへ引き離す
        layer.position.z = -(LAYERS - 1 - i) * gap;
        layer.position.x = (i - (LAYERS - 1) / 2) * 0.14 * open;
      });
    },
  };
}
