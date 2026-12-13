/* ブルーム(明るい所のにじみ)。小さな舞台を描画先へ描き、その絵に GLSL を掛けた板を置く。
   比較の off は「なし」、on は「明るい所だけぼかして足す」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createBloomThresholdMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "bloom-threshold",
  still: 0.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });

    // 内側の舞台: 色のはっきりした形を、中心と四隅に置く
    const inner = new THREE.Scene();
    inner.background = new THREE.Color("#14181f");
    const innerCam = new THREE.PerspectiveCamera(40, 1024 / 640, 0.1, 50);
    innerCam.position.set(0, 0.4, 5.2);
    innerCam.lookAt(0, 0, 0);
    inner.add(new THREE.HemisphereLight(0xdfe8ff, 0x222222, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 4);
    inner.add(key);
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.55, 0.18, 220, 32, 2, 3),
      new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.35 }),
    );
    inner.add(knot);
    const orbs: THREE.Mesh[] = [];
    const orbCols = ["#ff6f61", "#ffb056", "#3fd8c7", "#9a8cff"];
    const orbPos: [number, number][] = [[-1.9, 1.05], [1.9, 1.05], [-1.9, -1.05], [1.9, -1.05]];
    orbPos.forEach(([x, y], i) => {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 48, 32),
        new THREE.MeshStandardMaterial({ color: orbCols[i], emissive: orbCols[i], emissiveIntensity: 1.6, roughness: 0.3 }),
      );
      orb.position.set(x, y, -0.4);
      inner.add(orb);
      orbs.push(orb);
    });

    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createBloomThresholdMaterial(rt.texture));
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
        knot.rotation.set(a, a, 0);
        orbs.forEach((orb, i) => {
          orb.position.y = orbPos[i]![1] + Math.sin(a + i * (TAU / 4)) * 0.08;
        });
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner, innerCam);
        S.renderer.setRenderTarget(prev);
      },
      hud(t, on) {
        return {
          tag: on ? "明るい所だけぼかして足す" : "なし",
          lines: [
            `phase ${fmt.num((t / 6) * TAU)} rad`,
            `しきい値 ${fmt.num(u.uThreshold!.value)} · 強さ ${fmt.num(u.uStrength!.value)}`,
          ],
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
        { key: "uThreshold", label: "しきい値", min: 0, max: 1, step: 0.01, value: 0.6, digits: 2, apply: (v) => (u.uThreshold!.value = v) },
        { key: "uStrength", label: "にじみの強さ", min: 0, max: 2, step: 0.05, value: 0.9, digits: 2, apply: (v) => (u.uStrength!.value = v) },
      ],
    };
  },
};
export default demo;
