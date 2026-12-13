/* 屈折ガラス(背景がずれて見える)。比較の off は「まっすぐ透ける(屈折なし)」、on は「屈折させて背景を引く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createRefractionGlassMaterial, makeBackdropTexture } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "refraction-glass",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const tex = S.track(makeBackdropTexture("#3fd8c7"));
    const mat = studio.bind(S.track(createRefractionGlassMaterial({ base: "#dfe9ec", accent: "#3fd8c7", texture: tex })));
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
          tag: on ? "屈折させて背景を引く" : "まっすぐ透ける(屈折なし)",
          lines: [
            `IOR ${fmt.num(u.uIor!.value, 2)} · eta ${fmt.num(1 / u.uIor!.value, 3)}`,
            `bend ${fmt.num(u.uBend!.value, 2)} · 背景平面 z=-1.35`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uIor", label: "屈折率 IOR", min: 1.0, max: 2.2, step: 0.01, value: 1.5, digits: 2, apply: (v) => (u.uIor!.value = v) },
        { key: "uBend", label: "屈折の強さ", min: 0, max: 1.5, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uBend!.value = v) },
      ],
    };
  },
};
export default demo;
