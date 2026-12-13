/* 付随する部分の動き。本体が左右へ往復し、アンテナが遅れて揺れる。off はアンテナも一体。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { antennaDeg, bodyX } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "secondary-motion",
  still: 1.5,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 52, focus: new THREE.Vector3(0, 0.7, 0) });
    const rail = S.props.block(3.4, 0.08, 0.8, S.mat.matte("graphite"));
    S.scene.add(rail);
    const body = new THREE.Group();
    const box = S.props.block(0.85, 0.7, 0.7, S.mat.ceramic("bone"));
    box.position.y = 0.08;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), S.mat.glow("coral", 2.2));
    eye.position.set(0, 0.55, 0.36);
    body.add(box, eye);
    const antenna = new THREE.Group();
    antenna.position.y = 0.8;
    const rod = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.62, 6, 12), S.mat.metal("stone"));
    rod.position.y = 0.34;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), S.mat.glow("coral", 2.6));
    tip.position.y = 0.7;
    antenna.add(rod, tip);
    body.add(antenna);
    S.scene.add(body);
    S.camera.fov = 36;
    S.camera.position.set(0.3, 1.9, 5.0);
    S.target.set(0, 0.8, 0);
    return {
      update(t, on) {
        body.position.x = bodyX(t);
        antenna.rotation.z = -THREE.MathUtils.degToRad(antennaDeg(t, on));
      },
      hud(t, on) {
        return {
          tag: on ? "アンテナが遅れて揺れる" : "アンテナも一体で動く",
          lines: [
            `本体 x ${fmt.num(bodyX(t))} · アンテナ ${fmt.deg(antennaDeg(t, on), 0)}`,
            on ? "遅れ 約 0.35s · 揺れ幅 最大 約 25°" : "遅れ 0s",
          ],
        };
      },
      select: [body],
      backstage: { position: new THREE.Vector3(-4.4, 3.2, 4.0), target: new THREE.Vector3(0, 0.7, 0) },
    };
  },
};
export default demo;
