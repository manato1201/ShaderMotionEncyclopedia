/* ニュートンのゆりかご。門形の枠から5個の金属球を吊り、左右の端だけが交互に振れる。
   比較の off は「全部が一緒に動く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  CRADLE_AMPLITUDE,
  CRADLE_COUNT,
  CRADLE_PERIOD,
  CRADLE_RADIUS,
  CRADLE_SPACING,
  CRADLE_STRING,
  cradleAngles,
} from "./three";
import type { Demo } from "../../demos/types";

const PIVOT_Y = 1.95; // 支点の高さ(枠の横棒のすぐ下)

const demo: Demo = {
  id: "newtons-cradle",
  still: 0.8, // 右端が跳ね上がり、左端と中央が止まっている瞬間
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 50,
      focus: new THREE.Vector3(0, 0.9, 0),
    });

    const gantry = S.props.gantry(2.6, 2.0, "amber");
    S.scene.add(gantry, S.props.mark(1.05, "amber"));

    // 支点のグループを5個作り、ひもと球をぶら下げる。回転は支点を中心にする
    const pivots: THREE.Group[] = [];
    const balls: THREE.Mesh[] = [];
    const stringGeo = new THREE.CylinderGeometry(0.008, 0.008, CRADLE_STRING, 8);
    const ballGeo = new THREE.SphereGeometry(CRADLE_RADIUS, 48, 32);
    for (let i = 0; i < CRADLE_COUNT; i++) {
      const pivot = new THREE.Group();
      pivot.position.set((i - (CRADLE_COUNT - 1) / 2) * CRADLE_SPACING, PIVOT_Y, 0);
      const string = new THREE.Mesh(stringGeo, S.mat.matte("stone"));
      string.position.y = -CRADLE_STRING / 2;
      const ball = new THREE.Mesh(ballGeo, S.mat.chrome());
      ball.position.y = -CRADLE_STRING;
      ball.castShadow = ball.receiveShadow = true;
      pivot.add(string, ball);
      S.scene.add(pivot);
      pivots.push(pivot);
      balls.push(ball);
    }

    S.camera.fov = 36;
    S.camera.position.set(2.4, 1.9, 4.3);
    S.target.set(0, 1.0, 0);

    return {
      update(t, on) {
        const angles = cradleAngles(t, on);
        pivots.forEach((pivot, i) => {
          pivot.rotation.z = angles[i] ?? 0;
        });
      },
      hud(t, on) {
        const angles = cradleAngles(t, on);
        return {
          tag: on ? "端の球だけが動く" : "全部が一緒に動く",
          lines: [
            `左端 ${fmt.deg(THREE.MathUtils.radToDeg(angles[0] ?? 0))} · 右端 ${fmt.deg(THREE.MathUtils.radToDeg(angles[CRADLE_COUNT - 1] ?? 0))}`,
            `振れ角 ${fmt.num(CRADLE_AMPLITUDE)}rad · 周期 ${fmt.num(CRADLE_PERIOD, 1)}s`,
          ],
        };
      },
      select: balls,
      backstage: {
        position: new THREE.Vector3(-4.5, 3.5, -4.5),
        target: new THREE.Vector3(0, 0.9, 0),
      },
    };
  },
};
export default demo;
