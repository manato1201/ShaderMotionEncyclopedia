/* 押した瞬間の反応(即時フィードバック)。送信ボタンを押してから完了まで
   3 秒かかる処理で、on は押した瞬間にボタンが沈み波紋と進行バーが返る。
   off は完了チェックが出るまで無反応。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createPhoneUi, feedbackState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "immediate-feedback-latency",
  still: 1.4,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.7, 0), floor: "plain" });
    const phone = createPhoneUi();
    phone.group.rotation.y = -0.16;
    S.scene.add(phone.group);
    S.camera.fov = 36;
    S.camera.position.set(1.6, 2.2, 5.2);
    S.target.set(0, 1.7, 0);
    return {
      update(t, on) {
        phone.update(t, on);
      },
      hud(t, on) {
        const s = feedbackState(t, on);
        return {
          tag: on ? "受理は即時・完了は後段" : "完了まで無反応",
          lines: [
            `状態 ${s.phaseLabel} · 進行 ${fmt.pct(s.progress)}`,
            `最初の反応まで ${fmt.num(s.acceptedMs, 0)} ms`,
          ],
        };
      },
      select: [phone.group],
    };
  },
};
export default demo;
