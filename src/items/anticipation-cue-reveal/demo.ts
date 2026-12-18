/* 予告サイン付きのカード出現。カードの並ぶ画面で、新着の入る場所に先に予告が出る。
   比較の off は「予告なく突然現れる」、on は「視線が先に集まってから現れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createAnticipationCueReveal } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "anticipation-cue-reveal",
  still: 3.4,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.45, 0) });
    const subject = createAnticipationCueReveal();
    S.scene.add(subject.group);
    const stand = S.props.pedestal(0.75, 0.18, "teal");
    stand.position.set(0, 0, -0.25);
    S.scene.add(stand);

    S.camera.fov = 34;
    S.camera.position.set(0.55, 1.75, 4.9);
    S.target.set(0, 1.42, 0);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        const stage =
          subject.state.cue > 0.05
            ? "予告が出ている"
            : subject.state.reveal > 0.05 && subject.state.reveal < 0.98
              ? "カードが現れている"
              : subject.state.reveal >= 0.98
                ? "出現済み"
                : "まだ何もない";
        return {
          tag: on ? "視線が先に集まってから現れる" : "予告なく突然現れる",
          lines: [
            `t ${fmt.sec(ph * LOOP)} / ${LOOP}s · ${stage}`,
            `予告 ${fmt.pct(subject.state.cue)} · 出現 ${fmt.pct(subject.state.reveal)}`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
