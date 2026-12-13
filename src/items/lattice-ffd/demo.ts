/* 格子変形(FFD)。頂点シェーダーの deform で形を変える。
   比較の off は「箱全体を横へ滑らせる」、on は「格子の上側に引かれて歪む」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createLatticeFfdMaterial, lattice_ffdGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "lattice-ffd",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.1, 0) });
    const ped = S.props.pedestal(1.15, 0.3, "teal");
    S.scene.add(ped, S.props.mark(1.6, "teal"));
    const cage = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.4, 1.4, 1.4)),
      S.mat.line("teal", 0.85),
    );
    cage.position.set(0, 1.15, 0);
    S.scene.add(cage);
    const corners: THREE.Mesh[] = [];
    for (const cy of [0, 1]) for (const cz of [0, 1]) for (const cx of [0, 1]) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), S.mat.glow("teal", 2.4));
      dot.userData.c = [cx, cy, cz];
      corners.push(dot);
      S.scene.add(dot);
    }

    const mat = studio.bind(S.track(createLatticeFfdMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(lattice_ffdGeometry(), mat);
    mesh.position.set(0, 1.15, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.8, 2.2, 4.6);
    S.target.set(0, 1.1, 0);

    const amountAt = (t: number) => Math.sin((t / LOOP) * TAU);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
        for (const dot of corners) {
          const [cx, cy, cz] = dot.userData.c as number[];
          const off = cy === 1 && on
            ? [[-0.1, 0.05, 0], [0.45, 0.3, -0.15], [0, 0.1, 0.2], [0.6, 0.35, 0.1]][cz! * 2 + cx!]!
            : [0, 0, 0];
          const k = a * u.uStrength!.value;
          dot.position.set(
            (cx! - 0.5) * 1.4 + off[0]! * k,
            1.15 + (cy! - 0.5) * 1.4 + off[1]! * k,
            (cz! - 0.5) * 1.4 + off[2]! * k,
          );
        }
      },
      hud(t, on) {
        return {
          tag: on ? "格子の上側に引かれて歪む" : "箱全体を横へ滑らせる",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "offset = trilinear(control points) · a · strength · 6s / 1 周" : "x += 0.35 · sin(2πt/6) · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "制御点の移動倍率", min: 0.0, max: 1.4, step: 0.005,
          value: 1.0, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;
