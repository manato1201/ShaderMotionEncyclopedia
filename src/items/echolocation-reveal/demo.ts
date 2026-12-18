/* エコロケーション。暗い洞窟のような舞台で、人物の発した音の波面が物に当たって光る。
   比較の off は「通常の照明で見る」、on は「音の波面が当たった所だけ光る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { stillLife } from "../../kit/forms";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "echolocation-reveal",
  still: 1.1,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyIntensity: 1.6, env: 0.1, focus: new THREE.Vector3(0, 1.2, 0) });
    const mat = studio.bind(S.track(createMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const fig = S.props.figure();
    fig.position.set(-0.4, 0, 0.6);
    fig.rotation.y = 0.45;
    const still = stillLife(S.mat);
    still.position.set(1.15, 0.42, -0.5);
    still.scale.setScalar(0.85);
    const ped = S.props.pedestal(0.75, 0.42, "teal");
    ped.position.set(1.15, 0, -0.5);
    const colA = S.props.column(3.1, 0.2);
    colA.position.set(-1.9, 0, -1.1);
    const colB = S.props.column(2.6, 0.17);
    colB.position.set(2.3, 0, -1.7);
    const colC = S.props.column(3.4, 0.24);
    colC.position.set(0.2, 0, -2.6);
    // 鍾乳石のような岩(先細りの旋盤形を逆さに吊る)
    const rocks = new THREE.Group();
    for (const [x, z, h, r] of [[-2.4, -0.4, 1.1, 0.22], [2.6, -0.6, 0.9, 0.18], [-1.2, -2.2, 1.4, 0.28]] as const) {
      const pts: THREE.Vector2[] = [];
      for (let k = 0; k <= 12; k++) {
        const f = k / 12;
        pts.push(new THREE.Vector2(Math.max(0.001, r * Math.pow(1 - f, 0.7) * (1 + 0.16 * Math.sin(f * 19))), f * h));
      }
      const rock = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), S.mat.matte("stone"));
      rock.rotation.x = Math.PI;
      rock.position.set(x, 3.3, z);
      rocks.add(rock);
    }
    const group = new THREE.Group();
    group.add(fig, still, colA, colB, colC, rocks);
    const meshes: THREE.Mesh[] = [];
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) { mesh.material = mat; meshes.push(mesh); }
    });
    S.scene.add(group, ped, S.props.mark(0.6, "teal").translateX(-0.4).translateZ(0.6));

    S.camera.fov = 36;
    S.camera.position.set(0.6, 1.9, 5.6);
    S.target.set(0.1, 1.35, -0.6);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        for (const mesh of meshes) mesh.castShadow = !on;
      },
      hud(t, on) {
        const phase = ((t / LOOP) * 2) % 1;
        return {
          tag: on ? "音の波面が当たった所だけ光る" : "通常の照明で見る",
          lines: [
            on ? `波面の半径 ${fmt.num(phase * 6, 1)} · 6s で 2 回` : `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `残光 exp(-1.9·進み) · amount ${fmt.num(u.uAmount!.value)}` : "diffuse + ambient",
          ],
        };
      },
      select: [ped],
      uniforms: [
        // 下限でも波面と残光で形が読める値にしておく(0 だと洞窟が真っ暗になる)
        { key: "uAmount", label: "波面の明るさ", min: 0.5, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
