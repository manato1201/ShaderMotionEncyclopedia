/* 積み木の崩れ。少しずつずらして積んだ 6 個を押し手の球が横から押し、上から順に倒れる。
   比較の off は「立っている」(押し手も当たらない)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  createStackCollapse,
  fallenCount,
  pusherX,
  STACK_COLLAPSE,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "stack-collapse",
  still: 3.4,
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 50,
      focus: new THREE.Vector3(0.7, 0.9, 0),
    });

    const colors = ["teal", "amber", "coral", "violet", "bone", "stone"];
    const stack = createStackCollapse(colors.map((c) => S.mat.plastic(c)));
    S.scene.add(stack.group);
    S.scene.add(S.props.mark(0.55, "amber"));

    const pusher = new THREE.Mesh(
      new THREE.SphereGeometry(STACK_COLLAPSE.pusherRadius, 32, 24),
      S.mat.chrome(),
    );
    pusher.position.set(STACK_COLLAPSE.pusherRestX, STACK_COLLAPSE.pusherY, 0);
    pusher.castShadow = pusher.receiveShadow = true;
    S.scene.add(pusher);

    S.camera.fov = 40;
    S.camera.position.set(-0.4, 2.1, 6.0);
    S.target.set(0.75, 0.9, 0);

    return {
      update(t, on) {
        stack.update(t, on);
        pusher.position.x = pusherX(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "押すと上から崩れる" : "立っている",
          lines: [
            `倒れた ${fallenCount(t, on)}/${STACK_COLLAPSE.count} · 押し手x ${fmt.num(pusherX(t, on))}`,
            on ? `倒れ始め ${fmt.num(STACK_COLLAPSE.fallGap)}sずらし(上から)` : "倒れ始めのずれなし",
          ],
        };
      },
      select: stack.blocks,
      backstage: {
        position: new THREE.Vector3(6, 4.5, -5),
        target: new THREE.Vector3(0.7, 0.9, 0),
      },
    };
  },
};
export default demo;
