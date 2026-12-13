/* 深度フォグ。小さな舞台を深度つきの描画先へ描き、その絵に GLSL を掛けた板を置く。
   比較の off は「なし」、on は「遠いほど霧の色へ寄る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createDepthFogMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "depth-fog",
  still: 0.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });

    // 内側の舞台: 奥へ並ぶ柱。遠い柱ほど霧に沈む
    const inner = new THREE.Scene();
    inner.background = new THREE.Color("#141a22");
    const innerCam = new THREE.PerspectiveCamera(42, 1024 / 640, 0.1, 60);
    innerCam.position.set(0, 1.1, 5.4);
    innerCam.lookAt(0, 0.7, -4);
    inner.add(new THREE.HemisphereLight(0xdfe8ff, 0x222222, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 4, 4);
    inner.add(key);
    const cols = ["#3fd8c7", "#ffb056", "#ff6f61", "#9a8cff", "#e4dfd6", "#3fd8c7", "#ffb056", "#ff6f61"];
    const pillars: THREE.Mesh[] = [];
    cols.forEach((c, i) => {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 2.2, 0.55),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }),
      );
      p.position.set(i % 2 === 0 ? -0.85 : 0.85, 0.6, 1.6 - i * 1.7);
      inner.add(p);
      pillars.push(p);
    });
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 22),
      new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.9 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.5, -5);
    inner.add(ground);

    const depthTexture = new THREE.DepthTexture(1024, 640);
    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640, { depthTexture }));
    const mat = S.track(
      createDepthFogMaterial(rt.texture, depthTexture, innerCam.near, innerCam.far),
    );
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
        pillars.forEach((p, i) => {
          p.rotation.y = Math.sin(a + i * 0.7) * 0.25;
        });
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner, innerCam);
        S.renderer.setRenderTarget(prev);
      },
      hud(_t, on) {
        return {
          tag: on ? "遠いほど霧の色へ寄る" : "なし",
          lines: [`density ${fmt.num(u.uDensity!.value)}`],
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
        { key: "uDensity", label: "霧の濃さ", min: 0, max: 0.5, step: 0.01, value: 0.10, digits: 2, apply: (v) => (u.uDensity!.value = v) },
      ],
    };
  },
};
export default demo;
