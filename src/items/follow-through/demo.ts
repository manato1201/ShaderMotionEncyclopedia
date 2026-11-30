/* 遅れてついてくる(フォロースルー)。台座に立てた棒を左右に振り、先につないだ 5 つの節と光る玉が遅れて追い、行き過ぎて揺れ戻る。
   off は全部が一体で動き、棒と同時に止まる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createChain, linkAngle, type FollowThrough } from "./three";
import type { Demo } from "../../demos/types";

const F: FollowThrough = {
  loop: 6,
  start: 40,
  moves: [
    [0.4, -80],
    [3.4, 80],
  ],
  rodLength: 1.0,
  links: 5,
  linkLength: 0.2,
  freq: 1.1,
  freqDrop: 0.05,
  dampDrop: 0.13,
  delay: 0.06,
};

const demo: Demo = {
  id: "follow-through",
  still: 1.3,
  setup(S) {
    S.studio({ keyAzimuth: -25, keyElevation: 50, focus: new THREE.Vector3(0, 0.8, 0) });
    const ped = S.props.pedestal(0.55, 0.5, "amber");
    S.scene.add(ped);
    const top = ped.userData.top as number;
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), S.mat.metal("graphite"));
    hub.position.y = top + 0.02;
    hub.castShadow = true;
    S.scene.add(hub);
    const chain = createChain(F, S.mat.metal("stone"), S.mat.ceramic("bone"), S.mat.glow("amber", 2.6));
    chain.group.position.y = top + 0.02;
    S.scene.add(chain.group);

    S.camera.fov = 36;
    S.camera.position.set(0.3, 1.35, 4.6);
    S.target.set(0, 1.15, 0);

    return {
      update(t, on) {
        chain.update(t, !on);
      },
      hud(t, on) {
        const a0 = linkAngle(F, 0, t, !on), aN = linkAngle(F, F.links, t, !on);
        return {
          tag: on ? "節ごとに遅れて追い、行き過ぎて戻る" : "一体で動く(棒と同時に止まる)",
          lines: [
            `棒 ${fmt.deg(a0, 1)} · 先端 ${fmt.deg(aN, 1)} · 差 ${fmt.deg(aN - a0, 1)}`,
            on ? `ζ 1.00 → ${fmt.num(1 - F.dampDrop * F.links)} · 遅れ ${F.delay}s / 節` : "ζ 1.00 · 遅れ 0s",
          ],
        };
      },
      select: [chain.group],
      backstage: { position: new THREE.Vector3(-4.2, 3.2, 3.6), target: new THREE.Vector3(0, 1.1, 0) },
    };
  },
};
export default demo;
