/* 横移動(トラック)。奥行きの違う 3 列(手前の箱・中ほどの柱・奥の柱)の前を、
   カメラが向きを変えずに横へ平行移動する。比較の off は固定カメラ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  apparentShiftDeg,
  applyTruck,
  truckOffset,
  type TruckSlide,
} from "./three";
import type { Demo } from "../../demos/types";

// カメラは z=8。列ごとの奥行き方向の距離は 手前 8-3=5.0 / 中 8-(-1)=9.0 / 奥 8-(-5)=13.0
const FRONT_Z = 3;
const MID_Z = -1;
const BACK_Z = -5;
const CAMERA_Z = 8;

const demo: Demo = {
  id: "truck-slide",
  still: 3.0,
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 45,
      fogNear: 14,
      fogFar: 32,
      shadowExtent: 8,
      focus: new THREE.Vector3(0, 1, MID_Z),
    });

    // 手前の列: 箱。中央の 1 つだけ差し色にして、ずれの大きさを追えるようにする
    let frontCenter: THREE.Mesh | null = null;
    for (const x of [-2.2, 0, 2.2]) {
      const center = x === 0;
      const box = S.props.block(
        center ? 1.0 : 0.9,
        center ? 1.15 : 1.0,
        0.9,
        center ? S.mat.plastic("amber") : S.mat.ceramic("bone"),
      );
      box.position.set(x, 0, FRONT_Z);
      S.scene.add(box);
      if (center) frontCenter = box;
    }
    // 中ほどの列: 柱
    for (const x of [-2.8, 0, 2.8]) {
      const c = S.props.column(2.6);
      c.position.set(x, 0, MID_Z);
      S.scene.add(c);
    }
    // 奥の列: 背の高い柱と、その上の横木
    for (const x of [-3.4, 0, 3.4]) {
      const c = S.props.column(3.4);
      c.position.set(x, 0, BACK_Z);
      S.scene.add(c);
    }
    const lintel = S.props.block(7.6, 0.35, 0.5, S.mat.matte("graphite"));
    lintel.position.set(0, 3.36, BACK_Z);
    S.scene.add(lintel);

    const truck: TruckSlide = {
      basePosition: new THREE.Vector3(0, 1.6, CAMERA_Z),
      baseTarget: new THREE.Vector3(0, 1.6, CAMERA_Z - 12),
      amplitude: 1.6,
      loop: 6,
      fov: 42,
    };
    applyTruck(S.camera, S.target, truck, 0);

    return {
      update(t, on) {
        const dx = on ? truckOffset(t, truck.amplitude, truck.loop) : 0;
        applyTruck(S.camera, S.target, truck, dx);
      },
      hud(t, on) {
        const dx = on ? truckOffset(t, truck.amplitude, truck.loop) : 0;
        const front = Math.abs(apparentShiftDeg(dx, CAMERA_Z - FRONT_Z));
        const back = Math.abs(apparentShiftDeg(dx, CAMERA_Z - BACK_Z));
        return {
          tag: on ? "横へ平行移動(向きは固定)" : "固定カメラ",
          lines: [
            `CAM X ${fmt.num(dx)} · FOV ${fmt.deg(truck.fov)}`,
            `見かけのずれ 手前 ${fmt.deg(front, 1)} · 奥 ${fmt.deg(back, 1)} · 差 ${fmt.deg(front - back, 1)}`,
          ],
        };
      },
      select: frontCenter ? [frontCenter] : [],
      backstage: {
        position: new THREE.Vector3(-9, 6, 9),
        target: new THREE.Vector3(0, 1, -1),
      },
    };
  },
};
export default demo;
