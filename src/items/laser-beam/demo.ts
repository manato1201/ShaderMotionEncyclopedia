/* レーザービーム。装置から的まで光の円柱が伸び、着弾点で閃光が明滅する。比較の off は「発射していない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { LASER_LOOP, createLaserBeamMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "laser-beam",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 46, focus: new THREE.Vector3(0, 1.0, 0) });
    // 発射装置: 台座・本体・砲身
    const device = new THREE.Group();
    const base = S.props.pedestal(0.42, 0.5, "coral");
    device.add(base);
    const body = S.props.block(0.55, 0.42, 0.55, S.mat.metal("graphite"));
    body.position.y = 0.51;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.55, 24), S.mat.metal("stone"));
    barrel.rotation.z = -Math.PI / 2;
    barrel.position.set(0.42, 1.02, 0);
    barrel.castShadow = true;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), S.mat.glow("coral", 2.6));
    lens.rotation.y = Math.PI / 2;
    lens.position.set(0.7, 1.02, 0);
    device.add(body, barrel, lens);
    device.position.x = -1.7;
    S.scene.add(device);
    // 的: 柱の上の円盤と焦げ跡
    const target = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.02, 16), S.mat.metal("graphite"));
    post.position.y = 0.51;
    post.castShadow = true;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 48), S.mat.ceramic("bone"));
    disc.rotation.z = Math.PI / 2;
    disc.position.y = 1.02;
    disc.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 10, 48), S.mat.glow("coral", 1.4));
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-0.04, 1.02, 0);
    const scorch = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), S.mat.matte("ink"));
    scorch.rotation.y = -Math.PI / 2;
    scorch.position.set(-0.035, 1.02, 0);
    target.add(post, disc, ring, scorch);
    target.position.x = 1.7;
    S.scene.add(target);
    // 光の線: 芯の円柱と、太く薄いにじみの円柱
    const mat = studio.bind(createLaserBeamMaterial());
    const from = new THREE.Vector3(-1.0, 1.02, 0);
    const to = new THREE.Vector3(1.66, 1.02, 0);
    const len = from.distanceTo(to);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, len, 20, 1, true), mat);
    beam.rotation.z = Math.PI / 2;
    beam.position.copy(from).add(to).multiplyScalar(0.5);
    beam.renderOrder = 10;
    const haloMat = studio.bind(createLaserBeamMaterial());
    (haloMat.uniforms.uIntensity as THREE.IUniform<number>).value = 0.35;
    const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, len, 20, 1, true), haloMat);
    halo.rotation.z = Math.PI / 2;
    halo.position.copy(beam.position);
    halo.renderOrder = 9;
    // 着弾点の閃光
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), S.mat.glow("#ffd9a0", 3.2));
    flash.position.copy(to);
    S.scene.add(beam, halo, flash, S.props.mark(0.62, "coral").translateX(-1.7));
    S.camera.fov = 34;
    S.camera.position.set(0.2, 1.7, 4.6);
    S.target.set(0, 0.95, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const uh = haloMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        uh.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        uh.uOn!.value = on ? 1 : 0;
        const flicker = 0.88 + 0.12 * Math.sin((t / LASER_LOOP) * TAU * 8);
        flash.visible = on;
        flash.scale.setScalar(on ? flicker : 0.001);
        lens.visible = on;
      },
      hud(t, on) {
        const flicker = 0.88 + 0.12 * Math.sin((t / LASER_LOOP) * TAU * 8);
        return {
          tag: on ? "光の線が目標を焼く" : "発射していない",
          lines: [
            on ? `intensity ${fmt.num(u.uIntensity!.value, 1)} · flicker ${fmt.num(flicker)}` : "beam off",
            `loop ${LASER_LOOP}s · 明滅 8 cycles/loop`,
          ],
        };
      },
      select: [device],
      uniforms: [
        { key: "uIntensity", label: "光の強さ", min: 0, max: 4, step: 0.1, value: 2.2, digits: 1, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
