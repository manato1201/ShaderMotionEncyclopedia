/* スフィアトレーシング(SDFレイマーチング)。比較の off は「一定の刻みで進んで表面が荒れる」、on は「距離に応じて歩幅が変わり滑らか」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "sphere-tracing",
  still: 2.4,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.85, 0) });
    const subject = createSubject();
    subject.group.position.set(1.05, -0.15, -0.7);
    subject.group.scale.setScalar(0.84);
    S.scene.add(subject.group);

    // 視点から彫刻へ進むレイと、歩幅の球の列。
    // on は距離に応じて球が小さくなり、off は一定の刻みの球が並ぶ
    const eyePos = new THREE.Vector3(-2.75, 2.75, 1.7);
    const hitPos = new THREE.Vector3(0.75, 1.55, -0.95);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), S.mat.glow("#ffd166", 2.4));
    eye.position.copy(eyePos);
    S.scene.add(eye);
    const rayDir = hitPos.clone().sub(eyePos);
    const rayLen = rayDir.length();
    rayDir.normalize();
    const ray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, rayLen, 8),
      new THREE.MeshBasicMaterial({ color: "#ffd166", transparent: true, opacity: 0.65 }),
    );
    ray.position.copy(eyePos).addScaledVector(rayDir, rayLen / 2);
    ray.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rayDir);
    S.scene.add(ray);
    const stepSpheres: THREE.Mesh[] = [];
    const stepMat = new THREE.MeshPhysicalMaterial({
      color: "#7fd8e8", transparent: true, opacity: 0.16, roughness: 0.15, depthWrite: false,
    });
    const stepWire = new THREE.MeshBasicMaterial({
      color: "#a8ecf5", wireframe: true, transparent: true, opacity: 0.28, depthWrite: false,
    });
    for (let i = 0; i < 8; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), stepMat);
      const wire = new THREE.Mesh(s.geometry, stepWire);
      s.add(wire);
      stepSpheres.push(s);
      S.scene.add(s);
    }
    const layoutSteps = (on: boolean) => {
      let travelled = 0;
      for (const s of stepSpheres) {
        const remaining = rayLen - travelled;
        const r = on ? Math.max(remaining * 0.16, 0.04) : rayLen / 16;
        const centre = travelled + r;
        s.position.copy(eyePos).addScaledVector(rayDir, centre);
        s.scale.setScalar(r);
        s.visible = centre < rayLen;
        travelled += on ? r * 1.7 : rayLen / 8;
      }
    };

    S.camera.fov = 38;
    S.camera.position.set(-0.2, 1.95, 5.4);
    S.target.set(0.1, 1.7, -0.4);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); layoutSteps(on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
