
/* 吹雪。雪原の小屋と松の前を横風の雪と霞が横切る。off は穏やかな雪。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract, rng } from "../../kit/math";
import { BLIZZARD_LOOP, createBlizzardMaterial } from "./three";
import { cabin, snowGround, snowPine } from "../../kit/dressing";
import { createSprites } from "../../kit/sprites";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "blizzard",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -30, keyElevation: 40, keyIntensity: 1.4, env: 0.25, fogNear: 5, fogFar: 16, focus: new THREE.Vector3(0, 1.2, -1) });
    const skyMat = studio.bind(createBlizzardMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), skyMat);
    plate.position.set(0, 2.4, -3.4);
    S.scene.add(plate);
    S.scene.add(snowGround(30));
    const house = cabin(S.mat.glow("#ffb056", 2.4));
    house.position.set(-1.9, 0.08, -1.5);
    house.rotation.y = 0.25;
    S.scene.add(house);
    // 松: 風で少し傾く
    const pines: THREE.Group[] = [];
    for (const [x, z, s] of [[1.6, -1.9, 1.25], [2.7, -1.5, 1.0], [0.7, -2.2, 0.85], [3.6, -2.1, 1.4]] as const) {
      const pine = snowPine(s, x);
      pine.position.set(x, 0, z);
      pines.push(pine);
      S.scene.add(pine);
    }
    // 風に身をかがめる人物
    const figure = S.props.figure("#c7503f");
    figure.position.set(0.35, 0, -0.35);
    figure.rotation.y = -0.7;
    S.scene.add(figure);
    // 雪片パーティクル(3層・固定シード)
    const N = 900;
    const rand = rng(20261218);
    const seeds = Array.from({ length: N }, () => [rand(), rand(), rand(), rand()] as const);
    const flakes = createSprites(N, "glow");
    S.track(flakes);
    S.scene.add(flakes);
    const white = new THREE.Color("#eef4ff");
    const at = new THREE.Vector3(), dir = new THREE.Vector3();
    S.camera.fov = 38;
    S.camera.position.set(0.4, 1.9, 5.2);
    S.target.set(0, 1.35, -1);
    const u = skyMat.uniforms as Record<string, THREE.IUniform<number>>;
    let wind = 0;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        wind = on ? 3.2 : 0.35;
        const fall = on ? 1.1 : 0.55;
        for (let i = 0; i < N; i++) {
          const [a, b, c, d] = seeds[i]!;
          const layer = 0.5 + c;
          const x = -5 + fract(a + (t / BLIZZARD_LOOP) * (on ? 3 : 1) * layer) * 10;
          const y = fract(b - (t / BLIZZARD_LOOP) * fall * layer) * 4.2;
          at.set(x + Math.sin(t / BLIZZARD_LOOP * TAU * 2 + d * TAU) * 0.15, y, -2.6 + c * 3.4);
          // 強風のときは流れる向きに伸びる
          dir.set(1, -0.28, 0).normalize();
          const size = 0.016 + 0.03 * c * c;
          flakes.put(i, at, size, white, 0.95, 0, on ? dir : undefined, on ? 3.2 : 1);
        }
        flakes.done();
        const lean = on ? 0.16 + Math.sin(t / BLIZZARD_LOOP * TAU * 2) * 0.03 : 0.02;
        figure.rotation.z = lean;
        for (const p of pines) p.rotation.z = on ? 0.05 + Math.sin(t / BLIZZARD_LOOP * TAU * 2 + p.position.x) * 0.015 : 0.005;
      },
      hud(t, on) {
        return {
          tag: on ? "横殴りの吹雪" : "穏やかに降る雪",
          lines: [
            `t ${fmt.sec(((t % BLIZZARD_LOOP) + BLIZZARD_LOOP) % BLIZZARD_LOOP)} / ${BLIZZARD_LOOP}s`,
            `風速 横 ${fmt.num(wind, 1)} · 雪片 ${N} 個`,
          ],
        };
      },
      select: [house],
      uniforms: [
        { key: "uIntensity", label: "霞の濃さ", min: 0.3, max: 1.6, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
