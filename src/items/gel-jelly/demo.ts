/* ジェル。比較の off は「硬く不透明な塊」、on は「半透明でぷるぷる揺れるジェル」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { GEL_JELLY_LOOP, createGelJellyMaterial } from "./three";
import { puddingGeometry } from "../../kit/dressing";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "gel-jelly",
  still: 0.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createGelJellyMaterial());
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    mat.depthWrite = false;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.8, 0.09, 48), S.mat.ceramic("#9c968c"));
    plate.position.y = 0.32; plate.castShadow = true; plate.receiveShadow = true; S.scene.add(plate);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.3, 32), S.mat.ceramic("#9c968c"));
    stem.position.y = 0.15; S.scene.add(stem);
    const gel = new THREE.Mesh(puddingGeometry(0.88, 1.2), mat);
    gel.position.y = 0.96; gel.renderOrder = 2; S.scene.add(gel);
    // 中に閉じ込めた果物: いちご、みかんの房、ぶどう
    const red = S.mat.plastic("#d8263a"), leafGreen = S.mat.matte("#3f7d34"), seedMat = S.mat.matte("#f4d67a");
    for (const [x, y, z, tilt] of [[-0.3, 0.72, 0.26, 0.4], [0.3, 0.98, 0.05, -0.5], [0.02, 0.68, -0.32, 0.2]] as const) {
      const berry = new THREE.Group();
      const body = new THREE.Mesh(new THREE.LatheGeometry([[0.001, -0.17], [0.05, -0.14], [0.11, -0.04], [0.13, 0.05], [0.1, 0.1], [0.001, 0.11]].map(([r, h]) => new THREE.Vector2(r, h)), 32), red);
      berry.add(body);
      for (let i = 0; i < 26; i++) {
        const v = -0.1 + (i % 4) * 0.05, a = i * 2.4;
        const r = v < -0.04 ? 0.08 + (v + 0.1) : 0.125;
        const seed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), seedMat);
        seed.position.set(Math.cos(a) * r, v, Math.sin(a) * r);
        berry.add(seed);
      }
      for (let i = 0; i < 5; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 4), leafGreen);
        const a = (i / 5) * Math.PI * 2;
        leaf.position.set(Math.cos(a) * 0.05, 0.12, Math.sin(a) * 0.05);
        leaf.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3);
        berry.add(leaf);
      }
      berry.position.set(x, y, z);
      berry.rotation.z = tilt;
      S.scene.add(berry);
    }
    const orange = S.mat.plastic("#ff9a2a");
    for (const [x, y, z, turn] of [[0.34, 0.66, 0.3, 0.3], [-0.26, 1.06, 0.0, 2.4], [-0.05, 0.9, 0.42, -0.4]] as const) {
      const wedge = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.052, 12, 24, Math.PI * 1.05), orange);
      wedge.position.set(x, y, z);
      wedge.rotation.set(0.5, turn, turn * 0.6);
      wedge.scale.z = 0.7;
      S.scene.add(wedge);
    }
    const grape = S.mat.plastic("#6b3fa0");
    for (const [x, y, z] of [[0.06, 1.2, 0.16], [0.14, 0.62, -0.02], [-0.42, 0.62, -0.08]] as const) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), grape);
      g.position.set(x, y, z);
      g.scale.y = 1.2;
      S.scene.add(g);
    }
    const subject = gel;
    S.camera.fov = 36; S.camera.position.set(2.2, 1.9, 4.2); S.target.set(0, 0.85, 0);
    const extraUpdate = (_t: number, _on: boolean) => {};
    const hudLines = (t: number, on: boolean) => {
      const jig = Math.sin((t / 6) * Math.PI * 2 * 3) * 0.07 * u.uAmount!.value * (on ? 1 : 0);
      return [on ? `縦の潰れ ${fmt.pct(Math.abs(jig))} · 横の膨らみ ${fmt.pct(Math.abs(jig) * 0.7)}` : "揺れ 0 · 不透明"];
    };

    return {
      update(t, on) {
        for (const m of mats) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
        }
        extraUpdate(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "半透明でぷるぷる揺れるジェル" : "硬く不透明な塊",
          lines: [
            `t ${fmt.sec(((t % GEL_JELLY_LOOP) + GEL_JELLY_LOOP) % GEL_JELLY_LOOP)} / ${GEL_JELLY_LOOP}s`,
            ...hudLines(t, on),
          ],
        };
      },
      select: [subject],
      uniforms: [
        { key: "uAmount", label: "揺れの強さ", min: 0.0, max: 2.0, step: 0.05, value: 1.0, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms as Record<string, THREE.IUniform<number>>).uAmount!.value = v; } },
      ],
    };
  },
};
export default demo;
