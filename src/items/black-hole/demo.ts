/* ブラックホール。星空の板の前で降着円盤が回り、右手前に小さな惑星が浮かぶ。
   比較の off は「ただの星空」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { BLACK_HOLE_LOOP, createBlackHoleMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "black-hole",
  still: 2.5,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -40, keyElevation: 35, keyIntensity: 1.4, env: 0.12, fogNear: 9, fogFar: 30, focus: new THREE.Vector3(0, 1.7, -1) });
    const skyMat = studio.bind(createBlackHoleMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.7), skyMat);
    plate.position.set(0, 1.9, -2.8);
    S.scene.add(plate);
    // 手前の惑星と岩の影(大きさの目安)
    const planet = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), S.mat.ceramic("#7a6a9a"));
    planet.position.set(2.15, 0.75, -0.6);
    planet.castShadow = true;
    const planetRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 10, 72), S.mat.matte("#b8a888"));
    planetRing.position.copy(planet.position);
    planetRing.rotation.x = Math.PI / 2.4;
    S.scene.add(planet, planetRing);
    const rockMat = S.mat.matte("ink");
    for (const [x, y, z, s] of [[-2.6, 0.05, -1.2, 0.55], [-1.9, 0.0, -0.7, 0.38], [2.9, 0.02, -1.5, 0.7]] as const) {
      const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), rockMat);
      rock.position.set(x, y, z);
      rock.scale.y = 0.55;
      rock.rotation.y = x * 1.7;
      S.scene.add(rock);
    }
    S.camera.fov = 36;
    S.camera.position.set(0, 1.85, 4.4);
    S.target.set(0, 1.85, -1.5);
    const u = skyMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        planet.rotation.y = (t / BLACK_HOLE_LOOP) * Math.PI * 2;
      },
      hud(t, on) {
        return {
          tag: on ? "円盤をまとったブラックホール" : "ただの星空",
          lines: [
            `t ${fmt.sec(t % BLACK_HOLE_LOOP)} / ${BLACK_HOLE_LOOP}s`,
            on ? `diskGlow ${fmt.num(u.uDiskGlow!.value, 1)} · holeRadius ${fmt.num(u.uHoleRadius!.value)} · 円盤 2周/loop` : "円盤も黒い円もなし",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uDiskGlow", label: "円盤の明るさ", min: 0, max: 3, step: 0.1, value: 1.5, digits: 1, apply: (v) => (u.uDiskGlow!.value = v) },
        { key: "uHoleRadius", label: "黒い円の半径", min: 0.08, max: 0.28, step: 0.01, value: 0.16, digits: 2, apply: (v) => (u.uHoleRadius!.value = v) },
      ],
    };
  },
};
export default demo;
