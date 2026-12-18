/* 潰れて戻るソフトボディ(形状マッチング)。ゼリーの立方体をプレスで潰し、
   on は元の形へ引き戻されてぷるぷる揺れながら立方体に戻る。
   off は復元が弱く、潰れたままゆっくりしか戻らない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createJellyPress, jellyState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "shape-matching-soft-body",
  still: 1.75,   // プレスで最も潰れた瞬間(元の形のゴーストと対比)
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.3, 0), floor: "plain" });
    const press = createJellyPress();
    S.scene.add(press.group);
    // 元の形(1.05 の立方体、台の天面 0.49)の半透明ゴースト。
    // 潰れた実物と重ねて、復元の目標形状が見えるようにする
    const ghost = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.05, 1.05),
      new THREE.MeshPhysicalMaterial({ color: "#ffc4a8", transparent: true, opacity: 0.16,
        roughness: 0.3, depthWrite: false }),
    );
    ghost.position.y = 0.49 + 1.05 / 2;
    const ghostEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(ghost.geometry),
      new THREE.LineBasicMaterial({ color: "#ffb08a", transparent: true, opacity: 0.55 }),
    );
    ghost.add(ghostEdges);
    S.scene.add(ghost);
    S.camera.fov = 38;
    S.camera.position.set(2.0, 1.95, 4.1);
    S.target.set(0, 1.15, 0);
    return {
      update(t, on) {
        press.update(t, on);
      },
      hud(t, on) {
        const s = jellyState(t, on);
        return {
          tag: on ? "元の形へ引き戻される" : "潰れたまま戻らない",
          lines: [
            `高さ ${fmt.pct(s.height)} · 潰れ ${fmt.num(s.squashPct, 0)}%`,
            `形状の復元率 ${fmt.pct(s.recovered)}`,
          ],
        };
      },
      select: [press.group],
    };
  },
};
export default demo;
