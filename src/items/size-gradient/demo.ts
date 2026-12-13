/* 大きさの勾配。実寸 1.0 の同じ箱 6 個を間隔 1.9 で奥へ並べる。
   on は実寸が同じまま(透視で遠いほど小さく見える)、off は実寸を距離に比例させて画面上の大きさをそろえる。
   基準は 3 個目(index 2)で、どちらの状態でも実寸 1.0 のまま。カメラは 6 秒ループでわずかに揺れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  SIZE_GRADIENT,
  apparentSize,
  applySizeGradient,
  boxPosition,
  cameraSway,
  computeSizes,
} from "./three";
import type { Demo } from "../../demos/types";

const CAMERA_BASE = new THREE.Vector3(2.2, 1.7, 4.2);
const TARGET = new THREE.Vector3(0, 0.5, -3.6);
const FOV = 42;

const demo: Demo = {
  id: "size-gradient",
  still: 1.5,
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      fogNear: 16,
      fogFar: 38,
      shadowExtent: 8,
      focus: new THREE.Vector3(0, 0, -3.6),
    });

    // 同じ箱 6 個(形も色もそろえ、大きさの勾配だけが目立つようにする)
    const boxes: THREE.Group[] = [];
    for (let i = 0; i < SIZE_GRADIENT.count; i++) {
      const g = new THREE.Group();
      const body = S.props.block(
        SIZE_GRADIENT.baseSize,
        SIZE_GRADIENT.baseSize,
        SIZE_GRADIENT.baseSize,
        S.mat.ceramic("bone"),
      );
      // 上面の細い帯で高さの読み取りを助ける(差し色はこの 1 色だけ)
      const cap = S.props.block(1.02, 0.06, 1.02, S.mat.glow("amber", 1.6));
      cap.position.y = SIZE_GRADIENT.baseSize - 0.03;
      g.add(body, cap);
      g.position.copy(boxPosition(i, SIZE_GRADIENT.spacing));
      S.scene.add(g);
      boxes.push(g);
    }

    // 基準の箱(3 個目)の足元の印。どちらの状態でも実寸が変わらない
    const mark = S.props.mark(0.8, "amber");
    mark.position.copy(boxPosition(SIZE_GRADIENT.referenceIndex, SIZE_GRADIENT.spacing));
    mark.position.y = 0.003;
    S.scene.add(mark);

    const placeCamera = (t: number) => {
      S.camera.position.copy(CAMERA_BASE).add(cameraSway(t, SIZE_GRADIENT.loop));
      S.camera.fov = FOV;
      S.camera.updateProjectionMatrix();
      S.target.copy(TARGET);
    };
    placeCamera(0);
    applySizeGradient(boxes, S.camera.position, SIZE_GRADIENT, true);

    return {
      update(t, on) {
        placeCamera(t);
        // off では揺れたカメラ位置から距離を測り直すので、揺れの間も画面上の大きさがそろったままになる
        applySizeGradient(boxes, S.camera.position, SIZE_GRADIENT, on);
      },
      hud(t, on) {
        const camPos = CAMERA_BASE.clone().add(cameraSway(t, SIZE_GRADIENT.loop));
        const { sizes, distances } = computeSizes(
          boxes.map((b) => b.position),
          camPos,
          SIZE_GRADIENT,
          on,
        );
        const near = 0;
        const far = SIZE_GRADIENT.count - 1;
        const ratio =
          apparentSize(sizes[far]!, distances[far]!) /
          apparentSize(sizes[near]!, distances[near]!);
        return {
          tag: on ? "遠いほど小さく(実寸は同じ)" : "同じ大きさ(実寸は距離に比例)",
          lines: [
            `実寸 手前 ${fmt.num(sizes[near]!)} · 奥 ${fmt.num(sizes[far]!)}`,
            `見かけ比 奥/手前 ${fmt.num(ratio)} · 距離 手前 ${fmt.num(distances[near]!)} · 奥 ${fmt.num(distances[far]!)}`,
          ],
        };
      },
      select: [boxes[0]!, boxes[SIZE_GRADIENT.count - 1]!],
      backstage: {
        position: new THREE.Vector3(-8.5, 5.5, 3.5),
        target: new THREE.Vector3(0, 0.4, -3.8),
      },
    };
  },
};
export default demo;
