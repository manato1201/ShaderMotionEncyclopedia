/* 水たまりの反射。雨の夜の路地: 奥の壁にネオン看板 3 色と窓明かり、手前の路面に水たまりが映す。
   比較の off は「乾いたアスファルト」(雨も止む)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod } from "../../kit/math";
import { LOOP, createPuddleMaterial } from "./three";
import type { Demo } from "../../demos/types";

const RAIN = 420;
const demo: Demo = {
  id: "puddle-reflection",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -30, keyElevation: 40, keyIntensity: 0.7, rim: 0.5, env: 0.1, fogNear: 8, fogFar: 20, focus: new THREE.Vector3(0, 0.6, -1) });
    // 路面(主役)
    const groundMat = studio.bind(createPuddleMaterial());
    const groundGeo = new THREE.PlaneGeometry(9, 7, 1, 1);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.set(0, 0, -0.5);
    S.scene.add(ground);
    // 奥の建物と窓明かり
    const wallMat = S.mat.matte("#232830");
    const wall = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.6, 0.4), wallMat);
    wall.position.set(0, 2.3, -3.4);
    wall.receiveShadow = true;
    S.scene.add(wall);
    for (let i = 0; i < 42; i++) {
      const lit = hash1(i, 7) > 0.45;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.46),
        lit ? S.mat.glow(hash1(i, 9) > 0.5 ? "#ffd9a0" : "#bfe3ff", 1.1) : S.mat.matte("#14181e"));
      win.position.set(-4.1 + (i % 14) * 0.63, 0.75 + Math.floor(i / 14) * 1.15, -3.19);
      S.scene.add(win);
    }
    // ネオン看板 3 本(映り込みの筋の x と一致させる)
    const signs: [number, string][] = [[-2.2, "#ff408c"], [0.4, "#26f2d8"], [2.3, "#ff9e33"]];
    for (const [x, c] of signs) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.08), S.mat.glow(c, 3.2));
      bar.position.set(x, 1.75, -3.12);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.08), S.mat.glow(c, 2.2));
      cap.position.set(x, 2.95, -3.12);
      S.scene.add(bar, cap);
      const light = new THREE.PointLight(c, 5, 6, 1.8);
      light.position.set(x, 1.8, -2.6);
      S.scene.add(light);
    }
    // 傘を差す人影
    const figure = S.props.figure("ink");
    figure.position.set(1.55, 0, 0.7);
    figure.rotation.y = -0.5;
    const umbrella = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.22, 24, 1, true), S.mat.plastic("#31435c"));
    umbrella.position.set(1.5, 1.92, 0.72);
    umbrella.castShadow = true;
    S.scene.add(figure, umbrella);
    // 雨粒(線分)。落下速度 2 × ループ 6 秒 = 12 で高さ 4 の剰余がそろい、ループが一致する
    const rainPos = new Float32Array(RAIN * 6);
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainGeo,
      new THREE.LineBasicMaterial({ color: "#9fc4e8", transparent: true, opacity: 0.45 }));
    rain.frustumCulled = false;
    S.scene.add(rain);
    S.camera.fov = 38;
    S.camera.position.set(0.3, 2.1, 5.4);
    S.target.set(0, 0.75, -1.2);
    const u = groundMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        rain.visible = on;
        if (on) {
          for (let i = 0; i < RAIN; i++) {
            const x = -4.4 + hash1(i, 21) * 8.8;
            const z = -3.1 + hash1(i, 22) * 6.2;
            const y = mod(hash1(i, 23) * 4 - t * 2, 4);
            rainPos.set([x, y, z, x + 0.02, y + 0.16, z], i * 6);
          }
          rainGeo.attributes.position!.needsUpdate = true;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "ネオンを映す水たまり" : "乾いたアスファルト",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            on ? `wet ${fmt.pct(u.uWet!.value)} · ripple ${fmt.num(u.uRipple!.value, 2)} · 雨 ${RAIN} 本` : "映り込みなし",
          ],
        };
      },
      select: [ground],
      uniforms: [
        { key: "uWet", label: "濡れ具合(水たまりの広さ)", min: 0, max: 1, step: 0.01, value: 0.65, digits: 2, apply: (v) => (u.uWet!.value = v) },
        { key: "uRipple", label: "波紋の強さ", min: 0, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uRipple!.value = v) },
      ],
    };
  },
};
export default demo;
