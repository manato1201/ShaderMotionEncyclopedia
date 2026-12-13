/* 順に落ちていく。横一列の 9 個の箱が、左から順に 0.18s ずつ遅れて落ちる。
   比較の off は「一斉に落ちる」(遅れなし)。落ちた後は番号順に持ち上がって戻り、6 秒で循環する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  CASCADE,
  applyCascade,
  cascadeAmount,
  cascadeTime,
} from "./three";
import type { Demo } from "../../demos/types";

const PAD_TOP = 0.06;

const demo: Demo = {
  id: "cascade-fall",
  still: 1.9,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 46,
      fogNear: 12,
      fogFar: 32,
      shadowExtent: 5,
      focus: new THREE.Vector3(0, 0.9, 0),
    });

    // 背後の枠(落ちる前の高さの目安になる)
    const frame = S.props.gantry(5.9, 2.35, "amber");
    frame.position.z = -0.55;
    S.scene.add(frame);

    // 着地の台と印、先頭だけ差し色にして連鎖の始まりを示す
    const blocks: THREE.Object3D[] = [];
    for (let i = 0; i < CASCADE.count; i++) {
      const x = (i - (CASCADE.count - 1) / 2) * CASCADE.spacing;
      const pad = S.props.block(0.56, PAD_TOP, 0.56, S.mat.matte("graphite"));
      pad.position.set(x, 0, 0);
      const ring = S.props.mark(0.34, "amber");
      ring.position.set(x, PAD_TOP + 0.003, 0);
      const block = S.props.block(
        0.42,
        0.42,
        0.42,
        S.mat.ceramic(i === 0 ? "amber" : "bone"),
      );
      block.position.set(x, PAD_TOP + CASCADE.fallHeight, 0);
      S.scene.add(pad, ring, block);
      blocks.push(block);
    }

    S.camera.position.set(1.5, 2.0, 7.0);
    S.camera.fov = 40;
    S.target.set(0, 1.0, 0);
    applyCascade(blocks, 0, true, PAD_TOP);

    return {
      update(t, on) {
        applyCascade(blocks, t, on, PAD_TOP);
      },
      hud(t, on) {
        let landed = 0;
        for (let i = 0; i < CASCADE.count; i++) {
          if (cascadeAmount(i, t, on) >= 0.999) landed++;
        }
        return {
          tag: on ? "時間差で次々に落ちる" : "一斉に落ちる",
          lines: [
            `遅れ ${on ? `${fmt.sec(CASCADE.step)} × 番号` : "0s"} · 落下 ${fmt.sec(CASCADE.fallDur)}`,
            `t ${fmt.sec(cascadeTime(t))} · 着地 ${landed}/${CASCADE.count}`,
          ],
        };
      },
      select: [blocks[0]!],
      backstage: {
        position: new THREE.Vector3(-6.5, 4.5, 6.5),
        target: new THREE.Vector3(0, 0.9, 0),
      },
    };
  },
};
export default demo;
