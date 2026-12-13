/* 平面反射(床に映る天井の光)。比較の off は「拡散だけの床」、on は「平面反射を足す」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createPlanarReflectionMaterial, makeCeilingTexture } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "planar-reflection",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const tex = S.track(makeCeilingTexture("#ffb056"));
    const mat = studio.bind(S.track(createPlanarReflectionMaterial({ base: "#2b3038", accent: "#ffb056", texture: tex })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const floorPanel = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.0), mat);
    floorPanel.rotation.x = -Math.PI / 2;
    floorPanel.position.set(0, 0.02, -0.2);
    floorPanel.receiveShadow = true;
    const group = new THREE.Group();
    for (const [z, y, c] of [[-1.55, 1.55, "amber"], [-2.15, 1.78, "bone"], [-2.75, 2.0, "amber"]] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.07, 0.18), S.mat.glow(c, 2.6));
      bar.position.set(0, y, z);
      group.add(bar);
      for (const x of [-1.4, 1.4]) {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 8), S.mat.metal("graphite"));
        wire.position.set(x, y + 0.6, z);
        group.add(wire);
      }
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 72, 48), S.mat.chrome());
    ball.position.set(1.3, 0.36, 0.55);
    ball.castShadow = true;
    const block = S.props.block(0.55, 0.8, 0.55, S.mat.ceramic("bone"));
    block.position.set(-1.55, 0.02, -0.75);
    S.scene.add(floorPanel, group, ball, block);
    S.camera.fov = 34;
    S.camera.position.set(0, 2.5, 4.9);
    S.target.set(0, 0.45, -0.5);
    const move = (t: number) => {
      const a = (t / 8) * TAU;
      ball.position.x = 1.3 + Math.sin(a) * 0.22;
      ball.rotation.z = -Math.sin(a) * 0.65;
    };
    const select = [ball];

    return {
      update(t, on) {
        move(t);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "平面反射を足す" : "拡散だけの床",
          lines: [
            `reflection ${fmt.num(u.uReflection!.value, 2)} · ripple ${fmt.num(u.uRipple!.value, 3)}`,
            `映す平面 y=2.3 · フレネルで混合`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uReflection", label: "反射の強さ", min: 0, max: 1, step: 0.01, value: 0.85, digits: 2, apply: (v) => (u.uReflection!.value = v) },
        { key: "uRipple", label: "さざ波の強さ", min: 0, max: 0.06, step: 0.005, value: 0.004, digits: 3, apply: (v) => (u.uRipple!.value = v) },
      ],
    };
  },
};
export default demo;
