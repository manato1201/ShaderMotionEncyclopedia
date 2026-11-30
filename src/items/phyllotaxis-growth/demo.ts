/* 葉序のらせん。台座の上に小球が中心から生まれ、外へ押し出されながら 220 個まで育つ。
   on は 1 粒ごとに黄金角(137.5°)回す。off は 45° ずつ回す(8 本の筋に偏り、隙間が開く)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { paletteColor } from "../../kit/materials";
import { ease, smoothstep } from "../../kit/math";
import { GOLDEN_ANGLE, createPhyllotaxis, type Phyllotaxis } from "./three";
import type { Demo } from "../../demos/types";

const P: Phyllotaxis = { max: 220, spacing: 0.05, size: 0.034 };
const OFF_ANGLE = Math.PI / 4;
/** 0〜5.6s で 0 → 220 個、7〜8s で全体が縮んで消える */
const countAt = (t: number) => P.max * ease.inOutSine(Math.min(1, t / 5.6));
const shrinkAt = (t: number) => 1 - smoothstep(7, 7.9, t);

const demo: Demo = {
  id: "phyllotaxis-growth",
  still: 5.8,
  setup(S) {
    S.studio({
      keyAzimuth: -35,
      keyElevation: 58,
      focus: new THREE.Vector3(0, 0.5, 0),
    });
    const ped = S.props.pedestal(0.95, 0.5, "teal");
    S.scene.add(ped);
    const top = ped.userData.top as number;
    const mat = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.42,
      clearcoat: 0.35,
      clearcoatRoughness: 0.4,
    });
    S.track(mat);
    const group = createPhyllotaxis(
      P,
      mat,
      paletteColor("teal"),
      paletteColor("bone"),
    );
    group.mesh.position.y = top;
    S.track(group.mesh); // InstancedMesh の行列・色のバッファを破棄する
    S.scene.add(group.mesh);

    S.camera.fov = 34;
    S.camera.position.set(0.35, 3.1, 1.75);
    S.target.set(0, 0.5, 0);

    return {
      update(t, on) {
        group.update(countAt(t), on ? GOLDEN_ANGLE : OFF_ANGLE, shrinkAt(t));
      },
      hud(t, on) {
        const deg = THREE.MathUtils.radToDeg(on ? GOLDEN_ANGLE : OFF_ANGLE);
        const n = countAt(t);
        return {
          tag: on ? "黄金角で回す(すき間なく詰まる)" : "45° ずつ回す(筋に偏る)",
          lines: [
            `φ ${fmt.deg(deg, 3)} · N ${Math.floor(n)}`,
            `r = ${P.spacing}·√m · 外周 ${fmt.num(P.spacing * Math.sqrt(n))}`,
          ],
        };
      },
      // 粒は数が多く、全部を縁取ると模様が読めないので、選択の縁取りは台座だけにする
      select: [ped],
      backstage: {
        position: new THREE.Vector3(-3.6, 3.4, 3.2),
        target: new THREE.Vector3(0, 0.5, 0),
      },
    };
  },
};
export default demo;
