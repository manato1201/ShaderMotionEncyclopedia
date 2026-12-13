/* 放物運動: 大砲の台から球を投げ、軌跡の点で水平等速・垂直加速を見せる。
   比較の off は重力なしの直進。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { launch, projectileAt, projectileLoop, type Projectile } from "./three";
import type { Demo } from "../../demos/types";

const R = 0.15;
const P: Projectile = { speed: 3.2, angleDeg: 50, gravity: 4.9 };
const DOTS = 12;

const demo: Demo = {
  id: "projectile-motion",
  still: 1.0,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 52, focus: new THREE.Vector3(0, 0.6, 0) });
    const L = launch(P);
    const x0 = -L.range / 2;
    // 発射台と着地の印
    const base = S.props.block(0.55, 0.34, 0.55, S.mat.matte("graphite"));
    base.position.set(x0, 0, 0);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.55, 24), S.mat.metal("stone"));
    barrel.position.set(x0, 0.42, 0);
    barrel.rotation.z = -((90 - P.angleDeg) * Math.PI) / 180;
    barrel.castShadow = true;
    S.scene.add(base, barrel, S.props.mark(0.34, "teal"));
    const mark = S.scene.children[S.scene.children.length - 1] as THREE.Mesh;
    mark.position.x = x0 + L.range;
    // 軌跡の点
    const dots: THREE.Mesh[] = [];
    for (let k = 0; k < DOTS; k++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), S.mat.glow("teal", 1.6));
      S.scene.add(dot);
      dots.push(dot);
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), S.mat.ceramic("bone"));
    ball.castShadow = true;
    S.scene.add(ball);

    S.camera.fov = 34;
    S.camera.position.set(0.4, 1.9, 5.2);
    S.target.set(0, 0.75, 0);
    return {
      update(t, on) {
        const s = projectileLoop(t, P, on);
        ball.position.set(x0 + s.x, 0.5 + R + s.y, 0);
        dots.forEach((dot, k) => {
          const d = projectileAt((L.flight * (k + 1)) / (DOTS + 1), P, on);
          dot.position.set(x0 + d.x, 0.5 + R + d.y, 0);
        });
      },
      hud(t, on) {
        const s = projectileLoop(t, P, on);
        return {
          tag: on ? "重力で放物線を描く" : "重力なしで直進する",
          lines: [
            `x ${fmt.num(s.x)} · y ${fmt.num(s.y)}`,
            `vx ${fmt.num(s.vx)} · vy ${fmt.num(s.vy)}`,
          ],
        };
      },
      select: [ball],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 0.7, 0) },
    };
  },
};
export default demo;
