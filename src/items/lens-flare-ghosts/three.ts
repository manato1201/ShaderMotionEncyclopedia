// レンズフレアのゴースト像列(Three.js)
// 夕日の風景。強い光源はレンズ内部で反射を繰り返し、光源と画面中心を結ぶ
// 直線上に絞り形の小さな像(ゴースト)の列を作る。太陽が動くと列も連動する。
// off は光源だけが見える素の絵。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 10;
export const GHOSTS = 7;
export type FlareState = { sunX: number; sunY: number; ghosts: number };
export function flareState(t: number, on: boolean): FlareState {
  const ph = phase(t, LOOP);
  return {
    sunX: Math.sin(ph * TAU) * 2.3,
    sunY: 2.75 + Math.cos(ph * TAU) * 0.45,
    ghosts: on ? GHOSTS : 0,
  };
}

function skyTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#2c3e63");
  grad.addColorStop(0.55, "#7a5a7a");
  grad.addColorStop(0.82, "#e07a4a");
  grad.addColorStop(1, "#f2a65a");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function apertureTexture(color: string): THREE.CanvasTexture {
  const n = 128;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  g.translate(n / 2, n / 2);
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.PI / 6;
    const x = Math.cos(a) * n * 0.44, y = Math.sin(a) * n * 0.44;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, n / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function glowTexture(): THREE.CanvasTexture {
  const n = 256;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  grad.addColorStop(0, "rgba(255,240,210,1)");
  grad.addColorStop(0.25, "rgba(255,190,110,0.55)");
  grad.addColorStop(1, "rgba(255,140,60,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, n, n);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSunsetFlare() {
  const group = new THREE.Group();
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(17, 8),
    new THREE.MeshBasicMaterial({ map: skyTexture() }),
  );
  sky.position.set(0, 2.6, -6.5);
  group.add(sky);

  // 山のシルエット 2 重
  const ridge = (pts: [number, number][], color: string, z: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(-8.5, -0.5);
    pts.forEach(([x, y]) => shape.lineTo(x, y));
    shape.lineTo(8.5, -0.5);
    shape.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape),
      new THREE.MeshBasicMaterial({ color }));
    m.position.z = z;
    return m;
  };
  group.add(ridge([[-5, 1.5], [-2.6, 2.3], [-0.4, 1.4], [1.8, 2.5], [4.2, 1.6], [6.5, 2.1]], "#4a3a5e", -5.6));
  group.add(ridge([[-6, 0.7], [-3.4, 1.35], [-1, 0.6], [1.4, 1.25], [3.8, 0.65], [6.2, 1.1]], "#241c33", -4.6));

  const sun = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
  }));
  sun.scale.setScalar(2.3);
  group.add(sun);
  const sunCore = new THREE.Mesh(
    new THREE.CircleGeometry(0.3, 40),
    new THREE.MeshBasicMaterial({ color: "#fff3d6" }),
  );
  group.add(sunCore);

  // ゴースト像: 光源→中心→反対側の直線上
  const ghostCols = ["rgba(120,200,255,0.5)", "rgba(255,170,90,0.45)", "rgba(160,255,190,0.4)",
    "rgba(255,120,160,0.42)", "rgba(140,160,255,0.5)", "rgba(255,220,130,0.4)", "rgba(120,230,230,0.45)"];
  const ghostK = [0.45, 0.8, 1.15, 1.55, 1.95, 2.4, 2.9]; // 中心から反対側への倍率
  const ghostSize = [0.55, 0.34, 0.8, 0.42, 0.62, 0.3, 0.95];
  const ghosts = ghostCols.map((col, i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: apertureTexture(col), blending: THREE.AdditiveBlending,
      depthWrite: false, transparent: true, opacity: 0,
    }));
    sp.scale.setScalar(ghostSize[i]!);
    group.add(sp);
    return sp;
  });
  // 横方向のアナモルフィックな筋
  const streak = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false,
    transparent: true, opacity: 0, color: new THREE.Color("#7ab8ff"),
  }));
  streak.scale.set(5.2, 0.16, 1);
  group.add(streak);

  const center = new THREE.Vector2(0, 1.7);
  return {
    group,
    update(t: number, on: boolean) {
      const s = flareState(t, on);
      sun.position.set(s.sunX, s.sunY, -4.2);
      sunCore.position.set(s.sunX, s.sunY, -4.25);
      streak.position.set(s.sunX, s.sunY, -4.1);
      (streak.material as THREE.SpriteMaterial).opacity = on ? 0.5 : 0;
      ghosts.forEach((sp, i) => {
        const k = ghostK[i]!;
        sp.position.set(
          center.x + (center.x - s.sunX) * k * 0.62,
          center.y + (center.y - s.sunY) * k * 0.62,
          -4.1,
        );
        (sp.material as THREE.SpriteMaterial).opacity = on ? 0.85 : 0;
      });
    },
  };
}
