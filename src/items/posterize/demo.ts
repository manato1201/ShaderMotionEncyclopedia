/* ポスタライズ(階調を減らす)。小さな舞台を描画先へ描き、その絵に GLSL を掛けた板を置く。
   比較の off は「なめらか」、on は「4 段階」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createPosterizeMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "posterize",
  still: 0.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });

    // 内側の舞台: 大きな球のなめらかな陰影と、色の違う小球
    const inner = new THREE.Scene();
    inner.background = new THREE.Color("#141a22");
    const innerCam = new THREE.PerspectiveCamera(40, 1024 / 640, 0.1, 50);
    innerCam.position.set(0, 0.4, 5.2);
    innerCam.lookAt(0, 0, 0);
    inner.add(new THREE.HemisphereLight(0xdfe8ff, 0x222222, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 4);
    inner.add(key);
    const big = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 96, 64),
      new THREE.MeshStandardMaterial({ color: "#3fd8c7", roughness: 0.35 }),
    );
    big.position.set(-0.9, 0, 0);
    inner.add(big);
    const orbs: THREE.Mesh[] = [];
    const cols = ["#ffb056", "#ff6f61", "#9a8cff"];
    cols.forEach((c, i) => {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 48, 32),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 }),
      );
      orb.position.set(0.85 + (i % 2) * 0.95, 0.55 - i * 0.55, 0);
      inner.add(orb);
      orbs.push(orb);
    });

    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createPosterizeMaterial(rt.texture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), mat);
    plate.position.y = 1.05;
    S.scene.add(plate);

    S.camera.fov = 32;
    S.camera.position.set(0, 1.25, 4.4);
    S.target.set(0, 1.05, 0);

    return {
      update(t, on) {
        const a = (t / 6) * TAU; // 6 秒で 1 周(頭と尻で一致)
        big.position.y = Math.sin(a) * 0.1;
        orbs.forEach((orb, i) => {
          orb.position.y = 0.55 - i * 0.55 + Math.sin(a + i * (TAU / 3)) * 0.08;
        });
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner, innerCam);
        S.renderer.setRenderTarget(prev);
      },
      hud(_t, on) {
        return {
          tag: on ? "4 段階" : "なめらか",
          lines: [`steps ${fmt.num(u.uSteps!.value, 0)}`],
        };
      },
      select: [plate],
      dispose() {
        inner.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.geometry.dispose();
            (mesh.material as THREE.Material).dispose();
          }
        });
      },
      uniforms: [
        { key: "uSteps", label: "段数", min: 2, max: 16, step: 1, value: 4, digits: 0, apply: (v) => (u.uSteps!.value = v) },
      ],
    };
  },
};
export default demo;
