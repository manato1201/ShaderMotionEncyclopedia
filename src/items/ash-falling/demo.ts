/* 降る灰。焼け跡の炭化した幹と残り火の上を灰が舞い落ちる。比較の off は「灰の降らない焼け跡」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract, hash1 } from "../../kit/math";
import { ASH_COUNT, ASH_LOOP, ashFlake, ashMeanFallSpeed } from "./three";
import { deadTree } from "../../kit/dressing";
import { createSprites } from "../../kit/sprites";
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

    // 炭化した幹
    const trunks: [number, number, number, number][] = [
      [-2.4, -1.8, 3.4, 0.1], [-1.2, -2.4, 2.6, -0.14], [0.9, -2.2, 3.8, 0.06],
      [2.3, -1.6, 2.9, -0.09], [3.2, -2.6, 2.2, 0.16], [-3.3, -1.0, 2.4, -0.06],
    ];
    trunks.forEach(([x, z, h, tilt], i) => {
      const tree = deadTree(h, i + 3, "#141113");
      tree.position.set(x, 0, z);
      tree.rotation.set(0, i * 1.7, tilt);
      S.scene.add(tree);
    });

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

    // 残り火: 明滅する光の粒
    const EMBERS = 46;
    const embers = createSprites(EMBERS, "glow", { additive: true });
    S.track(embers);
    S.scene.add(embers);

    // 灰の薄片(角の欠けた板がひるがえる)
    const ash = createSprites(ASH_COUNT, "flake");
    S.track(ash);
    S.scene.add(ash);
    const hot = new THREE.Color("#ff7a2a").multiplyScalar(2.2);
    const grey = new THREE.Color();
    const at = new THREE.Vector3();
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
            const flip = 0.35 + 0.65 * Math.abs(Math.cos(f.rot.x));
            grey.setScalar(0.16 + 0.34 * hash1(i, 61) * flip);
            ash.put(i, f.pos, f.size * 1.25 * flip, grey, 1, f.rot.z);
          }
          ash.done();
        }
        for (let i = 0; i < EMBERS; i++) {
          const pulse = 0.6 + 0.4 * Math.sin(ph * TAU * 4 + i * 2.4);
          at.set(-2.9 + hash1(i, 41) * 5.8, 0.05, -2.0 + hash1(i, 43) * 2.6);
          embers.put(i, at, (0.05 + hash1(i, 47) * 0.08) * pulse, hot, 1);
        }
        embers.done();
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
