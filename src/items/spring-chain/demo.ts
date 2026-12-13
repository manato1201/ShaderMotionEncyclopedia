/* ばねの連鎖。門形の枠から 7 個のおもりをばねで吊るし、揺れが左から右へ波として伝わる。
   比較の off は「1つだけ揺れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { chainOffset, createSpringChain, SPRING_CHAIN } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "spring-chain",
  still: 1.5,
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 52,
      focus: new THREE.Vector3(0, 1.4, 0),
    });

    const gantry = S.props.gantry(4.2, 2.6, "teal");
    S.scene.add(gantry);
    const barY = gantry.userData.barY as number;

    const chain = createSpringChain({
      first: S.mat.plastic("teal"),
      ball: S.mat.ceramic("bone"),
      spring: S.mat.metal("stone"),
      link: S.mat.line("teal", 0.85),
    });
    chain.group.position.y = barY;
    S.scene.add(chain.group);

    S.camera.fov = 38;
    S.camera.position.set(-1.5, 2.0, 5.4);
    S.target.set(0, 1.45, 0);

    return {
      update(t, on) {
        chain.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "連なったばねに波が伝わる" : "1つだけ揺れる",
          lines: [
            `変位 先頭 ${fmt.num(chainOffset(0, t, on))} · 最後 ${fmt.num(chainOffset(SPRING_CHAIN.count - 1, t, on))}`,
            on ? `遅れ ${fmt.num(SPRING_CHAIN.delay)}s/個 · 減衰 0.88^i` : "先頭だけが揺れる",
          ],
        };
      },
      select: chain.balls,
      backstage: {
        position: new THREE.Vector3(5.5, 4, -4.5),
        target: new THREE.Vector3(0, 1.4, 0),
      },
    };
  },
};
export default demo;
