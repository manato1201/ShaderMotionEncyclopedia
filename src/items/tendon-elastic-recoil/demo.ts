/* 腱の反跳ジャンプ。沈み込みの深さと跳ぶ高さの関係を見る。
   比較の off は「浅い沈み込みで低く跳ぶ」、on は「深く沈んで高く跳ねる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createTendonRecoil } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "tendon-elastic-recoil",
  still: 1.15,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0.25, 1.25, 0), shadowExtent: 5 });
    const subject = createTendonRecoil();
    S.scene.add(subject.group);
    // 残像の選手: 左が少し前(構え)、右が少し後(跳躍)。沈み込み→反跳の流れが1枚で読める
    const ghostCols = ["#3fd8c7", "#ffb056"];
    const ghosts = ghostCols.map((color, i) => {
      const g = createTendonRecoil();
      const mat = S.track(new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: i === 0 ? 0.3 : 0.38, depthWrite: false,
      }));
      g.group.traverse((o) => {
        o.castShadow = false;
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.material = mat;
          if (mesh.name === "prop") mesh.visible = false;
        }
      });
      g.group.position.set(i === 0 ? -1.05 : 1.05, 0, -0.35);
      S.scene.add(g.group);
      return g;
    });

    S.camera.fov = 37;
    S.camera.position.set(0.75, 2.05, 5.5);
    S.target.set(0.3, 1.32, 0);

    return {
      update(t, on) {
        subject.update(t, on);
        ghosts[0]!.update(t - 0.85, on);
        ghosts[1]!.update(t + 0.95, on);
      },
      hud(t, on) {
        return {
          tag: on ? "深く沈んで高く跳ねる" : "浅い沈み込みで低く跳ぶ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ${subject.state.phaseLabel}`,
            `腰の高さ ${fmt.num(subject.state.hipY)}m`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
