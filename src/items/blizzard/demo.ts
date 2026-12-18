
/* 吹雪。雪原の小屋と松の前を横風の雪と霞が横切る。off は穏やかな雪。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract, rng } from "../../kit/math";
import { BLIZZARD_LOOP, createBlizzardMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "blizzard",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -30, keyElevation: 40, keyIntensity: 1.4, env: 0.25, fogNear: 5, fogFar: 16, focus: new THREE.Vector3(0, 1.2, -1) });
    const skyMat = studio.bind(createBlizzardMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(11, 6), skyMat);
    plate.position.set(0, 2.4, -3.4);
    S.scene.add(plate);
    // 雪の地面の盛り上がり
    const snowMat = S.mat.matte("#e8eef6");
    for (const [x, z, sx] of [[-2.6, -1.6, 3.4], [2.8, -1.4, 3.0], [0, -2.4, 4.2]] as const) {
      const drift = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), snowMat);
      drift.scale.set(sx, 0.32, 1.1);
      drift.position.set(x, -0.08, z);
      drift.receiveShadow = true;
      S.scene.add(drift);
    }
    // 小屋: 壁・三角屋根・煙突・窓の明かり
    const cabin = new THREE.Group();
    const walls = S.props.block(1.7, 1.05, 1.2, S.mat.matte("#6b4a33"));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.75, 4), S.mat.matte("#eef3f9"));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1, 0.85);
    roof.position.y = 1.42;
    roof.castShadow = true;
    const chimney = S.props.block(0.22, 0.55, 0.22, S.mat.matte("#8d939b"));
    chimney.position.set(0.45, 1.45, 0);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), S.mat.glow("#ffb056", 2.4));
    win.position.set(-0.35, 0.58, 0.61);
    cabin.add(walls, roof, chimney, win);
    cabin.position.set(-1.9, 0.05, -1.5);
    cabin.rotation.y = 0.25;
    S.scene.add(cabin);
    // 松: 風で少し傾く
    const pines: THREE.Group[] = [];
    const pineMat = S.mat.matte("#23483a");
    for (const [x, z, s] of [[1.6, -1.9, 1.25], [2.7, -1.5, 1.0], [0.7, -2.2, 0.85], [3.6, -2.1, 1.4]] as const) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 10), S.mat.matte("#4a3423"));
      trunk.position.y = 0.25;
      g.add(trunk);
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55 - i * 0.13, 0.85, 14), pineMat);
        cone.position.y = 0.75 + i * 0.42;
        cone.castShadow = true;
        g.add(cone);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.4 - i * 0.1, 0.4, 14), snowMat);
        cap.position.y = 0.95 + i * 0.42;
        g.add(cap);
      }
      g.position.set(x, 0, z);
      g.scale.setScalar(s);
      pines.push(g);
      S.scene.add(g);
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
    const pos = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.045, transparent: true, opacity: 0.9, depthWrite: false }));
    S.scene.add(points);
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
          pos[i * 3] = x + Math.sin(t / BLIZZARD_LOOP * TAU * 2 + d * TAU) * 0.15;
          pos[i * 3 + 1] = y;
          pos[i * 3 + 2] = -2.6 + c * 3.4;
        }
        geo.attributes.position!.needsUpdate = true;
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
      select: [cabin],
      uniforms: [
        { key: "uIntensity", label: "霞の濃さ", min: 0.3, max: 1.6, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
