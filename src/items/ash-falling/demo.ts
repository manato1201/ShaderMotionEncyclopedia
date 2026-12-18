/* 降る灰。焼け跡の炭化した幹と残り火の上を灰が舞い落ちる。比較の off は「灰の降らない焼け跡」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract, hash1 } from "../../kit/math";
import { ASH_COUNT, ASH_LOOP, ashFlake, ashMeanFallSpeed } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ash-falling",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -50, keyElevation: 35, keyIntensity: 1.7,
      rim: 0.5, env: 0.12, fogNear: 7, fogFar: 18,
      focus: new THREE.Vector3(0, 1.0, -0.8),
    });

    // 焼けた地面
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), S.mat.matte("#24211e"));
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -1;
    ground.receiveShadow = true;
    S.scene.add(ground);

    // 炭化した幹: 傾いた黒い円柱と枝
    const charMat = S.mat.matte("#17151a");
    const trunks: [number, number, number, number][] = [
      [-2.4, -1.8, 3.4, 0.1], [-1.2, -2.4, 2.6, -0.14], [0.9, -2.2, 3.8, 0.06],
      [2.3, -1.6, 2.9, -0.09], [3.2, -2.6, 2.2, 0.16], [-3.3, -1.0, 2.4, -0.06],
    ];
    for (const [x, z, h, tilt] of trunks) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.13, h, 12), charMat);
      trunk.position.y = h / 2;
      trunk.castShadow = true;
      g.add(trunk);
      for (let i = 0; i < 3; i++) {
        const branch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.04, 0.8, 8), charMat,
        );
        branch.position.set((hash1(i, x * 10) - 0.5) * 0.5, h * (0.55 + i * 0.15), 0);
        branch.rotation.z = (i % 2 === 0 ? 1 : -1) * (0.7 + hash1(i, 5) * 0.4);
        branch.castShadow = true;
        g.add(branch);
      }
      g.position.set(x, 0, z);
      g.rotation.z = tilt;
      S.scene.add(g);
    }

    // 倒れた梁と瓦礫
    for (let i = 0; i < 7; i++) {
      const rubble = S.props.block(
        0.4 + hash1(i, 21) * 0.7, 0.14 + hash1(i, 23) * 0.2, 0.3,
        S.mat.matte(i % 2 ? "#2e2a26" : "#3a352f"),
      );
      rubble.position.set(-2.8 + hash1(i, 27) * 5.6, 0, -1.6 + hash1(i, 29) * 2.2);
      rubble.rotation.y = hash1(i, 31) * Math.PI;
      S.scene.add(rubble);
    }

    // 残り火: 明滅する小さな発光球
    const EMBERS = 26;
    const emberMat = S.mat.glow("#ff7a2a", 2.2);
    const embers = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), emberMat, EMBERS);
    S.track(embers); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    S.scene.add(embers);

    // 灰の薄片(潰した球)
    const ashMat = new THREE.MeshStandardMaterial({ color: "#b8b4ac", roughness: 0.95 });
    const ash = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), ashMat, ASH_COUNT);
    S.track(ash); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    S.scene.add(ash);
    const dummy = new THREE.Object3D();
    const meanSpeed = ashMeanFallSpeed();

    S.camera.fov = 36;
    S.camera.position.set(0.3, 1.9, 4.9);
    S.target.set(0, 1.35, -1.0);
    const basePos = S.camera.position.clone();

    return {
      update(t, on) {
        const ph = fract(t / ASH_LOOP);
        ash.visible = on;
        if (on) {
          for (let i = 0; i < ASH_COUNT; i++) {
            const f = ashFlake(i, t);
            dummy.position.copy(f.pos);
            dummy.rotation.copy(f.rot);
            dummy.scale.set(f.size, f.size * 0.35, f.size * 0.8);
            dummy.updateMatrix();
            ash.setMatrixAt(i, dummy.matrix);
          }
          ash.instanceMatrix.needsUpdate = true;
        }
        for (let i = 0; i < EMBERS; i++) {
          dummy.position.set(-2.9 + hash1(i, 41) * 5.8, 0.03, -2.0 + hash1(i, 43) * 2.6);
          dummy.rotation.set(0, 0, 0);
          const pulse = 0.6 + 0.4 * Math.sin(ph * TAU * 4 + i * 2.4);
          dummy.scale.setScalar((0.02 + hash1(i, 47) * 0.03) * pulse);
          dummy.updateMatrix();
          embers.setMatrixAt(i, dummy.matrix);
        }
        embers.instanceMatrix.needsUpdate = true;
        emberMat.emissiveIntensity = 1.6 + Math.sin(ph * TAU * 4) * 0.7;
        S.camera.position.set(basePos.x + Math.sin(ph * TAU) * 0.12, basePos.y, basePos.z);
      },
      hud(t, on) {
        return {
          tag: on ? "ゆっくり舞い落ちる灰の薄片" : "灰の降らない焼け跡だけ",
          lines: [
            `t ${fmt.sec(fract(t / ASH_LOOP) * ASH_LOOP)} / ${ASH_LOOP}s`,
            on
              ? `ash ${ASH_COUNT} flakes · mean fall ${fmt.num(meanSpeed)} m/s`
              : "ash off · embers only",
          ],
        };
      },
      select: [ash],
    };
  },
};
export default demo;
