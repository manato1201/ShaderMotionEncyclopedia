/* 振り向きの順序(視線→頭→体幹)。光の蝶を追う胸像で、on は瞳が先に動き
   頭と体幹が遅れてついてくる自然な振り向きになる。
   off は全身が同時に回る機械的な動き。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createGazeBust, gazeState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "gaze-head-trunk-sequence",
  still: 0.15,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.3, 0), floor: "plain" });
    const pedestal = S.props.pedestal(0.85, 0.5, "amber");
    S.scene.add(pedestal);
    const bust = createGazeBust();
    bust.group.position.y = pedestal.userData.top as number;
    S.scene.add(bust.group);
    // 前後の段階の残像を左右に置き、視線・頭・体幹の向きのずれを静止画でも読めるようにする
    const ghosts = [-1, 1].map((side) => {
      const g = createGazeBust();
      g.group.position.set(side * 1.05, pedestal.userData.top as number, -0.55);
      g.group.scale.setScalar(0.9);
      g.group.children[g.group.children.length - 1]!.visible = false; // 蝶は本体だけ
      g.group.traverse((c) => {
        const mesh = c as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = false;
          const m = (mesh.material as THREE.Material).clone();
          m.transparent = true;
          m.opacity = 0.30;
          mesh.material = m;
        }
      });
      S.scene.add(g.group);
      return g;
    });
    S.camera.fov = 36;
    S.camera.position.set(1.55, 2.0, 4.35);
    S.target.set(0, 1.5, 0);
    return {
      update(t, on) {
        bust.update(t, on);
        ghosts[0]!.update(t - 0.55, on);
        ghosts[1]!.update(t + 0.55, on);
      },
      hud(t, on) {
        const s = gazeState(t, on);
        return {
          tag: on ? "視線→頭→体幹の順に回る" : "全身が同時に回る",
          lines: [
            `視線 ${fmt.deg(s.eyeDeg)} · 頭 ${fmt.deg(s.headDeg)} · 体幹 ${fmt.deg(s.trunkDeg)}`,
            on ? "体幹は視線より約 0.7 秒遅れる" : "位相のずれ 0 秒",
          ],
        };
      },
      select: [bust.group],
    };
  },
};
export default demo;
