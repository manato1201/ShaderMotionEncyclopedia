/* 異方性の鏡面。台座の上で傾いて揺れる、同心円に磨いた金属の円盤。
   比較の off は「丸いハイライト(N·H)」、on は「筋の向きで伸ばす(Kajiya-Kay 型の T·H)」。同じ指数・同じ強さで比べる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, deg, rad } from "../../kit/math";
import { brushedDisc, createAnisoMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;
const TILT = 45; // 円盤の傾き(度)の中心

const demo: Demo = {
  id: "aniso-highlight",
  still: 3,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 40, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.5, "amber");
    S.scene.add(ped, S.props.mark(1.2, "amber"));
    const top = ped.userData.top as number;

    const mat = studio.bind(S.track(createAnisoMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // 支柱(鏡面の細い棒)と、その先で傾く円盤
    const rodLen = 0.62;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, rodLen, 24), S.mat.chrome());
    rod.position.y = top + rodLen / 2;
    rod.castShadow = true;
    const pivot = new THREE.Group();
    pivot.position.y = top + rodLen;
    const tilt = new THREE.Group();
    pivot.add(tilt);
    const discGeo = brushedDisc(0.66, 0.06);
    discGeo.translate(0, -0.03, 0);
    const disc = new THREE.Mesh(discGeo, mat);
    disc.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.07, 48), S.mat.chrome());
    hub.position.y = 0.06;
    hub.castShadow = true;
    tilt.add(disc, hub);
    S.scene.add(rod, pivot);

    S.camera.fov = 30;
    S.camera.position.set(0.35, 2.3, 3.9);
    S.target.set(0, top + 0.5, 0);

    const pose = (t: number) => {
      const a = (t / LOOP) * TAU;
      return { yaw: 0.35 + 0.45 * Math.sin(a), tilt: rad(TILT + 10 * Math.cos(a)) };
    };
    return {
      update(t, on) {
        const p = pose(t);
        pivot.rotation.y = p.yaw;
        tilt.rotation.x = p.tilt;
        u.uAnisoOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        const p = pose(t);
        const n = fmt.num(u.uShininess!.value, 0);
        return {
          tag: on ? "筋の向きで伸ばす(Kajiya-Kay)" : "丸いハイライト(N·H)",
          lines: [
            on ? `spec = sin(T,H)^${n}` : `spec = (N·H)^${n}`,
            `tilt ${fmt.deg(deg(p.tilt))} · yaw ${fmt.deg(deg(p.yaw))}`,
          ],
        };
      },
      select: [disc],
      uniforms: [
        { key: "uShininess", label: "鋭さ(指数)", min: 8, max: 300, step: 1, value: 150, digits: 0, apply: (v) => (u.uShininess!.value = v) },
        { key: "uSpecStrength", label: "鏡面の明るさ", min: 0, max: 3, step: 0.05, value: 1.6, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
        { key: "uShift", label: "筋の傾き(ずらし)", min: -0.4, max: 0.4, step: 0.01, value: 0, digits: 2, apply: (v) => (u.uShift!.value = v) },
        { key: "uHairline", label: "磨きの筋の濃さ", min: 0, max: 1, step: 0.01, value: 0.5, digits: 2, apply: (v) => (u.uHairline!.value = v) },
      ],
    };
  },
};
export default demo;
