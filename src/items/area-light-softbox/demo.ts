/* 面光源(ソフトボックス)の柔らかい光。比較の off は「中心の点光源」、on は「矩形面光源の近似」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createAreaLightSoftboxMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "area-light-softbox",
  still: 0.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, keyIntensity: 0.7, rim: 0.0, env: 0.06, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createAreaLightSoftboxMaterial({ base: "#9aa1a9", accent: "#ffb056" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const uv = mat.uniforms as unknown as Record<
      string,
      THREE.IUniform<THREE.Vector3>
    >;

    const stage = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.08, 96), S.mat.matte("graphite"));
    disk.position.y = 0.04;
    disk.receiveShadow = true;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.008, 8, 160), S.mat.glow("amber", 1.6));
    edge.rotation.x = Math.PI / 2;
    edge.position.y = 0.082;
    stage.add(disk, edge);
    let hero: THREE.Object3D = stage;
    [-1.05, 0, 1.05].forEach((x, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 64, 48), mat);
      s.position.set(x, 0.72, 0);
      s.castShadow = true;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.3, 24), S.mat.matte("graphite"));
      post.position.set(x, 0.15, 0);
      stage.add(s, post);
      if (i === 1) hero = s;
    });
    const softbox = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), S.mat.glow("amber", 2.6));
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 0.06), S.mat.matte("ink"));
    frame.position.z = -0.05;
    softbox.add(frame, panel);
    softbox.position.set(-1.7, 1.85, 1.15);
    softbox.rotation.set(0.35, 0.45, 0);
    stage.add(softbox);
    S.scene.add(stage, S.props.mark(1.6, "amber"));

    S.camera.fov = 34;
    S.camera.position.set(0.25, 1.5, 5.9);
    S.target.set(0, 0.92, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        // 舞台は止め、光や遮蔽物を動かす
        u.uOn!.value = on ? 1 : 0;
        const rx = -1.7 + Math.sin(a) * 0.5;
        softbox.position.x = rx;
        uv.uRectCenter!.value.set(rx, 1.85, 1.15);
      },
      hud(_t, on) {
        return {
          tag: on ? "矩形面光源:近い点+立体角の近似" : "中心の点光源",
          lines: [
            `width ${fmt.num(u.uWidth!.value, 1)} · height 1.1`,
            `intensity ${fmt.num(u.uIntensity!.value, 1)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uWidth", label: "面の幅", min: 0.4, max: 3.2, step: 0.1, value: 1.8, digits: 1, apply: (v) => (u.uWidth!.value = v) },
        { key: "uIntensity", label: "面の強さ", min: 0.5, max: 5.0, step: 0.1, value: 2.2, digits: 1, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
