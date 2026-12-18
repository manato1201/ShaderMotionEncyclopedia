/* 歩行の腕振りと体幹の反回旋。ベルトの上をその場歩行するマネキンで、
   on は反対側の腕と脚が前に出て肩と骨盤が逆に回る。
   off は同側の腕と脚が同時に出て、体幹が引きずられて大きく揺れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createWalker, walkState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "arm-swing-counter-rotation",
  still: 0.32,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1, 0), floor: "plain" });
    const belt = S.props.block(1.7, 0.06, 7.2, S.mat.matte("ink"));
    belt.position.set(0, 0, 0);
    S.scene.add(belt);
    const walker = createWalker();
    walker.group.position.y = 0.06;
    S.scene.add(walker.group);
    for (const x of [-2.6, 2.6]) {
      const c = S.props.column(3.0, 0.2);
      c.position.set(x, 0, -2.8);
      S.scene.add(c);
    }
    S.camera.fov = 36;
    S.camera.position.set(2.9, 1.9, 4.4);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        walker.update(t, on);
      },
      hud(t, on) {
        const w = walkState(t, on);
        return {
          tag: on ? "反対側の腕と脚が前に出る" : "同側の腕と脚が同時に出る",
          lines: [
            `歩調 ${fmt.num(w.cadence, 0)} 歩/分 · 腕振り ${fmt.deg(Math.abs(w.armDeg))}`,
            `骨盤の回旋 ${fmt.deg(w.pelvisDeg)} · 肩の回旋 ${fmt.deg(w.torsoDeg)}`,
          ],
        };
      },
      select: [walker.group],
    };
  },
};
export default demo;
