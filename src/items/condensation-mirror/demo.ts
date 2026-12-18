/* 鏡の結露。洗面台の鏡に曇りと水滴がつき、拭き跡の帯が左右へ動く。
   比較の off は「拭きたての鏡」(映り込みがはっきり見える)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { CONDENSATION_MIRROR_LOOP, createCondensationMirrorMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "condensation-mirror",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -30, keyElevation: 45, env: 0.25, focus: new THREE.Vector3(0, 1.5, 0) });
    // 鏡(主役)と木の枠
    const mirrorMat = studio.bind(createCondensationMirrorMaterial());
    const mirror = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.9), mirrorMat);
    mirror.position.set(0, 1.75, -0.55);
    S.scene.add(mirror);
    const frameMat = S.mat.matte("#6b4a33");
    for (const [x, y, w, h] of [[0, 2.74, 2.78, 0.09], [0, 0.76, 2.78, 0.09], [-1.35, 1.75, 0.09, 2.05], [1.35, 1.75, 0.09, 2.05]] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), frameMat);
      bar.position.set(x, y, -0.53);
      bar.castShadow = true;
      S.scene.add(bar);
    }
    // 洗面台と蛇口とコップ
    const counter = S.props.block(3.0, 0.78, 0.95, S.mat.ceramic("bone"));
    counter.position.set(0, 0, -0.1);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.16, 40), S.mat.ceramic("#dfe7ea"));
    basin.position.set(0, 0.80, -0.05);
    const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 16), S.mat.chrome());
    faucetBase.position.set(0, 0.95, -0.42);
    const faucetArm = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 12, 32, Math.PI), S.mat.chrome());
    faucetArm.position.set(0, 1.12, -0.25);
    faucetArm.rotation.y = Math.PI / 2;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.16, 24), S.mat.plastic("teal"));
    cup.position.set(0.95, 0.86, -0.15);
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.30, 20), S.mat.plastic("amber"));
    bottle.position.set(-1.0, 0.93, -0.2);
    for (const m of [basin, faucetBase, faucetArm, cup, bottle]) { m.castShadow = true; S.scene.add(m); }
    S.scene.add(counter);
    // 壁
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), S.mat.matte("#3d4a4c"));
    wall.position.set(0, 2.0, -0.62);
    wall.receiveShadow = true;
    S.scene.add(wall);

    S.camera.fov = 36;
    S.camera.position.set(0.7, 1.85, 4.3);
    S.target.set(0, 1.55, -0.4);
    const u = mirrorMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        const ph = ((t % CONDENSATION_MIRROR_LOOP) + CONDENSATION_MIRROR_LOOP) % CONDENSATION_MIRROR_LOOP / CONDENSATION_MIRROR_LOOP;
        const wipeX = 0.5 + 0.34 * Math.sin(ph * TAU);
        return {
          tag: on ? "曇って水滴のついた鏡" : "拭きたての鏡",
          lines: [
            `t ${fmt.sec(t % CONDENSATION_MIRROR_LOOP)} / ${CONDENSATION_MIRROR_LOOP}s`,
            on ? `fog ${fmt.pct(u.uFogAmt!.value)} · drops ${fmt.pct(u.uDropAmt!.value)} · 拭き跡 x ${fmt.num(wipeX)}` : "fog 0% · 映り込みがはっきり",
          ],
        };
      },
      select: [mirror],
      uniforms: [
        { key: "uFogAmt", label: "曇りの濃さ", min: 0, max: 1, step: 0.05, value: 0.85, digits: 2, apply: (v) => (u.uFogAmt!.value = v) },
        { key: "uDropAmt", label: "水滴の多さ", min: 0, max: 1, step: 0.05, value: 0.7, digits: 2, apply: (v) => (u.uDropAmt!.value = v) },
      ],
    };
  },
};
export default demo;
