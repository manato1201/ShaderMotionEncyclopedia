/* 立方体の回転転換。場面A・Bを立方体の面に貼り、90° ずつ回して切り替える。
   比較の off は「切り替える(平らな板が瞬間に差し替わる)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { SIZE, cubeAngle, cubeProgress } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "cube-rotate",
  still: 2.4,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 45, shadowExtent: 8 });
    const facePanel = (kind: "a" | "b") => {
      const g = new THREE.Group();
      const plate = new THREE.Mesh(new THREE.BoxGeometry(SIZE, SIZE, 0.08), S.mat.matte(kind === "a" ? "graphite" : "stone"));
      g.add(plate);
      const mark = kind === "a"
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 48), S.mat.glow("amber", 1.4))
        : new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 16, 64), S.mat.glow("teal", 1.4));
      if (kind === "a") mark.rotation.x = Math.PI / 2;
      mark.position.z = 0.1;
      g.add(mark);
      return g;
    };
    const cube = new THREE.Group();
    cube.add(new THREE.Mesh(new THREE.BoxGeometry(SIZE, SIZE, SIZE), S.mat.matte("ink")));
    const kinds = ["a", "b", "a", "b"] as const;
    kinds.forEach((kind, i) => {
      const face = facePanel(kind);
      const a = (i * Math.PI) / 2;
      face.position.set(Math.sin(a) * (SIZE / 2), 0, Math.cos(a) * (SIZE / 2));
      face.rotation.y = a;
      cube.add(face);
    });
    cube.position.y = 1.6;
    S.scene.add(cube);
    const flatA = facePanel("a");
    const flatB = facePanel("b");
    flatA.position.y = flatB.position.y = 1.6;
    S.scene.add(flatA, flatB, S.props.mark(1.0, "amber"));
    S.camera.position.set(0, 1.9, 6.8);
    S.camera.fov = 42;
    S.target.set(0, 1.5, 0);
    return {
      update(t, on) {
        const u = cubeProgress(t);
        cube.visible = on;
        flatA.visible = !on && Math.round(u) % 2 === 0;
        flatB.visible = !on && Math.round(u) % 2 === 1;
        cube.rotation.y = cubeAngle(u);
      },
      hud(t, on) {
        const u = cubeProgress(t);
        return {
          tag: on ? "立方体の2面として回って切り替わる" : "切り替える",
          lines: [`回転 ${fmt.deg(Math.abs(THREE.MathUtils.radToDeg(cubeAngle(u))))} · 場面 ${Math.round(u) % 2 === 0 ? "A" : "B"}`],
        };
      },
      select: [cube],
    };
  },
};
export default demo;
