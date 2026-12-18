/* デブリ飛散。石壁が吹き飛んで破片が散らばり、粉塵が広がる。
   比較の off は「その場で崩れ落ちる壁」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { DEBRIS_COUNT, DEBRIS_SCATTER_LOOP, debrisStart, debrisState } from "./three";
import { rockGeometry } from "../../kit/nature";
import { createSprites } from "../../kit/sprites";
import { hash1 } from "../../kit/math";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "debris-scatter",
  still: 1.8,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -36, keyElevation: 44, env: 0.2, focus: new THREE.Vector3(0, 1.0, 0) });
    // 背景の壁と柱
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), S.mat.matte("#3a3f45"));
    backWall.position.set(0, 2.2, -2.6);
    backWall.receiveShadow = true;
    S.scene.add(backWall);
    for (const x of [-3.1, 3.1]) {
      const col = S.props.column(3.6, 0.26);
      col.position.set(x, 0, -1.6);
      S.scene.add(col);
    }
    // 破片(壁の格子から飛ぶ)
    const shards: THREE.Mesh[] = [];
    const shardMats = [S.mat.matte("#8a7a66"), S.mat.matte("#6e6255"), S.mat.matte("#9a8a74")];
    for (let i = 0; i < DEBRIS_COUNT; i++) {
      const start = debrisStart(i);
      const shard = new THREE.Mesh(
        rockGeometry(1 + (i % 7), 0).scale(start.size * 0.82, start.size * 0.7, start.size * 0.58),
        shardMats[i % shardMats.length]!,
      );
      shard.castShadow = true;
      shard.receiveShadow = true;
      shards.push(shard);
      S.scene.add(shard);
    }
    // 粉塵(縁の崩れた煙を重ねる)
    const DUST = 70;
    const dusts = createSprites(DUST, "puff");
    S.track(dusts);
    S.scene.add(dusts);
    const tan = new THREE.Color("#9a8b76");
    const at = new THREE.Vector3();
    const flash = new THREE.PointLight("#ffb056", 0, 9, 1.7);
    flash.position.set(0, 1.2, 0.6);
    S.scene.add(flash);

    S.camera.fov = 38;
    S.camera.position.set(0.7, 1.8, 5.0);
    S.target.set(0, 1.05, -0.3);
    let blastPower = 1;
    let gravityScale = 1;
    return {
      update(t, on) {
        for (let i = 0; i < DEBRIS_COUNT; i++) {
          const st = debrisState(i, t, on, blastPower, gravityScale);
          shards[i]!.position.set(st.x, st.y, st.z);
          shards[i]!.rotation.set(st.rx, st.ry, st.rz);
        }
        const ph = ((t % DEBRIS_SCATTER_LOOP) + DEBRIS_SCATTER_LOOP) % DEBRIS_SCATTER_LOOP / DEBRIS_SCATTER_LOOP;
        const age = Math.min(1, Math.max(0, (ph - 0.10) / 0.62));
        for (let i = 0; i < DUST; i++) {
          const a = hash1(i, 31) * Math.PI * 2, r = Math.sqrt(hash1(i, 33));
          const spread = 0.35 + age * (0.9 + hash1(i, 35));
          at.set(Math.cos(a) * r * 1.35 * spread, 0.95 + Math.sin(a) * r * 0.7 * spread + age * 0.5 * hash1(i, 37), -0.5 + hash1(i, 39) * 0.8 * spread);
          const alpha = (on ? age * (1 - age * 0.75) * 0.95 : age * 0.1) * (0.4 + 0.6 * hash1(i, 41));
          dusts.put(i, at, 0.14 + 0.34 * age * (0.5 + hash1(i, 43)), tan, alpha, hash1(i, 45) * 6 + age);
        }
        dusts.done();
        flash.intensity = on ? 42 * Math.exp(-Math.abs(ph - 0.11) * 40) : 0;
      },
      hud(t, on) {
        let airborne = 0;
        let maxSpeed = 0;
        for (let i = 0; i < DEBRIS_COUNT; i++) {
          const st = debrisState(i, t, on, blastPower, gravityScale);
          if (st.airborne) airborne++;
          maxSpeed = Math.max(maxSpeed, st.speed);
        }
        return {
          tag: on ? "吹き飛んで散らばる破片" : "その場で崩れ落ちる壁",
          lines: [
            `t ${fmt.sec(t % DEBRIS_SCATTER_LOOP)} / ${DEBRIS_SCATTER_LOOP}s · 破片 ${DEBRIS_COUNT}個`,
            `空中 ${airborne}個 · 最速 ${fmt.num(maxSpeed)}m/s · blastPower ${fmt.num(blastPower, 1)}`,
          ],
        };
      },
      select: shards.slice(14, 22),
      uniforms: [
        { key: "blastPower", label: "爆発の勢い", min: 0.3, max: 2, step: 0.1, value: 1, digits: 1, apply: (v) => (blastPower = v) },
        { key: "gravityScale", label: "重力の強さ", min: 0.3, max: 2, step: 0.1, value: 1, digits: 1, apply: (v) => (gravityScale = v) },
      ],
    };
  },
};
export default demo;
