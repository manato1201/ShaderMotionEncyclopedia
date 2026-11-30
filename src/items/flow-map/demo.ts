/* フローマップ。台座を囲む浅い水盤の水面が、台座の周りを回りながら少し外へ広がる流れで運ばれる。
   比較の off は「全体を一方向にスクロール」、on は「流れの向きの図でずらす(2 層を混ぜて伸びを隠す)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  createFlowMaterial,
  makeDetailTexture,
  makeFlowTexture,
} from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const R = 2.2; // 水面の半径

const demo: Demo = {
  id: "flow-map",
  still: 1.1,
  setup(S) {
    const studio = S.studio({
      keyAzimuth: -30,
      keyElevation: 50,
      focus: new THREE.Vector3(0, 0.3, 0),
    });
    const flowTex = S.track(makeFlowTexture(R, 64));
    const detailTex = S.track(makeDetailTexture(128));
    const mat = studio.bind(
      S.track(createFlowMaterial(flowTex, detailTex, LOOP)),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // 水盤: 底・縁の壁・縁の輪
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(R + 0.1, 96),
      S.mat.matte("ink"),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.01;
    floor.receiveShadow = true;
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(R + 0.12, R + 0.16, 0.26, 128, 1, true),
      S.mat.matte("graphite"),
    );
    wall.position.y = 0.13;
    wall.material.side = THREE.DoubleSide;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(R + 0.14, 0.035, 12, 160),
      S.mat.ceramic("stone"),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.26;
    rim.castShadow = true;
    const water = new THREE.Mesh(new THREE.CircleGeometry(R + 0.12, 128), mat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.17;
    S.scene.add(floor, wall, rim, water);

    // 中央の台座と球
    const ped = S.props.pedestal(0.55, 0.62, "teal");
    const top = ped.userData.top as number;
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 64, 48),
      S.mat.ceramic("bone"),
    );
    ball.position.y = top + 0.28;
    ball.castShadow = true;
    S.scene.add(ped, ball);

    S.camera.fov = 34;
    S.camera.position.set(0.6, 3.6, 4.6);
    S.target.set(0, 0.25, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uFlowOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        const p0 = (t / u.uCycle!.value) % 1;
        return {
          tag: on
            ? "流れの図の向きへずらす(2 層を交互に)"
            : "全体を一方向にスクロール",
          lines: [
            on
              ? `phase ${fmt.num(p0)} / ${fmt.num((p0 + 0.5) % 1)} · w0 ${fmt.num(1 - Math.abs(1 - 2 * p0))}`
              : `scroll ${fmt.num((t / LOOP) % 1)} 枚`,
            on
              ? `cycle ${fmt.sec(u.uCycle!.value)} · strength ${fmt.num(u.uStrength!.value)}`
              : `${LOOP}s で模様 1 枚ぶん`,
          ],
        };
      },
      select: [ball],
      uniforms: [
        {
          key: "uStrength",
          label: "ずらす量",
          min: 0,
          max: 1.5,
          step: 0.05,
          value: 0.6,
          digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
        {
          key: "uCycle",
          label: "位相の周期(秒)",
          min: 0.75,
          max: 3,
          step: 0.75,
          value: 1.5,
          digits: 2,
          apply: (v) => (u.uCycle!.value = v),
        },
        {
          key: "uShowFlow",
          label: "流れの図を見る",
          min: 0,
          max: 1,
          step: 0.01,
          value: 0,
          digits: 2,
          apply: (v) => (u.uShowFlow!.value = v),
        },
      ],
    };
  },
};
export default demo;
