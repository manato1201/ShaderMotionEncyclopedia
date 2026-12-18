/* 過焦点距離(近景から遠景までピント)。比較の off は「手前か奥のどちらかがぼける」、on は「近景から遠景まで鮮明」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "hyperfocal-distance",
  still: 2.2,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.8, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);
    // 手前の実物の花(近景)。遠くの山と同時に鮮明なことが主題
    const flower = (x: number, z: number, s: number, color: string) => {
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.1, 10), S.mat.matte("#2d6a4f"));
      stem.position.y = 0.55;
      g.add(stem);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), S.mat.ceramic(color));
        petal.scale.set(1.25, 0.72, 0.4);
        petal.position.set(Math.cos(a) * 0.2, 1.12 + Math.sin(a) * 0.2, 0);
        petal.rotation.z = a;
        petal.castShadow = true;
        g.add(petal);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), S.mat.ceramic("#ffd166"));
      center.position.set(0, 1.12, 0.05);
      g.add(center);
      g.position.set(x, -0.55, z);
      g.scale.setScalar(s);
      S.scene.add(g);
    };
    flower(-1.95, 1.5, 1.25, "#ef476f");
    flower(-1.55, 1.15, 0.85, "#f78c6b");
    flower(2.0, 1.5, 1.2, "#9a8cff");
    flower(1.6, 1.1, 0.8, "#ef476f");

    S.camera.fov = 38;
    S.camera.position.set(0, 1.85, 4.9);
    S.target.set(0, 1.8, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
