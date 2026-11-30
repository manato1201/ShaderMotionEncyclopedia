/* トゥーンの段階陰影。回転台の上の陶器のマネキンと、角丸の台に載せた球。
   比較の off は「なめらかな陰影(N·L のまま)」、on は「3 段に丸めた陰影」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { paletteColor } from "../../kit/materials";
import { TAU } from "../../kit/math";
import { createToonMaterial, setToonParams } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "toon-ramp",
  still: 1.6,
  setup(S) {
    const studio = S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      focus: new THREE.Vector3(0, 0.8, 0),
    });
    const bone = studio.bind(S.track(createToonMaterial("#e4dfd6")));
    const joint = studio.bind(S.track(createToonMaterial("#8d939b")));
    const accent = studio.bind(S.track(createToonMaterial("#ff6f61")));
    const mats = [bone, joint, accent];

    // 回転台とマネキン(陶器の素材を段の素材に差し替える。関節の灰色はそのまま灰色の段に)
    const table = new THREE.Group();
    const disk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.66, 0.06, 72),
      S.mat.matte("graphite"),
    );
    disk.position.y = 0.03;
    disk.receiveShadow = true;
    table.add(disk);
    const fig = S.props.figure();
    const stone = paletteColor("stone").getHexString();
    fig.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const c = (
        m.material as THREE.MeshStandardMaterial
      ).color?.getHexString();
      m.material = c === stone ? joint : bone;
    });
    fig.position.y = 0.06;
    table.add(fig);
    table.position.set(-0.45, 0, 0);
    const mark = S.props.mark(0.78, "coral");
    mark.position.x = -0.45;
    S.scene.add(table, mark);

    // 角丸の台と球(段の分かれ方が一番分かる形)
    const stand = S.props.block(0.62, 0.5, 0.62, S.mat.matte("graphite"));
    stand.position.set(0.85, 0, 0.15);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 96, 64), accent);
    ball.position.set(0.85, 0.5 + 0.36, 0.15);
    ball.castShadow = true;
    S.scene.add(stand, ball);

    S.camera.fov = 32;
    S.camera.position.set(0.35, 1.45, 4.6);
    S.target.set(0.15, 0.82, 0);

    const p = { steps: 3, edgeSoft: 0.015, specSize: 0.03 };
    return {
      update(t, on) {
        table.rotation.y = (t / 8) * TAU - 0.6; // 8 秒で 1 回転
        setToonParams(mats, { ...p, toon: on ? 1 : 0 });
      },
      hud(t, on) {
        return {
          tag: on
            ? `N·L を ${p.steps} 段に丸める`
            : "なめらかな陰影(N·L のまま)",
          lines: [
            on
              ? `steps ${p.steps} · soft ${fmt.num(p.edgeSoft, 3)} · spec ${fmt.num(p.specSize, 3)}`
              : "diffuse = max(N·L, 0)",
            `turntable ${fmt.deg(((((t / 8) * 360) % 360) + 360) % 360)}`,
          ],
        };
      },
      select: [fig],
      uniforms: [
        {
          key: "uSteps",
          label: "段の数",
          min: 2,
          max: 6,
          step: 1,
          value: 3,
          digits: 0,
          apply: (v) => (p.steps = v),
        },
        {
          key: "uEdgeSoft",
          label: "境目のぼかし",
          min: 0,
          max: 0.12,
          step: 0.002,
          value: 0.015,
          digits: 3,
          apply: (v) => (p.edgeSoft = v),
        },
        {
          key: "uSpecSize",
          label: "ハイライトの大きさ",
          min: 0,
          max: 0.12,
          step: 0.002,
          value: 0.03,
          digits: 3,
          apply: (v) => (p.specSize = v),
        },
      ],
    };
  },
};
export default demo;
