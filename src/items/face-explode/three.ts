// 面ごとに分解(Three.js)
// 面ごとの法線を属性 aFaceNormal に入れたジオメトリと、GLSL タブのソースを使う。
import * as THREE from "three";
import source from "../../../shaders/face-explode.glsl?raw";
import { splitStages } from "../../kit/glsl";

const BASE = "#e4dfd6";
const ACCENT = "#ffb056";

/** 面ごとに頂点を分け、三角形ごとの法線を aFaceNormal に入れた正二十面体 */
export function createFaceExplodeGeometry(radius = 0.58, detail = 2): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail).toNonIndexed();
  const pos = geo.getAttribute("position");
  const normals = new Float32Array(pos.count * 3);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    n.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a)).normalize();
    for (let k = 0; k < 3; k++) {
      normals[(i + k) * 3] = n.x;
      normals[(i + k) * 3 + 1] = n.y;
      normals[(i + k) * 3 + 2] = n.z;
    }
  }
  geo.setAttribute("aFaceNormal", new THREE.BufferAttribute(normals, 3));
  return geo;
}

export function createFaceExplodeMaterial(
  opts: { base?: THREE.ColorRepresentation; accent?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uExplode: { value: 0 },
      uDist: { value: 0.3 },
      uBaseColor: { value: new THREE.Color(opts.base ?? BASE) },
      uAccentColor: { value: new THREE.Color(opts.accent ?? ACCENT) },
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

/** 時間 t(秒)→ 進み具合。ある(0.8s)→ 変わる(2s)→ 変わり切る(0.8s)→ 戻る(1.8s)→ ある(0.6s)= 6 秒で 1 周 */
export function progressAt(t: number): number {
  const s = (a: number, b: number, x: number) => {
    const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const x = ((t % 6) + 6) % 6;
  return x < 3.6 ? s(0.8, 2.8, x) : 1 - s(3.6, 5.4, x);
}
