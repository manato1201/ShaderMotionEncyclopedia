/* 車の塗装フレーク。スタジオで車体をゆっくり回し、フレークのきらめきを見せる。
   比較の off は「つや消しの単色塗装」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { mod } from "../../kit/math";
import {
  LOOP, carBodyGeometry, carCabinGeometry, createCarPaintFlakeMaterial, skyDome,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "car-paint-flake",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -42, keyElevation: 46, env: 0.55, fogNear: 13, fogFar: 32, focus: new THREE.Vector3(0, 0.7, 0) });
    S.scene.add(S.track(skyDome("#3d4a5c", "#c8ccd2")));
    S.scene.fog = new THREE.Fog("#aeb4bc", 13, 32);
    // スタジオの床とソフトボックス
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 56).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#33373d", roughness: 0.32, metalness: 0.25 })),
    );
    floor.receiveShadow = true;
    S.scene.add(floor);
    for (const [x, y, z, ry] of [[-5.2, 4.4, -4.2, 0.7], [5.4, 4.8, -3.8, -0.7], [0, 6.0, -5.4, 0]] as const) {
      const softbox = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.1), S.mat.glow("#f4f7fa", 1.5));
      softbox.position.set(x, y, z);
      softbox.rotation.y = ry;
      softbox.rotation.x = 0.35;
      S.scene.add(softbox);
    }
    // 車体(主役)
    const car = new THREE.Group();
    const paintMat = studio.bind(S.track(createCarPaintFlakeMaterial()));
    const u = paintMat.uniforms as Record<string, THREE.IUniform<number>>;
    const body = new THREE.Mesh(S.track(carBodyGeometry()), paintMat);
    body.castShadow = body.receiveShadow = true;
    car.add(body);
    const cabin = new THREE.Mesh(
      S.track(carCabinGeometry()),
      S.track(new THREE.MeshPhysicalMaterial({ color: "#141c24", roughness: 0.08, metalness: 0.1, clearcoat: 1 })),
    );
    cabin.castShadow = true;
    car.add(cabin);
    // 車輪
    const tireMat = S.mat.rubber();
    const hubMat = S.mat.metal("#c8ccd2");
    const wheels: THREE.Group[] = [];
    for (const [x, z] of [[1.28, 0.78], [1.28, -0.78], [-1.28, 0.78], [-1.28, -0.78]] as const) {
      const wheel = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.115, 14, 36), tireMat);
      tire.castShadow = true;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.10, 24), hubMat);
      hub.rotation.x = Math.PI / 2;
      wheel.add(tire, hub);
      for (let k = 0; k < 5; k++) {
        const spoke = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.36, 0.06, 2, 0.02), hubMat);
        spoke.rotation.z = (k / 5) * Math.PI * 2;
        spoke.position.z = z > 0 ? 0.045 : -0.045;
        wheel.add(spoke);
      }
      wheel.position.set(x, 0.415, z);
      wheels.push(wheel);
      car.add(wheel);
    }
    // ライト・グリル・ミラー・ドアハンドル
    const headMat = S.mat.glow("#eaf2ff", 2.2);
    for (const s of [-1, 1]) {
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), headMat);
      head.scale.set(0.7, 0.62, 1.5);
      head.position.set(2.08, 0.72, s * 0.52);
      car.add(head);
      const tail = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.10, 0.52, 2, 0.03), S.mat.glow("#e83a30", 1.9));
      tail.position.set(-2.12, 0.74, s * 0.5);
      car.add(tail);
      const mirror = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.11, 0.07, 2, 0.03), paintMat);
      mirror.position.set(0.92, 1.12, s * 0.88);
      mirror.castShadow = true;
      car.add(mirror);
      const handle = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.035, 0.03, 2, 0.015), hubMat);
      handle.position.set(-0.15, 0.86, s * 0.86);
      car.add(handle);
      const skirt = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.10, 0.06, 2, 0.02), S.mat.matte("#1c1e22"));
      skirt.position.set(0, 0.30, s * 0.83);
      car.add(skirt);
    }
    const grille = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.20, 0.95, 2, 0.03), S.mat.matte("#14161a"));
    grille.position.set(2.16, 0.50, 0);
    car.add(grille);
    car.position.y = 0.02;
    S.scene.add(car);
    studio.contactShadow(2.9, 0.55).scale.set(1, 1, 0.55);
    S.camera.fov = 36;
    S.camera.position.set(4.4, 2.0, 5.2);
    S.target.set(0, 0.72, 0);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        car.rotation.y = Math.sin((t / LOOP) * Math.PI * 2) * 0.62 - 0.15;
        car.position.y = 0.02 + Math.sin((t / LOOP) * Math.PI * 2 * 4) * 0.004;
      },
      hud(t, on) {
        return {
          tag: on ? "フレークがきらめくメタリック" : "つや消しの単色塗装",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 車体を回転中`,
            on ? `flake ${fmt.num(u.uFlake!.value)} · clearcoat ${fmt.num(u.uClearcoat!.value)}` : "フレークもクリアもなし",
          ],
        };
      },
      select: [body],
      uniforms: [
        { key: "uFlake", label: "フレークのきらめき", min: 0, max: 2.2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uFlake!.value = v) },
        { key: "uClearcoat", label: "クリアコート反射", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uClearcoat!.value = v) },
      ],
    };
  },
};
export default demo;
