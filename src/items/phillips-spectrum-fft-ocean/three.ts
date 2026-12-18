/* FFT海洋の波面(Three.js)
   PhillipsスペクトルP(k)で波数成分の振幅を決め、逆変換の和で波面を作るFFT海洋の芯。成分ごとの振幅が風速・風向で決まる。
   update(t, on) の t は秒、on=false が比較の off。ループ 10s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type PhillipsSpectrumFftOcean = { group: THREE.Group; update(t: number, on: boolean): void };

export function createPhillipsSpectrumFftOcean(): PhillipsSpectrumFftOcean {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(4.4, 3.0, 72, 48);
  const base = (geo.attributes.position as THREE.BufferAttribute).array.slice();
  const sea = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: "#1d6f8e", roughness: 0.35, flatShading: true }));
  sea.rotation.x = -Math.PI / 2;
  group.add(sea);
  // PhillipsスペクトルP(k)で成分ごとの振幅を決める
  const comps: { kx: number; ky: number; amp: number; cycles: number; phase0: number }[] = [];
  const wind = new THREE.Vector2(1, 0.35).normalize();
  const L = 14 * 14 / 9.8;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 18; i++) {
    const ang = rand() * TAU; const kMag = 0.4 + rand() * 3.2;
    const k = new THREE.Vector2(Math.cos(ang), Math.sin(ang)).multiplyScalar(kMag);
    const align = k.clone().normalize().dot(wind);
    const spectrum = Math.exp(-1 / (kMag * L * 0.08)) / Math.pow(kMag, 4) * align * align;
    comps.push({ kx: k.x, ky: k.y, amp: Math.sqrt(Math.max(spectrum, 0)) * 0.5,
      cycles: Math.max(Math.floor(Math.sqrt(9.8 * kMag) * 0.55), 1), phase0: rand() * TAU });
  }
  const ampSum = comps.reduce((s, c) => s + c.amp, 0) || 1;
  return { group, update(t, on) {
    const ph = phase(t);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const x = base[v * 3]!; const y = base[v * 3 + 1]!;
      let h = 0;
      comps.forEach((c, i) => {
        if (on || i === 0) h += c.amp * Math.cos(c.kx * x * 2.2 + c.ky * y * 2.2 - TAU * ph * c.cycles + c.phase0);
      });
      pos.setZ(v, h / ampSum * 0.55);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  } };
}
