/* 透過と厚み(厚い所ほど色が濃い)。比較の off は「厚みを一定にする(平らな色)」、on は「厚みで吸収を変える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createTransmissionThicknessMaterial, makeBackdropTexture } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "transmission-thickness",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const tex = S.track(makeBackdropTexture("#ffb056"));
    const mat = studio.bind(S.track(createTransmissionThicknessMaterial({ base: "#e8a33d", accent: "#ffb056", texture: tex })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.6),
      S.track(new THREE.MeshBasicMaterial({ map: tex })),
    );
    backdrop.position.set(0, 1.04, -1.35);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.62, 96, 64), mat);
    sphere.position.set(0, 1.04, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.025, 12, 96), S.mat.metal("graphite"));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.5, 0);
    const stem = S.props.block(0.06, 0.5, 0.06, S.mat.metal("graphite"));
    stem.position.set(0, 0, 0);
    const shadow = studio.contactShadow(0.62, 0.45);
    shadow.position.y = 0.004;
    S.scene.add(backdrop, sphere, ring, stem);
    S.camera.fov = 32;
    S.camera.position.set(0.45, 1.45, 4.7);
    S.target.set(0, 0.98, 0);
    const move = (t: number) => {
      const a = (t / 8) * TAU;
      sphere.position.x = Math.sin(a) * 0.34;
      ring.position.x = sphere.position.x;
      stem.position.x = sphere.position.x;
      shadow.position.x = sphere.position.x;
    };
    const select = [sphere];

    return {
      update(t, on) {
        move(t);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "厚みで吸収を変える" : "厚みを一定にする(平らな色)",
          lines: [
            `sigma ${fmt.num(u.uSigma!.value, 2)} · thickness scale ${fmt.num(u.uThicknessScale!.value, 2)}`,
            `厚み = 2×0.62×N·V · 吸収 (0.25,0.75,1.40)`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uSigma", label: "吸収係数 sigma", min: 0, max: 5, step: 0.05, value: 2.2, digits: 2, apply: (v) => (u.uSigma!.value = v) },
        { key: "uThicknessScale", label: "厚みの倍率", min: 0.2, max: 2, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uThicknessScale!.value = v) },
      ],
    };
  },
};
export default demo;
