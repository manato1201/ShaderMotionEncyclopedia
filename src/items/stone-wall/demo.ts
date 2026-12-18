/* 石材の壁。ランタンと植木鉢の後ろに石積みの壁が立ち、光の帯が横切る。
   比較の off は「平らなコンクリート壁」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { STONE_WALL_LOOP, createStoneWallMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "stone-wall",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -38, keyElevation: 44, env: 0.22, focus: new THREE.Vector3(0, 1.3, -0.6) });
    const wallMat = studio.bind(createStoneWallMaterial());
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.0, 0.4), wallMat);
    wall.position.set(0, 1.5, -1.1);
    wall.castShadow = true;
    wall.receiveShadow = true;
    S.scene.add(wall);
    // 壁の天端の笠石と土台
    const cap = S.props.block(5.0, 0.18, 0.55, S.mat.ceramic("stone"));
    cap.position.set(0, 3.0, -1.1);
    S.scene.add(cap);
    // ランタン(吊り下げ)
    const lantern = new THREE.Group();
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.34, 6, 1, true), S.mat.metal("graphite"));
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), S.mat.glow("#ffb056", 3.2));
    flame.scale.y = 1.5;
    const lanternTop = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.14, 6), S.mat.metal("graphite"));
    lanternTop.position.y = 0.24;
    lantern.add(cage, flame, lanternTop);
    lantern.position.set(-1.55, 1.85, -0.55);
    S.scene.add(lantern);
    const lanternLight = new THREE.PointLight("#ffb056", 7, 5, 1.8);
    lanternLight.position.copy(lantern.position);
    S.scene.add(lanternLight);
    // 植木鉢と葉
    for (const x of [1.5, 2.05]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.15, 0.34, 24), S.mat.matte("#9a5a3c"));
      pot.position.set(x, 0.17, -0.45);
      pot.castShadow = true;
      S.scene.add(pot);
      for (let i = 0; i < 6; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.55, 8), S.mat.matte("#3d6b35"));
        const a = (i / 6) * Math.PI * 2;
        leaf.position.set(x + Math.cos(a) * 0.09, 0.58, -0.45 + Math.sin(a) * 0.09);
        leaf.rotation.set(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55);
        S.scene.add(leaf);
      }
    }
    // 転がった石
    for (const [x, z, s] of [[-0.7, -0.25, 0.22], [0.55, -0.1, 0.16]] as const) {
      const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), S.mat.matte("#6a6e72"));
      rock.position.set(x, s * 0.55, z);
      rock.scale.y = 0.7;
      rock.castShadow = true;
      S.scene.add(rock);
    }
    S.camera.fov = 37;
    S.camera.position.set(0.6, 1.75, 4.4);
    S.target.set(0, 1.45, -0.8);
    const u = wallMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const ang = (t / STONE_WALL_LOOP) * Math.PI * 2;
        lantern.rotation.z = Math.sin(ang * 2) * 0.05;
        lanternLight.intensity = 7 * (0.9 + 0.1 * Math.sin(ang * 5));
      },
      hud(t, on) {
        return {
          tag: on ? "石を積んだ壁" : "平らなコンクリート壁",
          lines: [
            `t ${fmt.sec(t % STONE_WALL_LOOP)} / ${STONE_WALL_LOOP}s`,
            on ? `moss ${fmt.pct(u.uMossAmt!.value)} · relief ${fmt.num(u.uReliefAmt!.value)} · 石 6段` : "目地も苔も凹凸もなし",
          ],
        };
      },
      select: [wall],
      uniforms: [
        { key: "uMossAmt", label: "苔の量", min: 0, max: 1, step: 0.05, value: 0.55, digits: 2, apply: (v) => (u.uMossAmt!.value = v) },
        { key: "uReliefAmt", label: "凹凸の強さ", min: 0, max: 1.5, step: 0.05, value: 0.8, digits: 2, apply: (v) => (u.uReliefAmt!.value = v) },
      ],
    };
  },
};
export default demo;
