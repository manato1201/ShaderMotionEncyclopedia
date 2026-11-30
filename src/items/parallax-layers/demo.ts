/* 層の視差: 手前の柱・門とマネキン・奥の柱の列・遠景の板の 4 層を、横へ動くカメラで見る。
   on は層を動かさない(本当の遠近で、近い層ほど速く流れる)。off は層をカメラと一緒に少しずつ動かし、
   どの層も門の層と同じ速さで流れる(1 枚の絵を滑らせたような見え方)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyTruck, parallaxFactor, sameSpeedOffset, truckX } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;
const AMP = 2.2;
const CAM_Z = 7;
const LAYERS = [
  { name: "手前", z: 4.2 },
  { name: "門", z: 0 },
  { name: "柱", z: -6 },
  { name: "遠景", z: -20 },
] as const;
const REF = 1; // 門の層が基準
const depthOf = (z: number) => CAM_Z - z;

const demo: Demo = {
  id: "parallax-layers",
  still: 1.4,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 46,
      fogNear: 14,
      fogFar: 46,
      shadowExtent: 12,
      focus: new THREE.Vector3(0, 0, -2),
    });

    const groups = LAYERS.map(() => new THREE.Group());
    for (const g of groups) S.scene.add(g);

    // 1 層目: 手前の柱(大きく速く横切る)
    for (const x of [-4.5, -1.5, 1.5, 4.5]) {
      const c = S.props.column(3.6, 0.2);
      c.position.set(x, 0, LAYERS[0].z);
      groups[0]!.add(c);
    }
    // 2 層目: 門とマネキン(基準)
    const gate = S.props.gantry(3, 2.5, "teal");
    const fig = S.props.figure("bone");
    groups[1]!.add(gate, fig, S.props.mark(0.5, "teal"));
    for (const x of [-4.6, 4.6]) {
      const g2 = S.props.gantry(2.2, 2.1, "teal");
      g2.position.x = x;
      groups[1]!.add(g2);
    }
    // 3 層目: 奥の柱の列
    for (let k = -4; k <= 4; k++) {
      const c = S.props.column(4.2, 0.26);
      c.position.set(k * 2.6, 0, LAYERS[2].z);
      groups[2]!.add(c);
    }
    // 4 層目: 遠景の板(細い光の帯つき)
    const strip = S.mat.glow("teal", 1.6);
    for (let k = -6; k <= 6; k++) {
      const h = 4 + ((k * 7 + 13) % 5) * 0.8; // 固定の並び(乱数なし)
      const b = S.props.block(3.2, h, 0.3, S.mat.matte("graphite"));
      b.position.set(k * 4.4, 0, LAYERS[3].z);
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.05, 0.05),
        strip,
      );
      line.position.set(k * 4.4, h - 0.5, LAYERS[3].z + 0.2);
      groups[3]!.add(b, line);
    }

    S.camera.fov = 38;
    const base = {
      position: new THREE.Vector3(0, 1.5, CAM_Z),
      target: new THREE.Vector3(0, 1.3, 0),
    };
    applyTruck(S.camera, S.target, base, 0);
    const dRef = depthOf(LAYERS[REF].z);

    return {
      update(t, on) {
        const x = truckX(t, LOOP, AMP);
        applyTruck(S.camera, S.target, base, x);
        LAYERS.forEach((l, i) => {
          groups[i]!.position.x = on
            ? 0
            : sameSpeedOffset(x, depthOf(l.z), dRef);
        });
      },
      hud(t, on) {
        const x = truckX(t, LOOP, AMP);
        const speeds = LAYERS.map(
          (l) =>
            `${l.name} ×${fmt.num(on ? parallaxFactor(depthOf(l.z), dRef) : 1)}`,
        );
        return {
          tag: on
            ? "距離に反比例した速さ(本当の遠近)"
            : "すべて同じ速さ(1 枚の絵を滑らせる)",
          lines: [
            `CAM X ${fmt.num(x)} · 門までの距離 ${fmt.num(dRef, 1)}`,
            `画面の速さ ${speeds.join(" · ")}`,
          ],
        };
      },
      select: [fig],
      backstage: {
        position: new THREE.Vector3(-11, 9, 13),
        target: new THREE.Vector3(0, 1, -4),
      },
    };
  },
};
export default demo;
