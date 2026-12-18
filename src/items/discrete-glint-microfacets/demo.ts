/* 雪面・メタリック塗装の瞬き(微小面の閃き)。比較の off は「滑らかに広がる艶だけ」、on は「点状に瞬く閃きが散る」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "discrete-glint-microfacets",
  still: 1.4,   // 雪面に寄り、星型の閃光が多数散る瞬間
  setup(S) {
    S.studio({ floor: "plain", fogNear: 10, fogFar: 30, keyIntensity: 1.5, env: 0.18, focus: new THREE.Vector3(0, 0.8, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    // 雪面へ寄る低いカメラ。手前の雪丘が画面下半分を占め、閃きが大きく読める
    S.camera.fov = 40;
    S.camera.position.set(-0.3, 1.2, 3.7);
    S.target.set(0.1, 0.35, -0.8);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
