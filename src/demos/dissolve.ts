/* 見本: ディゾルブ。台座の上に浮かぶ殻(球)がノイズで溶け、中の光る多面体が現れる。比較の off は「透明度で一様に消す」。 */
import * as THREE from "three";
import { fmt } from "../kit/hud";
import { TAU } from "../kit/math";
import { createDissolveMaterial, dissolveProgress } from "../methods/dissolve/three";
import type { Demo } from "./types";

const demo: Demo = {
  id: "dissolve",
  still: 2.15,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.25, "teal"));
    const top = ped.userData.top as number;

    // 殻(ディゾルブ)。台座から少し浮かせる
    const shellMat = studio.bind(createDissolveMaterial({ base: "#e4dfd6", edge: "#3fd8c7" }));
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.62, 160, 120), shellMat);
    shell.position.y = top + 0.8;
    S.scene.add(shell);

    // 中身: 面の立った光る多面体と、まわりを回る鏡面の輪
    const core = new THREE.Group();
    const gem = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.27, 0),
      S.track(new THREE.MeshStandardMaterial({
        color: "#101317", emissive: "#3fd8c7", emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.22, flatShading: true,
      })),
    );
    gem.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.012, 12, 128), S.mat.chrome());
    ring.castShadow = true;
    core.add(gem, ring);
    core.position.copy(shell.position);
    S.scene.add(core);

    const shadow = studio.contactShadow(0.75, 0.65);
    shadow.position.y = top + 0.004;

    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.62, 0);
    const basePos = S.camera.position.clone();

    const u = shellMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        const p = dissolveProgress(t);
        u.uProgress!.value = p;
        u.uFade!.value = on ? 0 : 1;
        const a = (t / 6) * TAU; // 6 秒で 1 周(ループの頭と尻で一致)
        shell.rotation.y = a * 0.25;
        gem.rotation.set(a, a * 2, 0);
        ring.rotation.set(Math.PI / 2.6 + Math.sin(a) * 0.2, a, 0);
        core.position.y = shell.position.y + Math.sin(a * 2) * 0.03;
        (shadow.material as THREE.MeshBasicMaterial).opacity = 0.65 * (1 - 0.6 * p);
        // カメラはごくわずかに回り込む
        const sway = Math.sin(a) * 0.1;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(t, on) {
        const p = dissolveProgress(t);
        return {
          tag: on ? "ノイズで溶かす(縁が光る)" : "透明度で一様に消す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `edge ${fmt.num(u.uEdgeWidth!.value, 3)} · scale ${fmt.num(u.uNoiseScale!.value, 1)}` : "alpha = 1 − progress",
          ],
        };
      },
      select: [core],
      uniforms: [
        { key: "uEdgeWidth", label: "縁の幅", min: 0, max: 0.3, step: 0.005, value: 0.08, digits: 3, apply: (v) => (u.uEdgeWidth!.value = v) },
        { key: "uNoiseScale", label: "ノイズの細かさ", min: 0.5, max: 8, step: 0.1, value: 2.4, digits: 1, apply: (v) => (u.uNoiseScale!.value = v) },
        { key: "uEdgeGlow", label: "縁の明るさ", min: 0, max: 12, step: 0.1, value: 5, digits: 1, apply: (v) => (u.uEdgeGlow!.value = v) },
      ],
    };
  },
};
export default demo;
