/* 押し込みズーム(寄って替わる): 場面 A(柱の部屋)と場面 B(台座の部屋)を往復する。
   on は「一気に寄って入れ替え、引き戻す」、off は同じ時刻にカットで切り替える。遷移は 2.0〜4.0s と 7.0〜9.0s、入れ替えは真ん中の 3.0s / 8.0s。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pushZoomPose, transitionAt } from "./three";
import type { Demo, Stage } from "../../demos/types";

/** 場面 A: 柱の部屋。青緑の印とマネキン */
function buildSceneA(S: Stage): THREE.Group {
  const g = new THREE.Group();
  g.add(S.props.figure("bone"), S.props.mark(0.55, "teal"));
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

/** 場面 B: 台座の部屋。琥珀の印と、ずれた位置のマネキン */
function buildSceneB(S: Stage): THREE.Group {
  const g = new THREE.Group();
  const fig = S.props.figure("bone");
  fig.position.x = 0.55;
  fig.rotation.y = -0.55;
  const mark = S.props.mark(0.5, "amber");
  mark.position.x = 0.55;
  const ped = S.props.pedestal(0.62, 0.55, "amber");
  ped.position.set(-1.35, 0, -0.5);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), S.mat.ceramic("amber"));
  orb.position.set(-1.35, 1.0, -0.5);
  orb.castShadow = true;
  const block1 = S.props.block(0.8, 1.5, 0.8, S.mat.ceramic("stone"));
  block1.position.set(1.85, 0, -1.1);
  const block2 = S.props.block(0.55, 0.9, 0.55, S.mat.matte("graphite"));
  block2.position.set(2.35, 0, -0.25);
  g.add(fig, mark, ped, orb, block1, block2);
  return g;
}

const demo: Demo = {
  id: "push-zoom-transition",
  still: 2.8,
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 50,
      focus: new THREE.Vector3(0, 0.9, 0),
    });

    const roomA = buildSceneA(S);
    const roomB = buildSceneB(S);
    S.scene.add(roomA, roomB);
    return {
      update(t, on) {
        const st = transitionAt(t);
        roomA.visible = !st.sceneB;
        roomB.visible = st.sceneB;
        const pose = pushZoomPose(on && st.dir !== 0 ? st.p : 0);
        S.camera.position.copy(pose.position);
        S.target.copy(pose.target);
        S.camera.fov = pose.fov;
      },
      hud(t, on) {
        const st = transitionAt(t);
        return {
          tag: on ? "一気に寄って入れ替え、引き戻す" : "カットで切り替える",
          lines: [
            `場面 ${st.sceneB ? "B 台座の部屋" : "A 柱の部屋"} · 入れ替え 3.0s / 8.0s`,
            on ? `カメラ z ${fmt.num(pushZoomPose(st.p).dist)} · 画角 ${fmt.deg(S.camera.fov)}` : "寄りなし",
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
