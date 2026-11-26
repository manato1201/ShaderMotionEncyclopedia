/* 見本: フレネルのリム光。暗い回転台の上のマネキンと 2 つの形を、縁の光だけで暗い背景から切り出す。
   比較の off は「リムなし(拡散+鏡面だけ)」。 */
import * as THREE from "three";
import { fmt } from "../kit/hud";
import { TAU } from "../kit/math";
import { applyMaterial, createFresnelRimMaterial } from "../methods/fresnel-rim/three";
import type { Demo } from "./types";

const demo: Demo = {
  id: "fresnel-rim",
  still: 1.3,
  setup(S) {
    const studio = S.studio({ keyAzimuth: 55, keyElevation: 38, keyIntensity: 1.5, rim: 0, env: 0.18, fogNear: 7, fogFar: 22, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(S.track(createFresnelRimMaterial({ base: "#3a3f47", rim: "#3fd8c7" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // 回転台
    const table = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.08, 96), S.mat.matte("graphite"));
    disk.position.y = 0.04;
    disk.receiveShadow = true;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.008, 8, 160), S.mat.glow("teal", 1.6));
    edge.rotation.x = Math.PI / 2;
    edge.position.y = 0.082;
    table.add(disk, edge);
    S.scene.add(table);

    // 主役: マネキン。脇役: ねじれた輪と球
    const fig = S.props.figure();
    applyMaterial(fig, mat);
    fig.position.set(0, 0.08, 0);
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.28, 0.09, 220, 32, 2, 3), mat);
    knot.position.set(1.15, 0.5, -0.35);
    knot.castShadow = true;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 64, 48), mat);
    orb.position.set(-1.1, 0.4, -0.25);
    orb.castShadow = true;
    table.add(fig, knot, orb);

    S.camera.fov = 32;
    S.camera.position.set(0.5, 1.35, 4.7);
    S.target.set(0, 0.85, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU; // 8 秒で 1 回転
        table.rotation.y = a;
        knot.rotation.set(a, a * 2, 0);
        u.uRimOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "フレネルのリムを足す" : "リムなし(拡散+鏡面だけ)",
          lines: [
            `rim = (1 − N·V)^${fmt.num(u.uRimPower!.value, 1)} × ${fmt.num(u.uRimStrength!.value, 1)}`,
            `turntable ${fmt.deg(((t / 8) * 360) % 360)}`,
          ],
        };
      },
      select: [fig],
      uniforms: [
        { key: "uRimPower", label: "縁の鋭さ", min: 0.5, max: 8, step: 0.1, value: 3, digits: 1, apply: (v) => (u.uRimPower!.value = v) },
        { key: "uRimStrength", label: "縁の明るさ", min: 0, max: 4, step: 0.05, value: 1.6, digits: 2, apply: (v) => (u.uRimStrength!.value = v) },
        { key: "uRimShadowBias", label: "影の側に寄せる", min: 0, max: 1, step: 0.01, value: 0.6, digits: 2, apply: (v) => (u.uRimShadowBias!.value = v) },
      ],
    };
  },
};
export default demo;
