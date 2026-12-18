/* 錆。リベット留めの鋼板に斑と垂れ筋の錆が広がる。比較の off は「きれいな鋼板」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { RUST_LOOP, createRustPatinaMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "rust-patina",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -32, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createRustPatinaMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), mat);
    plate.position.set(0, 1.15, 0);
    plate.receiveShadow = true;
    S.scene.add(plate);
    const back = S.props.block(2.34, 1.64, 0.07, S.mat.metal("graphite"));
    back.position.set(0, 0.33, -0.05);
    S.scene.add(back);
    // リベット(垂れ筋の出どころ。シェーダーの位置と合わせる)
    for (let i = 0; i < 4; i++) {
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 12), S.mat.metal("stone"));
      rivet.scale.z = 0.55;
      rivet.position.set(-0.82 + i * 0.55, 1.7, 0.02);
      rivet.castShadow = true;
      S.scene.add(rivet);
    }
    // 支柱と古い樽
    for (const x of [-0.95, 0.95]) {
      const post = S.props.block(0.1, 0.42, 0.1, S.mat.metal("graphite"));
      post.position.set(x, 0, -0.05);
      S.scene.add(post);
    }
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.78, 24), S.mat.metal("#6b4a2f"));
    barrel.position.set(1.45, 0.39, 0.25);
    barrel.castShadow = true;
    S.scene.add(barrel, S.props.mark(1.25, "amber"));
    S.camera.fov = 34;
    S.camera.position.set(0.5, 1.6, 3.8);
    S.target.set(0, 1.1, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "斑と垂れ筋の錆" : "きれいな鋼板",
          lines: [
            on ? `rust ${fmt.num(u.uRust!.value)} · streak ${fmt.num(u.uStreak!.value)}` : "rust 0",
            `loop ${RUST_LOOP}s · 光が往復して光沢の差が見える`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uRust", label: "錆の広がり", min: 0, max: 1, step: 0.05, value: 0.65, digits: 2, apply: (v) => (u.uRust!.value = v) },
        { key: "uStreak", label: "垂れ筋の濃さ", min: 0, max: 1, step: 0.05, value: 0.7, digits: 2, apply: (v) => (u.uStreak!.value = v) },
      ],
    };
  },
};
export default demo;
