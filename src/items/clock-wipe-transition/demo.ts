/* 時計ワイプ(針のように掃く): 場面 A(柱の部屋)と場面 B(台座の部屋)を往復する。
   on は「針の境界を回して掃く」、off は同じ時刻にカットで切り替える。遷移は 2.0〜4.0s と 7.0〜9.0s、入れ替えは真ん中の 3.0s / 8.0s。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyScreenMask, transitionAt } from "./three";
import type { Demo, Stage } from "../../demos/types";

/** 場面 A: 柱の部屋。青緑の壁・印・マネキン */
function buildSceneA(S: Stage): THREE.Group {
  const g = new THREE.Group();
  // 背景の壁も場面の一部にして、扇形の境界が背景の上でも読めるようにする
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), S.mat.matte("#1e2e30"));
  wall.position.set(0, 2.2, -3.4);
  wall.receiveShadow = true;
  g.add(wall, S.props.figure("teal"), S.props.mark(0.55, "teal"));
  for (let k = 0; k < 5; k++) {
    const a = (k / 4 - 0.5) * 1.9;
    const c = S.props.column(3.0, 0.19);
    c.position.set(Math.sin(a) * 3.1, 0, -Math.cos(a) * 2.4 - 0.4);
    g.add(c);
  }
  const step = S.props.block(1.6, 0.18, 0.7, S.mat.matte("graphite"));
  step.position.set(-1.5, 0, 0.7);
  g.add(step);
  return g;
}

/** 場面 B: 台座の部屋。琥珀の壁と印、ずれた位置のマネキン */
function buildSceneB(S: Stage): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), S.mat.matte("#33261a"));
  wall.position.set(0, 2.2, -3.4);
  wall.receiveShadow = true;
  g.add(wall);
  const fig = S.props.figure("bone");
  fig.position.x = 0.55;
  fig.rotation.y = -0.55;
  const mark = S.props.mark(0.5, "amber");
  mark.position.x = 0.55;
  const ped = S.props.pedestal(0.62, 0.55, "amber");
  ped.position.set(1.5, 0, -0.5);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), S.mat.ceramic("amber"));
  orb.position.set(1.5, 1.0, -0.5);
  orb.castShadow = true;
  const block1 = S.props.block(0.8, 1.5, 0.8, S.mat.ceramic("stone"));
  block1.position.set(-1.85, 0, -1.1);
  const block2 = S.props.block(0.55, 0.9, 0.55, S.mat.matte("graphite"));
  block2.position.set(-2.35, 0, -0.25);
  g.add(fig, mark, ped, orb, block1, block2);
  return g;
}

const demo: Demo = {
  id: "clock-wipe-transition",
  still: 2.88,
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 50,
      focus: new THREE.Vector3(0, 0.9, 0),
    });

    const roomA = buildSceneA(S);
    const roomB = buildSceneB(S);
    S.scene.add(roomA, roomB);
    const maskA = applyScreenMask(roomA, "#ffb056");
    const maskB = applyScreenMask(roomB, "#ffb056");
    S.camera.fov = 38;
    return {
      update(t, on) {
        const st = transitionAt(t);
        const aspect = S.camera.aspect;
        if (on && st.dir !== 0) {
          roomA.visible = true;
          roomB.visible = true;
          const incomingB = st.dir === 1;
          maskB.set(st.pe, true, aspect, !incomingB);
          maskA.set(st.pe, true, aspect, incomingB);
          (incomingB ? roomB : roomA).traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = false; });
          (incomingB ? roomA : roomB).traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
        } else {
          roomA.visible = !st.sceneB;
          roomB.visible = st.sceneB;
          maskA.set(1, false, aspect);
          maskB.set(1, false, aspect);
          roomA.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
          roomB.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
        }
        const sway = Math.sin((2 * Math.PI * t) / 10);
        S.camera.position.set(2.7 + 0.2 * sway, 1.9, 5.4);
        S.target.set(0, 1.05, 0);
      },
      hud(t, on) {
        const st = transitionAt(t);
        return {
          tag: on ? "針の境界を回して掃く" : "カットで切り替える",
          lines: [
            `場面 ${st.sceneB ? "B 台座の部屋" : "A 柱の部屋"} · 入れ替え 3.0s / 8.0s`,
            on ? (st.dir === 0 ? (st.sceneB ? "B 保持" : "A 保持") : `進行 ${fmt.pct(st.pe)}`) : "境界なし",
          ],
        };
      },
      backstage: {
        position: new THREE.Vector3(-7, 5.5, 8),
        target: new THREE.Vector3(0, 1, 0),
      },
    };
  },
};
export default demo;
