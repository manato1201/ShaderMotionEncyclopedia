// ねじれの変形(Three.js)
// GLSL は shaders/twist-deform.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 頂点シェーダーで曲げるので、形は高さ方向に細かく分けておく(分けないと面が平らなまま回るだけになる)。
// 角丸の四角い塔は、断面を超楕円 |x|^n + |z|^n = 1 にして輪を積み、法線も式で求める。
import * as THREE from "three";
import source from "../../../shaders/twist-deform.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createTwistMaterial(opts: {
  height: number;
  base?: THREE.ColorRepresentation;
  line?: THREE.ColorRepresentation;
}): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTwist: { value: Math.PI * 0.75 }, // 頂上で最大 135°
      uAmount: { value: 0 },
      uHeight: { value: opts.height },
      uRigid: { value: 0 },
      uBands: { value: Math.round(opts.height / 0.2) },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#e4dfd6") },
      uLineColor: { value: new THREE.Color(opts.line ?? "#9a8cff") },
      // 光と霧(舞台に合わせて差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

/**
 * 角丸の四角い塔(幅 w、高さ h)。断面は超楕円(指数 n、大きいほど角が鋭い)。
 * rings 段 × seg 点の輪を積み、上下にふたをする。原点は底の中心。
 */
export function twistTowerGeometry(
  w = 0.5,
  h = 2.4,
  rings = 96,
  seg = 96,
  n = 6,
): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const r = w / 2;
  const e = 2 / n;
  const ring: { x: number; z: number; nx: number; nz: number }[] = [];
  for (let k = 0; k < seg; k++) {
    const t = (k / seg) * Math.PI * 2;
    const c = Math.cos(t),
      s = Math.sin(t);
    const x = Math.sign(c) * Math.pow(Math.abs(c), e);
    const z = Math.sign(s) * Math.pow(Math.abs(s), e);
    // |x|^n + |z|^n の勾配が法線
    let nx = Math.sign(x) * Math.pow(Math.abs(x), n - 1);
    let nz = Math.sign(z) * Math.pow(Math.abs(z), n - 1);
    const l = Math.hypot(nx, nz) || 1;
    nx /= l;
    nz /= l;
    ring.push({ x: x * r, z: z * r, nx, nz });
  }
  // 側面
  for (let j = 0; j <= rings; j++) {
    const y = (j / rings) * h;
    for (const p of ring) {
      pos.push(p.x, y, p.z);
      nor.push(p.nx, 0, p.nz);
    }
  }
  for (let j = 0; j < rings; j++) {
    for (let k = 0; k < seg; k++) {
      const a = j * seg + k,
        b = j * seg + ((k + 1) % seg);
      const c2 = a + seg,
        d = b + seg;
      idx.push(a, c2, b, b, c2, d);
    }
  }
  // ふた(上と下)
  for (const [y, ny] of [
    [h, 1],
    [0, -1],
  ] as const) {
    const center = pos.length / 3;
    pos.push(0, y, 0);
    nor.push(0, ny, 0);
    for (const p of ring) {
      pos.push(p.x, y, p.z);
      nor.push(0, ny, 0);
    }
    for (let k = 0; k < seg; k++) {
      const a = center + 1 + k,
        b = center + 1 + ((k + 1) % seg);
      if (ny > 0) idx.push(center, b, a);
      else idx.push(center, a, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}
