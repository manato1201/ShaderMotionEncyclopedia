/* 曲線の道筋を進む。床に描いたベジェ曲線の上を玉が進み、先端が接線を指す。off は直線。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { POINTS, curvePoints, posAt, tangentAt, uAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "path-follow-curve",
  still: 1.8,
  setup(S) {
    S.studio({ keyAzimuth: -32, keyElevation: 58, focus: new THREE.Vector3(0, 0.3, 0) });
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curvePoints().map((p) => new THREE.Vector3(p.x, 0.02, p.z))),
      S.mat.line("teal", 0.9),
    );
    S.scene.add(line);
    for (const [i, p] of POINTS.entries()) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(i === 0 || i === 3 ? 0.07 : 0.05, 20, 14), S.mat.glow(i === 0 || i === 3 ? "teal" : "stone", 1.8));
      m.position.set(p.x, 0.07, p.z);
      S.scene.add(m);
    }
    const hero = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 22), S.mat.ceramic("bone"));
    ball.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 20), S.mat.glow("teal", 2.4));
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.34;
    hero.add(ball, nose);
    S.scene.add(hero);
    S.camera.fov = 38;
    S.camera.position.set(0.2, 3.6, 4.6);
    S.target.set(0, 0.25, 0);
    return {
      update(t, on) {
        const p = posAt(t, on);
        hero.position.copy(p);
        const tan = tangentAt(t, on);
        hero.lookAt(p.clone().add(tan));
      },
      hud(t, on) {
        const p = posAt(t, on);
        return {
          tag: on ? "曲線の道筋を進む" : "直線で進む",
          lines: [
            `u ${fmt.num(uAt(t))} · 位置 (${fmt.num(p.x)}, ${fmt.num(p.z)})`,
            on ? "制御点 4 つ · 向きは接線" : "始点と終点を結ぶ直線",
          ],
        };
      },
      select: [hero],
      backstage: { position: new THREE.Vector3(-4.6, 3.6, 3.6), target: new THREE.Vector3(0, 0.2, 0) },
    };
  },
};
export default demo;
