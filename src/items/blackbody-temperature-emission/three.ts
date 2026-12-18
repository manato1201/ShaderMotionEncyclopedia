// 熱した金属の温度色・黒体放射(Three.js)
// 鍛冶場で熱する鉄の棒。温度場 T(x,t) を黒体放射の近似色へ変換するので、
// 熱い芯は白く、冷めた端は赤く暗くなる。明るさは T^4 に比例させる。
// off は温度と無関係に手付けした固定のグラデーション(冷めても色が残る)。
import * as THREE from "three";
import { TAU, clamp, phase, rng } from "../../kit/math";

export const LOOP = 4;
export const T_MIN = 850;
export const T_MAX = 2850;

/** 棒の中心温度。1 ループで熱して冷める往復(頭と尻が一致) */
export function peakTemp(t: number): number {
  const c = 0.5 - 0.5 * Math.cos(phase(t, LOOP) * TAU);
  return T_MIN + (T_MAX - T_MIN) * c;
}

/** 黒体放射の色の近似(Tanner Helland の式)。戻り値は sRGB 0..1 */
export function blackbodyColor(kelvin: number): THREE.Color {
  const t = clamp(kelvin, 1000, 12000) / 100;
  const r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.133);
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  const c = (v: number) => clamp(v / 255);
  return new THREE.Color().setRGB(c(r), c(g), c(b), THREE.SRGBColorSpace);
}

export type ForgeState = { tempK: number; radiance: number; hex: string };
export function forgeState(t: number): ForgeState {
  const tempK = peakTemp(t);
  return {
    tempK,
    radiance: Math.pow(tempK / T_MAX, 4),
    hex: `#${blackbodyColor(tempK).getHexString(THREE.SRGBColorSpace)}`,
  };
}

export function createForge() {
  const group = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.55, metalness: 0.7 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: "#4a4d52", roughness: 0.95 });

  // 炉床とアーチ
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 1.7), stoneMat);
  hearth.position.y = 0.25;
  hearth.castShadow = hearth.receiveShadow = true;
  group.add(hearth);
  for (const x of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.9, 1.2), stoneMat);
    post.position.set(x, 1.4, -0.35);
    post.castShadow = post.receiveShadow = true;
    group.add(post);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.45, 1.2), stoneMat);
  lintel.position.set(0, 2.5, -0.35);
  lintel.castShadow = true;
  group.add(lintel);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 0.2), ironMat);
  back.position.set(0, 1.4, -0.95);
  group.add(back);

  // 炭火
  const rand = rng(23);
  const coalMat = new THREE.MeshStandardMaterial({
    color: "#1a1512", roughness: 1, emissive: new THREE.Color("#ff5a1f"), emissiveIntensity: 0.6,
  });
  for (let i = 0; i < 46; i++) {
    const coal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09 + rand() * 0.09, 0), coalMat);
    coal.position.set((rand() - 0.5) * 2.3, 0.52 + rand() * 0.16, -0.35 + (rand() - 0.5) * 0.8);
    coal.rotation.set(rand() * TAU, rand() * TAU, rand() * TAU);
    group.add(coal);
  }

  // 熱する鉄の棒(頂点色で温度分布を持つ)
  const barGeo = new THREE.CylinderGeometry(0.085, 0.085, 3.1, 20, 64);
  barGeo.rotateZ(Math.PI / 2);
  const pos = barGeo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  barGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const bar = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ vertexColors: true }));
  bar.position.set(0, 0.92, -0.1);
  group.add(bar);
  // 火ばさみ側の冷えた柄
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 14), ironMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(1.95, 0.92, -0.1);
  group.add(handle);

  const fireLight = new THREE.PointLight("#ff7a33", 10, 0, 2);
  fireLight.position.set(0, 1.1, 0.3);
  group.add(fireLight);

  const painted = ["#7a1a08", "#c93a10", "#ff7a26", "#ffc46b", "#fff3d6"].map((h) => new THREE.Color(h));
  return {
    group,
    update(t: number, on: boolean) {
      const peak = peakTemp(t);
      const colAttr = barGeo.getAttribute("color") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) / 3.1 + 0.5; // 0..1
        // 中心が最も熱く、両端へ冷める温度場
        const profile = Math.exp(-Math.pow((u - 0.46) / 0.3, 2));
        const temp = 620 + (peak - 620) * profile;
        let c: THREE.Color;
        if (on) {
          const glow = 0.25 + 2.6 * Math.pow(temp / T_MAX, 4);
          c = blackbodyColor(temp).multiplyScalar(glow);
        } else {
          // 手付け: 位置だけで決まる固定の塗り分け。温度が下がっても変わらない
          const band = clamp(u * 1.15 - 0.05) * (painted.length - 1);
          const lo = Math.floor(band);
          c = painted[lo]!.clone().lerp(painted[Math.min(lo + 1, painted.length - 1)]!, band - lo)
            .multiplyScalar(1.5);
        }
        colAttr.setXYZ(i, c.r, c.g, c.b);
      }
      colAttr.needsUpdate = true;
      const rad = Math.pow(peak / T_MAX, 4);
      coalMat.emissiveIntensity = on ? 0.25 + 2.2 * rad : 1.1;
      fireLight.intensity = on ? 3 + 26 * rad : 14;
      fireLight.color.copy(on ? blackbodyColor(peak) : new THREE.Color("#ff7a33"));
    },
  };
}
