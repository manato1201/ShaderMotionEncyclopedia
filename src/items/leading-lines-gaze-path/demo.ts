/* 誘導線の構図。桟橋の手すりと床板が奥の扉へ視線を運ぶかどうかを見る。
   比較の off は「線がばらばらで主役が埋もれる」、on は「線が主役へ集まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createLeadingLines } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "leading-lines-gaze-path",
  still: 1.6,
  setup(S) {
    S.studio({
      floor: "none",
      keyAzimuth: -20,
      keyElevation: 38,
      fogNear: 7,
      fogFar: 20,
      focus: new THREE.Vector3(0, 1.2, -3),
      shadowExtent: 7,
    });
    const subject = createLeadingLines();
    S.scene.add(subject.group);

    S.camera.fov = 42;
    S.camera.position.set(0, 1.75, 4.6);
    S.target.set(0, 1.45, -6.4);
    const base = S.camera.position.clone();

    return {
      update(t, on) {
        subject.update(t, on);
        // ゆっくり前進して戻るドリー(頭と尻で一致)
        S.camera.position.set(
          base.x,
          base.y - subject.state.dolly * 0.12,
          base.z - subject.state.dolly * 1.5,
        );
      },
      hud(t, on) {
        return {
          tag: on ? "線が主役へ視線を運ぶ" : "線がばらばらで主役が埋もれる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 前進 ${fmt.num(subject.state.dolly * 1.5)}m`,
            on ? "手すり・床板・柱列が扉へ集まる" : "誘導線なし",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
