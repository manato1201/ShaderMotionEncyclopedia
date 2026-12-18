/* 水しぶき。石が水盤に落ち、冠状の膜・水滴・波紋が広がる。比較の off は「静かな水面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract } from "../../kit/math";
import { DROPLETS, IMPACT_T, SPLASH_LOOP, dropletPos, dropletSeed, splashState } from "./three";
import { createLiquid } from "../../kit/liquid";
import { createWaterMaterial } from "../../kit/water";
import { rockGeometry } from "../../kit/nature";
import { hash1 } from "../../kit/math";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "splash-droplets",
  still: 1.0,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 55, keyIntensity: 2.4,
      rim: 0.9, env: 0.35, fogNear: 9, fogFar: 24,
      focus: new THREE.Vector3(0, 0.6, 0),
    });

    // 水盤: 石の縁と水面
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(1.85, 1.65, 0.42, 64, 1, true),
      S.mat.matte("stone"),
    );
    basin.position.y = 0.21;
    basin.castShadow = basin.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.07, 16, 72), S.mat.ceramic("stone"));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.42;
    rim.castShadow = true;
    const pond = S.track(createWaterMaterial({ radius: 1.82, wave: 0.45, loop: SPLASH_LOOP, shallow: "#2b8a9a" }));
    const water = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.7), pond);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.35;
    S.scene.add(basin, rim, water);
    const shadow = studio.contactShadow(2.1, 0.5);
    shadow.position.y = 0.003;

    // 落ちる石
    const stone = new THREE.Mesh(rockGeometry(3, 1).scale(0.22, 0.22, 0.22), S.mat.matte("#6b6f66"));
    stone.castShadow = true;
    S.scene.add(stone);

    // 冠と水柱: 1 つながりの水面として描く
    const crown = createLiquid({ color: "#9fd4e6", deep: "#1f6f8c", blend: 0.11, clarity: 0.85, floor: 0.34 });
    S.track(crown.geometry);
    S.track(crown.material);
    S.scene.add(crown);

    // 水滴
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: "#d7f0f7", roughness: 0.05, transparent: true, opacity: 0.9,
    });
    const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), dropMat, DROPLETS);
    S.track(drops); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    drops.castShadow = true;
    S.scene.add(drops);
    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();

    S.camera.fov = 36;
    S.camera.position.set(2.6, 2.1, 4.4);
    S.target.set(0, 0.75, 0);

    return {
      update(t, on) {
        const st = splashState(t, on);
        const lt = fract(t / SPLASH_LOOP) * SPLASH_LOOP;
        stone.position.set(0, st.stoneY, 0);
        stone.rotation.set(lt * 0.7, lt * 0.4, 0);
        const dt = lt - IMPACT_T;
        pond.uniforms.uTime.value = t;
        pond.uniforms.uImpact!.value.z = on && dt > 0 ? dt : -1;
        // 冠は広がりながら立ち上がって落ち、遅れて中央に水柱が上がる
        const k = Math.min(Math.max(dt / 0.75, 0), 1);
        const rise = Math.sin(Math.PI * Math.min(k * 1.15, 1));
        const ring = 0.16 + 0.42 * Math.sqrt(k);
        let n = 0;
        if (on && dt > 0 && k < 1) {
          // 壁は間を詰めた球でつなぎ、数本おきに高い指と先端の滴を立てる
          for (let i = 0; i < 30; i++) {
            const a = (i / 30) * Math.PI * 2 + 0.2;
            const finger = i % 3 === 0 ? 1 : 0.35;
            const tall = (0.14 + 0.16 * hash1(i, 53)) * rise * finger;
            const x = Math.cos(a) * ring, z = Math.sin(a) * ring;
            crown.blob(n++, x, 0.35 + tall * 0.3, z, 0.05 * (1 - k * 0.6), 1 + tall * 7);
            if (i % 3 === 0) crown.blob(n++, x * 1.1, 0.37 + tall * 1.05, z * 1.1, 0.036 * rise * (1 - k * 0.3) + 0.004);
          }
        }
        const jet = Math.min(Math.max((dt - 0.45) / 0.9, 0), 1);
        const jh = on ? Math.sin(Math.PI * jet) : 0;
        if (jh > 0.01) {
          crown.blob(n++, 0, 0.35, 0, 0.13 * jh);
          crown.blob(n++, 0, 0.35 + 0.22 * jh, 0, 0.07 * jh, 1 + 2.5 * jh);
          crown.blob(n++, 0, 0.38 + 0.62 * jh, 0, 0.065 * jh);
        }
        crown.visible = n > 0;
        crown.done(n);
        for (let i = 0; i < DROPLETS; i++) {
          const p = on ? dropletPos(i, t) : null;
          if (p) {
            dummy.position.copy(p);
            const seed = dropletSeed(i);
            const vy = seed.vy - 9.8 * (lt - IMPACT_T - seed.delay);
            dir.set(seed.vx, vy, seed.vz);
            const long = 1 + dir.length() * 0.45;
            dummy.quaternion.setFromUnitVectors(up, dir.normalize());
            dummy.scale.set(seed.size * 0.8, seed.size * 0.8 * long, seed.size * 0.8);
          } else {
            dummy.position.set(0, -1, 0);
            dummy.scale.setScalar(0.0001);
          }
          dummy.updateMatrix();
          drops.setMatrixAt(i, dummy.matrix);
        }
        drops.instanceMatrix.needsUpdate = true;
      },
      hud(t, on) {
        const st = splashState(t, on);
        return {
          tag: on ? "冠状の膜と飛び散る水滴・波紋" : "石が沈むだけの静かな水面",
          lines: [
            `t ${fmt.sec(fract(t / SPLASH_LOOP) * SPLASH_LOOP)} / ${SPLASH_LOOP}s · impact ${IMPACT_T}s`,
            on
              ? `droplets airborne ${st.airborne}/${DROPLETS} · max height ${fmt.num(st.maxHeight)} m`
              : `stone y ${fmt.num(st.stoneY)} m · droplets 0`,
          ],
        };
      },
      select: [water],
    };
  },
};
export default demo;
