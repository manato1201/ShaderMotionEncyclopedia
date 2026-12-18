/* 頭だけ振り向く。マネキンの体は正面のまま、頭が左右へ動く玉を追う。off は頭も正面。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LIMIT, headYaw, targetX } from "./three";
import type { Demo } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

const demo: Demo = {
  id: "head-turn-tracking",
  still: 1.8,
  setup(S) {
    S.studio({ keyAzimuth: -28, keyElevation: 50, focus: new THREE.Vector3(0, 1.0, 0) });
    S.scene.add(S.props.mark(0.55, "amber"));
    const fig = new THREE.Group();
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), S.mat.ceramic("stone"));
    hips.scale.set(1.2, 0.7, 0.9);
    hips.position.y = 0.86;
    const torso = new THREE.Mesh(torsoGeometry(0.17, 0.34), S.mat.ceramic("bone"));
    torso.scale.set(1.15, 1, 0.78);
    torso.position.y = 1.16;
    torso.castShadow = true;
    for (const x of [-0.11, 0.11]) {
      const leg = new THREE.Mesh(legGeometry(0.085, 0.62, "z"), S.mat.ceramic("bone"));
      leg.position.set(x, 0.42, 0);
      leg.castShadow = true;
      fig.add(leg);
    }
    for (const x of [-0.3, 0.3]) {
      const arm = new THREE.Mesh(armGeometry(0.06, 0.5), S.mat.ceramic("bone"));
      arm.position.set(x, 1.04, 0);
      arm.castShadow = true;
      fig.add(arm);
    }
    fig.add(hips, torso);
    const headPivot = new THREE.Group();
    headPivot.position.y = 1.48;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 22), S.mat.ceramic("bone"));
    head.scale.set(0.92, 1.12, 1);
    head.position.y = 0.14;
    head.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 16), S.mat.glow("amber", 2.4));
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.13, 0.18);
    headPivot.add(head, nose);
    fig.add(headPivot);
    S.scene.add(fig);
    const target = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), S.mat.glow("amber", 2.8));
    S.scene.add(target);
    const rail = S.props.block(4.2, 0.05, 0.18, S.mat.matte("graphite"));
    rail.position.set(0, 0, 1.2);
    S.scene.add(rail);
    S.camera.fov = 38;
    S.camera.position.set(1.8, 1.9, 5.4);
    S.target.set(0, 1.05, 0.4);
    return {
      update(t, on) {
        target.position.set(targetX(t), 1.55, 1.2);
        headPivot.rotation.y = THREE.MathUtils.degToRad(headYaw(t, on));
      },
      hud(t, on) {
        return {
          tag: on ? "頭だけが相手を追う" : "頭も正面のまま",
          lines: [
            `頭のヨー ${fmt.deg(headYaw(t, on), 0)} · 相手 x ${fmt.num(targetX(t))}`,
            on ? `首の範囲 ±${LIMIT}° · 遅れ 0.18s` : "相手は動き続けている",
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(-4.4, 3.2, 4.4), target: new THREE.Vector3(0, 1, 0.4) },
    };
  },
};
export default demo;
