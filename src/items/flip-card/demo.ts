/* カードの裏返し。表の円と裏の輪が、板の回転で入れ替わる。
   比較の off は「切り替える(回らずに差し替わる)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { flipAngle, flipProgress } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "flip-card",
  still: 2.4,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 45, shadowExtent: 8 });
    const card = new THREE.Group();
    card.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.0, 0.07), S.mat.matte("graphite")));
    const front = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 48), S.mat.glow("amber", 1.4));
    disc.rotation.x = Math.PI / 2;
    front.add(disc);
    front.position.z = 0.08;
    const back = new THREE.Group();
    back.add(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 16, 64), S.mat.glow("teal", 1.4)));
    back.position.z = -0.08;
    back.rotation.y = Math.PI;
    card.add(front, back);
    card.position.y = 1.7;
    S.scene.add(card, S.props.mark(0.9, "amber"));
    S.camera.position.set(0, 1.9, 6.6);
    S.camera.fov = 42;
    S.target.set(0, 1.6, 0);
    return {
      update(t, on) {
        const u = flipProgress(t);
        if (on) {
          card.rotation.y = flipAngle(u);
          front.visible = back.visible = true;
          back.rotation.y = Math.PI;
          back.position.z = -0.08;
        } else {
          card.rotation.y = 0;
          const isBack = Math.round(u) % 2 === 1;
          front.visible = !isBack;
          back.visible = isBack;
          back.rotation.y = isBack ? 0 : Math.PI;
          back.position.z = isBack ? 0.08 : -0.08;
        }
      },
      hud(t, on) {
        const u = flipProgress(t);
        return {
          tag: on ? "裏返して表と裏が入れ替わる" : "切り替える",
          lines: [`回転 ${fmt.deg(THREE.MathUtils.radToDeg(flipAngle(u)))} · 面 ${Math.round(u) % 2 === 0 ? "表" : "裏"}`],
        };
      },
      select: [card],
    };
  },
};
export default demo;
