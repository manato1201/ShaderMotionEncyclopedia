/* 自動露出。明るい窓と暗い室内を行き来する実景で、
   off は白飛び・黒潰れ、on は露出が追従して被写体が読める明るさに保たれる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;

const demo: Demo = {
  id: "auto-exposure-histogram",
  still: 3.2,
  setup(S) {
    const studio = S.studio({
      floor: "plain",
      keyIntensity: 2.4,
      env: 0.25,
      focus: new THREE.Vector3(0, 1.3, 0),
    });

    // 部屋: 奥の大きな窓(明るい外)と室内の家具・人物
    const wallMat = S.track(new THREE.MeshStandardMaterial({ color: "#8a7f72", roughness: 0.95 }));
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), wallMat);
    backWall.position.set(0, 2.5, -3.2);
    backWall.receiveShadow = true;
    S.scene.add(backWall);

    const windowMat = S.track(new THREE.MeshStandardMaterial({
      color: "#dfeef5", emissive: "#cfe8f7", emissiveIntensity: 1.6, roughness: 0.4,
    }));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.0), windowMat);
    win.position.set(-2.1, 2.3, -3.15);
    S.scene.add(win);
    const frameMat = S.mat.matte("graphite");
    for (const x of [-3.9, -2.1, -0.3]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.1, 0.06), frameMat);
      bar.position.set(x, 2.3, -3.1);
      S.scene.add(bar);
    }
    // 窓の外の建物シルエット
    const cityMat = S.track(new THREE.MeshStandardMaterial({ color: "#7d94a6", roughness: 0.9 }));
    for (const [x, h, w] of [[-3.2, 1.6, 0.8], [-2.3, 2.3, 0.7], [-1.3, 1.3, 0.9]] as const) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), cityMat);
      b.position.set(x, 0.8 + h / 2, -3.12);
      S.scene.add(b);
    }

    const sofa = S.props.block(2.2, 0.75, 0.9, S.mat.ceramic("#7a4a3a"));
    sofa.position.set(1.9, 0, -1.7);
    const table = S.props.block(1.5, 0.12, 0.8, S.mat.ceramic("bone"));
    table.position.set(0.2, 0.62, -0.4);
    const figure = S.props.figure("bone");
    figure.position.set(0.9, 0, 0.5);
    figure.rotation.y = -0.4;
    const plantPot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.4, 16),
      S.mat.ceramic("coral"),
    );
    plantPot.position.set(-3.4, 0.2, -1.2);
    plantPot.castShadow = true;
    const plant = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 20, 14),
      S.track(new THREE.MeshStandardMaterial({ color: "#3f7a44", roughness: 1 })),
    );
    plant.position.set(-3.4, 0.95, -1.2);
    plant.castShadow = true;
    S.scene.add(sofa, table, figure, plantPot, plant);

    S.camera.fov = 40;
    S.camera.position.set(0.4, 2.0, 6.2);
    S.target.set(-0.4, 1.5, -1);

    // 光源の基準値。場面の明るさ B と露出補正を掛けて毎フレーム決める
    const lights = [studio.key, studio.pool, studio.hemi, studio.rim];
    const baseIntensity = lights.map((l) => l.intensity);
    const bg = new THREE.Color("#20242a");

    const state = (t: number, on: boolean) => {
      const u = ((t / LOOP) % 1 + 1) % 1;
      // 場面輝度: 暗い室内(-1.8EV)⇄明るい窓辺(+2.2EV)を 1 周期で往復
      const swing = Math.sin(u * TAU - Math.PI / 2) * 0.5 + 0.5; // 0..1
      const ev = lerp(-1.8, 2.2, swing);
      // 自動露出は少し遅れて追従する(位相をずらした同じ波で近似)
      const lagSwing = Math.sin((u - 0.045) * TAU - Math.PI / 2) * 0.5 + 0.5;
      const lagEV = lerp(-1.8, 2.2, lagSwing);
      const comp = on ? clamp(-lagEV, -2.2, 1.8) : 0;
      return { ev, comp };
    };

    return {
      update(t, on) {
        const { ev, comp } = state(t, on);
        const gain = Math.pow(2, ev + comp);
        lights.forEach((l, i) => (l.intensity = baseIntensity[i]! * gain));
        windowMat.emissiveIntensity = 1.6 * Math.pow(2, ev + comp);
        S.scene.background = bg.clone().multiplyScalar(clamp(gain, 0.15, 3));
        // 明るい側へ寄るときは窓へ、暗い側では室内へカメラが少し向く
        const swing = clamp((ev + 1.8) / 4, 0, 1);
        S.target.x = lerp(0.7, -1.6, swing);
      },
      hud(t, on) {
        const { ev, comp } = state(t, on);
        const sign = (v: number) => `${v >= 0 ? "+" : ""}${fmt.num(v, 1)}`;
        return {
          tag: on ? "露出が追従して被写体が読める" : "露出固定で白飛び・黒潰れ",
          lines: [
            `場面 ${sign(ev)}EV · 補正 ${sign(comp)}EV`,
            `結果 ${sign(ev + comp)}EV · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [figure],
    };
  },
};
export default demo;
