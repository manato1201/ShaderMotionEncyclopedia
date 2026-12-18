/* ゴッドレイ。朝の森で、木々の隙間を通った太陽光が筋になって地面へ届き、
   筋の中では塵が光る。比較の off は「光源の周りが均一に明るいだけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, rng } from "../../kit/math";
import { GODRAYS_LOOP, shaftMaterial } from "./three";
import { grassField } from "../../kit/dressing";
import { bushGeometry } from "../../kit/nature";
import type { Demo } from "../../demos/types";

const SUN = new THREE.Vector3(-1.7, 3.6, -3.2);

const demo: Demo = {
  id: "god-rays-occlusion-radial",
  still: 2.5,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -32, keyElevation: 52, keyIntensity: 1.7, rim: 0.8, env: 0.12, fogNear: 8, fogFar: 22, focus: new THREE.Vector3(0, 1.4, -1) });

    // 空の明るい背景と太陽
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), S.mat.matte("#24382e"));
    sky.position.set(0, 2.6, -4.6);
    S.scene.add(sky);
    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), S.mat.glow("#fff0c0", 3.4));
    sunDisc.position.copy(SUN);
    S.scene.add(sunDisc);
    const sunGlow = new THREE.Mesh(
      new THREE.CircleGeometry(1.25, 40),
      new THREE.MeshBasicMaterial({ color: "#ffdf9e", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    sunGlow.position.copy(SUN).z += 0.05;
    S.scene.add(sunGlow);

    // 木々: 幹と葉の塊。隙間が光の通り道になる
    const trunkMat = S.mat.matte("#3a2d22");
    const leafMats = [S.mat.matte("#1e4030"), S.mat.matte("#26503a"), S.mat.matte("#173325")];
    const rand = rng(41);
    const trees: [number, number, number][] = [
      [-3.4, -2.6, 1.15], [-2.2, -3.0, 0.95], [-0.7, -2.8, 1.25], [0.7, -3.1, 1.0],
      [2.0, -2.7, 1.2], [3.4, -3.0, 0.95], [-2.9, -1.2, 0.8], [2.9, -1.1, 0.85],
    ];
    const clumps = [0, 1, 2].map((i) => bushGeometry(i + 40, 240));
    for (const [x, z, s] of trees) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.17 * s, 3.4 * s, 12), trunkMat);
      trunk.position.set(x, 1.7 * s, z);
      trunk.castShadow = true;
      S.scene.add(trunk);
      for (let i = 0; i < 9; i++) {
        const leaf = new THREE.Mesh(clumps[i % 3]!, leafMats[i % 3]);
        leaf.position.set(x + (rand() - 0.5) * 1.2 * s, (2.8 + rand() * 1.5) * s, z + (rand() - 0.5) * 0.8);
        leaf.scale.setScalar((0.34 + rand() * 0.22) * s);
        leaf.rotation.set(rand() * 3, rand() * 6, rand() * 3);
        leaf.castShadow = true;
        S.scene.add(leaf);
      }
    }
    // 地面の草むら
    S.scene.add(S.track(grassField(1800, (a, b) => [-4.2 + a * 8.4, 0, -2.4 + b * 3.6], "#3f6b45", 0.24)));
    const ferns = S.mat.matte("#24503a");
    for (let i = 0; i < 18; i++) {
      const fern = new THREE.Mesh(clumps[i % 3]!, ferns);
      fern.position.set(-3.8 + rand() * 7.6, 0.1, -2.2 + rand() * 1.6);
      fern.scale.set(0.3, 0.22, 0.3);
      S.scene.add(fern);
    }

    // 光の筋: 太陽から地面の光だまりへ向けて開く板を、隙間の方向に置く
    const shaftMats: THREE.ShaderMaterial[] = [];
    const spots: [number, number, number][] = [
      [-2.5, 0.02, -0.4], [-1.15, 0.02, -0.1], [0.15, 0.02, -0.5], [1.45, 0.02, -0.2], [2.7, 0.02, -0.6],
    ];
    const poolMat = new THREE.MeshBasicMaterial({ color: "#ffe6ae", transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const [x, y, z] of spots) {
      const target = new THREE.Vector3(x, y, z);
      const len = SUN.distanceTo(target);
      const mat = shaftMaterial();
      mat.uniforms.uSeed!.value = rand();
      shaftMats.push(mat);
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.55, len), mat);
      shaft.position.lerpVectors(SUN, target, 0.5);
      // 板の縦軸を太陽→地面の方向へ合わせ、面をカメラ側へ向ける
      const dir = target.clone().sub(SUN).normalize();
      shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      shaft.rotateY(0.35);
      S.scene.add(shaft);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(0.52, 28), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(x, 0.015, z);
      pool.scale.set(1.25, 0.8, 1);
      S.scene.add(pool);
    }
    // 筋の中の塵
    const dustCount = 220;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const spot = spots[i % spots.length]!;
      const k = rand();
      dustPos[i * 3] = SUN.x + (spot[0] - SUN.x) * k + (rand() - 0.5) * 0.5;
      dustPos[i * 3 + 1] = SUN.y + (0.1 - SUN.y) * k + (rand() - 0.5) * 0.3;
      dustPos[i * 3 + 2] = SUN.z + (spot[2] - SUN.z) * k + (rand() - 0.5) * 0.4;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: "#ffe9bb", size: 0.035, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const dust = new THREE.Points(dustGeo, dustMat);
    S.scene.add(dust);

    S.camera.fov = 42;
    S.camera.position.set(0.3, 1.75, 4.9);
    S.target.set(-0.2, 1.7, -1.6);

    return {
      update(t, on) {
        const u = phase(t, GODRAYS_LOOP);
        for (const m of shaftMats) {
          m.uniforms.uTime!.value = t;
          m.uniforms.uOpacity!.value = on ? 0.62 : 0;
        }
        dustMat.opacity = on ? 0.85 : 0.06;
        poolMat.opacity = on ? 0.3 : 0.05;
        (sunGlow.material as THREE.MeshBasicMaterial).opacity = on ? 0.22 : 0.4;
        // カメラがゆっくり横へ流れ、筋の重なりが変わる
        S.camera.position.x = 0.3 + Math.sin(u * Math.PI * 2) * 0.45;
      },
      hud(t, on) {
        return {
          tag: on ? "隙間の方向へ光の筋が伸びる" : "均一に明るいだけ",
          lines: [
            `t ${fmt.sec(phase(t, GODRAYS_LOOP) * GODRAYS_LOOP)} / ${GODRAYS_LOOP}s`,
            `shafts ${on ? spots.length : 0} · dust ${on ? dustCount : 0}`,
          ],
        };
      },
      select: [sunDisc],
    };
  },
};
export default demo;
