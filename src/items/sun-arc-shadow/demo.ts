/* 日の弧と影の回り: 日時計のように柱を立て、手前に時刻の目盛り、横に門形の枠を置く。
   on は太陽(キーライト)が傾いた弧を東から西へ渡り、影が西 → 北(手前)→ 東へ回りながら、朝夕は長く昼は短くなる。
   off は光が昼過ぎの位置で止まったまま。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  applySun,
  elevationDeg,
  shadowLength,
  sunAngle,
  sunDirection,
  type SunArc,
} from "./three";
import type { Demo } from "../../demos/types";

const ARC: SunArc = { tilt: 30, from: -15, to: 195, loop: 12 };
const FIXED_PHI = 60; // off の光の角度
const GNOMON_H = 2.2;
const SUN_R = 7.5;
const KEY = 2.8;

const demo: Demo = {
  id: "sun-arc-shadow",
  still: 3.0,
  setup(S) {
    const focus = new THREE.Vector3(0, 0, 0);
    const studio = S.studio({
      keyIntensity: KEY,
      shadowExtent: 9,
      rim: 0.5,
      focus,
    });

    // 日時計の柱(影を落とす針)
    const gnomon = S.props.column(GNOMON_H, 0.16);
    S.scene.add(gnomon);
    // 時刻の目盛り(柱の手前の半円。正午だけ差し色)
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI - (k / 12) * Math.PI; // 西(−X)から東(+X)へ、手前側の半円
      const noon = k === 6;
      const m = S.props.block(
        0.09,
        0.04,
        noon ? 0.5 : 0.32,
        noon ? S.mat.glow("amber", 1.6) : S.mat.matte("stone"),
      );
      m.position.set(Math.cos(a) * 3.0, 0, Math.sin(a) * 3.0);
      m.rotation.y = Math.PI / 2 - a;
      S.scene.add(m);
    }
    const dial = new THREE.Mesh(
      new THREE.RingGeometry(2.75, 2.78, 96, 1, Math.PI, Math.PI),
      S.mat.glow("stone", 0.6),
    );
    dial.rotation.x = -Math.PI / 2; // 上向きの面で、手前(+Z)側の半円
    dial.position.y = 0.003;
    S.scene.add(dial);
    // 横の門形の枠(影の形が変わる大きな物)
    const gate = S.props.gantry(1.8, 2.0, "amber");
    gate.position.set(-2.6, 0, -1.4);
    gate.rotation.y = 0.5;
    S.scene.add(gate);

    // 太陽の通り道(細い弧)と太陽の玉
    const path = new THREE.CatmullRomCurve3(
      Array.from({ length: 25 }, (_, i) =>
        sunDirection(i * 7.5, ARC.tilt).multiplyScalar(SUN_R),
      ),
    );
    const arc = new THREE.Mesh(
      new THREE.TubeGeometry(path, 96, 0.012, 6, false),
      S.mat.glow("amber", 0.8),
    );
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 32, 16),
      S.mat.glow("amber", 4),
    );
    S.scene.add(arc, sun);

    S.camera.fov = 40;
    S.camera.position.set(1.6, 5.4, 8.4);
    S.target.set(0, 0.5, 0.6);

    const dir = new THREE.Vector3();
    const phiOf = (t: number, on: boolean) =>
      on ? sunAngle(t, ARC) : FIXED_PHI;

    return {
      update(t, on) {
        sunDirection(phiOf(t, on), ARC.tilt, dir);
        // ラボの「光の強さ」は溜まり光の強さ(2.2 × 倍率)から読み取って合わせる
        applySun(studio.key, focus, dir, KEY * (studio.pool.intensity / 2.2));
        sun.position.copy(dir).multiplyScalar(SUN_R);
        sun.visible = dir.y > -0.02;
      },
      hud(t, on) {
        const d = sunDirection(phiOf(t, on), ARC.tilt);
        const len = shadowLength(GNOMON_H, d);
        return {
          tag: on ? "日の弧(影が回り、伸び縮みする)" : "光が止まったまま",
          lines: [
            `φ ${fmt.deg(phiOf(t, on), 0)} · 仰角 ${fmt.deg(elevationDeg(d), 1)}`,
            `柱 ${GNOMON_H} の影 ${Number.isFinite(len) ? fmt.num(len) : "なし(夜)"}`,
          ],
        };
      },
      select: [gnomon],
      backstage: {
        position: new THREE.Vector3(-11, 9, 11),
        target: new THREE.Vector3(0, 2, -1),
      },
    };
  },
};
export default demo;
