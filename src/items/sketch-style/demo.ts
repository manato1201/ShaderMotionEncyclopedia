/* スケッチ風。比較の off は「滑らかな色の静物」、on は「ハッチングで描く鉛筆スケッチ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { SKETCH_STYLE_LOOP, createSketchStyleMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "sketch-style",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createSketchStyleMaterial());
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const apple = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 36), mat);
    apple.position.set(-0.75, 0.55, 0.15); apple.scale.y = 0.92; S.scene.add(apple);
    const stemM = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.3, 10), S.mat.matte("#5a4632"));
    stemM.position.set(-0.72, 1.02, 0.15); stemM.rotation.z = 0.25; S.scene.add(stemM);
    const vaseMat = studio.bind(createSketchStyleMaterial({ colorA: "#4a7a9e" })); mats.push(vaseMat);
    const pts = [new THREE.Vector2(0.01, 0), new THREE.Vector2(0.34, 0), new THREE.Vector2(0.46, 0.4), new THREE.Vector2(0.3, 0.95), new THREE.Vector2(0.26, 1.15)];
    const vase = new THREE.Mesh(new THREE.LatheGeometry(pts, 56), vaseMat);
    vase.position.set(0.55, 0.14, -0.15); S.scene.add(vase);
    const cubeMat = studio.bind(createSketchStyleMaterial({ colorA: "#c9a24a" })); mats.push(cubeMat);
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), cubeMat);
    cube.position.set(0.1, 0.45, 0.55); cube.rotation.y = 0.5; S.scene.add(cube);
    const table = S.props.block(3.2, 0.14, 1.9, S.mat.matte("#d8cfb8"));
    S.scene.add(table);
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.2), S.mat.matte("#efe7d3"));
    backdrop.position.set(0, 2.0, -1.5); S.scene.add(backdrop);
    const subject = apple;
    S.camera.fov = 36; S.camera.position.set(1.9, 1.8, 4.4); S.target.set(0, 0.8, 0);
    const extraUpdate = (_t: number, _on: boolean) => {};
    const hudLines = (_t: number, on: boolean) => [
      on ? `線の密度 ${fmt.num(u.uAmount!.value, 1)} · 影2段ハッチング` : "滑らかな陰影 · 線なし",
    ];

    return {
      update(t, on) {
        for (const m of mats) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
        }
        extraUpdate(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "ハッチングで描く鉛筆スケッチ" : "滑らかな色の静物",
          lines: [
            `t ${fmt.sec(((t % SKETCH_STYLE_LOOP) + SKETCH_STYLE_LOOP) % SKETCH_STYLE_LOOP)} / ${SKETCH_STYLE_LOOP}s`,
            ...hudLines(t, on),
          ],
        };
      },
      select: [subject],
      uniforms: [
        { key: "uAmount", label: "線の密度", min: 0.4, max: 2.0, step: 0.05, value: 1.0, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms as Record<string, THREE.IUniform<number>>).uAmount!.value = v; } },
      ],
    };
  },
};
export default demo;
