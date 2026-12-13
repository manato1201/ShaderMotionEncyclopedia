/* オーロラのカーテン。夜空の板の前に丘と松と人影を置く。比較の off は「暗い空」(星だけ)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { AURORA_LOOP, createAuroraCurtainMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "aurora-curtain",
  still: 2.0,
  setup(S) {
    const studio = S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 48,
      keyIntensity: 1.2,
      rim: 0.6,
      env: 0.15,
      fogNear: 7,
      fogFar: 22,
      focus: new THREE.Vector3(0, 1.6, -1),
    });

    // 夜空の板(主役)。視野より大きく置き、端が見えないようにする
    const skyMat = studio.bind(createAuroraCurtainMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.5), skyMat);
    plate.position.set(0, 2.05, -2.6);
    S.scene.add(plate);

    // 丘の影: 潰した球を 2 つ重ねる
    const hillMat = S.mat.matte("ink");
    for (const [x, y, z, sx, sy] of [
      [-2.2, -0.18, -1.7, 3.2, 0.55],
      [2.4, -0.15, -1.45, 2.6, 0.42],
    ] as const) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), hillMat);
      hill.scale.set(sx, sy, 0.8);
      hill.position.set(x, y, z);
      hill.receiveShadow = true;
      S.scene.add(hill);
    }

    // 松の影: 円錐と幹の組み合わせを丘の稜線に並べる(位置は固定)
    const pine = (x: number, y: number, z: number, s: number): THREE.Group => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.22, 10), hillMat);
      trunk.position.y = 0.11;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.62, 14), hillMat);
      crown.position.y = 0.5;
      crown.castShadow = true;
      g.add(trunk, crown);
      g.position.set(x, y, z);
      g.scale.setScalar(s);
      return g;
    };
    for (const [x, y, z, s] of [
      [-3.1, 0.12, -1.75, 1.15],
      [-2.45, 0.3, -1.8, 0.9],
      [-1.7, 0.34, -1.65, 1.3],
      [-0.9, 0.22, -1.55, 0.8],
      [1.35, 0.2, -1.5, 1.0],
      [2.1, 0.26, -1.55, 1.25],
      [2.9, 0.16, -1.4, 0.85],
      [3.55, 0.05, -1.35, 1.1],
    ] as const) {
      S.scene.add(pine(x, y, z, s));
    }

    // 見上げる人影と立ち位置の印
    const figure = S.props.figure("bone");
    figure.scale.setScalar(0.9);
    figure.position.set(0.85, 0, -0.55);
    figure.rotation.y = Math.PI;
    S.scene.add(figure);
    const mark = S.props.mark(0.55, "teal");
    mark.position.set(0.85, 0.003, -0.55);
    S.scene.add(mark);
    const shadow = studio.contactShadow(0.5, 0.5);
    shadow.position.set(0.85, 0.004, -0.55);

    S.camera.fov = 34;
    S.camera.position.set(0.2, 1.7, 4.6);
    S.target.set(0, 1.75, -1);
    const basePos = S.camera.position.clone();

    const u = skyMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uAurora!.value = on ? 1 : 0;
        // カメラはごくわずかに横へ揺れる(時間係数は整数周期でループ一致)
        const a = (t / AURORA_LOOP) * TAU;
        S.camera.position.set(
          basePos.x + Math.sin(a) * 0.18,
          basePos.y + Math.sin(a * 2) * 0.03,
          basePos.z,
        );
      },
      hud(t, on) {
        return {
          tag: on ? "縦に揺れる緑のカーテン" : "暗い空",
          lines: [
            `t ${fmt.sec(((t % AURORA_LOOP) + AURORA_LOOP) % AURORA_LOOP)} / ${AURORA_LOOP}s`,
            on
              ? `intensity ${fmt.num(u.uIntensity!.value, 1)} · rayFreq ${fmt.num(u.uRayFreq!.value, 0)}`
              : "stars only",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uIntensity", label: "幕の明るさ", min: 0, max: 3, step: 0.1, value: 1.6, digits: 1, apply: (v) => (u.uIntensity!.value = v) },
        { key: "uRayFreq", label: "縦筋の細かさ", min: 40, max: 240, step: 2, value: 140, digits: 0, apply: (v) => (u.uRayFreq!.value = v) },
        { key: "uWaveAmp", label: "下端の波", min: 0, max: 0.25, step: 0.01, value: 0.1, digits: 2, apply: (v) => (u.uWaveAmp!.value = v) },
      ],
    };
  },
};
export default demo;
