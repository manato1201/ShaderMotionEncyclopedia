/* 弧を描く動き。主役のカプセルが A(-1.6, 1.0) と B(1.6, 1.0) の間を往復し、
   小さな印 13 個が軌跡を描く。比較の off は「直線で動く」、on は高さ 0.9 の円弧。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  ARC_A,
  ARC_B,
  ARC_LENGTH,
  CHORD_LENGTH,
  arcLift,
  arcPoint,
  arcProgress,
  arcTangent,
} from "./three";
import type { Demo } from "../../demos/types";

const MARKS = 13; // 軌跡の印の数(u=0..1 を 12 等分)

const demo: Demo = {
  id: "arc-motion",
  still: 1.8, // 往路の真ん中。弧の頂点(高さ 1.9)にいる瞬間
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      fogNear: 12,
      fogFar: 36,
      shadowExtent: 7,
      focus: new THREE.Vector3(0, 0.8, 0),
    });
    S.camera.position.set(0, 2.0, 7.2);
    S.camera.fov = 42;
    S.camera.updateProjectionMatrix();
    S.target.set(0, 1.15, 0);

    // 両端の台(A と B の真下)。高さ 1.0 で、主役の中心が台の天面に来る
    for (const end of [ARC_A, ARC_B]) {
      const stand = S.props.block(0.55, 1.0, 0.55, S.mat.matte("graphite"));
      stand.position.set(end.x, 0, 0);
      const mark = S.props.mark(0.5, "amber");
      mark.position.set(end.x, 0.003, 0);
      S.scene.add(stand, mark);
    }

    // 軌跡の印。on では円弧の上、off では直線の上に並び直す
    const dots: THREE.Mesh[] = [];
    const dotGeo = new THREE.SphereGeometry(0.04, 16, 12);
    for (let i = 0; i < MARKS; i++) {
      const dot = new THREE.Mesh(dotGeo, S.mat.glow("amber", 1.6));
      dots.push(dot);
      S.scene.add(dot);
    }

    // 主役: 向きが分かるよう、少し伸びたカプセルにする(軸は Y)
    const hero = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.21, 0.34, 8, 32),
      S.mat.ceramic("amber"),
    );
    hero.castShadow = true;
    hero.receiveShadow = true;
    S.scene.add(hero);

    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    return {
      update(t, on) {
        const { u, dir } = arcProgress(t);
        arcPoint(u, on, pos);
        hero.position.copy(pos);
        // カプセルの軸(Y)を進む向きへ合わせる。弧では向きが回り、直線では水平のまま
        arcTangent(u, on, dir, tan);
        hero.quaternion.setFromUnitVectors(up, tan);
        for (let i = 0; i < MARKS; i++) {
          arcPoint(i / (MARKS - 1), on, dots[i]!.position);
        }
      },
      hud(t, on) {
        const { u } = arcProgress(t);
        return {
          tag: on ? "弧を描いて動く(高さ 0.9 の円弧)" : "直線で動く(弦の上)",
          lines: [
            `U ${fmt.num(u)} · 弦からの高さ ${fmt.num(arcLift(u, on))}`,
            on
              ? `弦 ${fmt.num(CHORD_LENGTH)} · 弧長 ${fmt.num(ARC_LENGTH)}`
              : `直線 ${fmt.num(CHORD_LENGTH)} · 高さ 0.00`,
          ],
        };
      },
      select: [hero],
      backstage: {
        position: new THREE.Vector3(-6.5, 4.5, 7.5),
        target: new THREE.Vector3(0, 1.0, 0),
      },
    };
  },
};
export default demo;
