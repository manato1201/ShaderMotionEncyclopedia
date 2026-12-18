/* 水しぶき。石が水盤に落ち、冠状の膜・水滴・波紋が広がる。比較の off は「静かな水面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, fract } from "../../kit/math";
import { DROPLETS, IMPACT_T, SPLASH_LOOP, dropletPos, dropletSeed, splashState } from "./three";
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
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(1.82, 64),
      new THREE.MeshPhysicalMaterial({
        color: "#2b7f96", roughness: 0.08, transparent: true, opacity: 0.82,
      }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.35;
    water.receiveShadow = true;
    S.scene.add(basin, rim, water);
    const shadow = studio.contactShadow(2.1, 0.5);
    shadow.position.y = 0.003;

    // 落ちる石
    const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.21, 1), S.mat.matte("#6b6f66"));
    stone.castShadow = true;
    S.scene.add(stone);

    // 冠状の膜: 開いた円錐の筒
    const crownMat = new THREE.MeshPhysicalMaterial({
      color: "#bfe6ef", roughness: 0.05, transparent: true, opacity: 0,
      side: THREE.DoubleSide, depthWrite: false,
    });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.3, 0.55, 48, 1, true), crownMat);
    crown.position.y = 0.6;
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

    // 波紋 3 本
    const rippleMat = new THREE.MeshBasicMaterial({
      color: "#cfeef5", transparent: true, opacity: 0, depthWrite: false,
    });
    const ripples: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.0, 72), rippleMat.clone());
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.355 + i * 0.001;
      S.scene.add(r);
      ripples.push(r);
    }

    S.camera.fov = 36;
    S.camera.position.set(2.6, 2.1, 4.4);
    S.target.set(0, 0.75, 0);

    return {
      update(t, on) {
        const st = splashState(t, on);
        const lt = fract(t / SPLASH_LOOP) * SPLASH_LOOP;
        stone.position.set(0, st.stoneY, 0);
        stone.rotation.set(lt * 0.7, lt * 0.4, 0);
        crown.visible = st.crownOpacity > 0.01;
        crown.scale.set(st.crownScale, 0.6 + st.crownScale * 0.7, st.crownScale);
        crownMat.opacity = st.crownOpacity;
        for (let i = 0; i < DROPLETS; i++) {
          const p = on ? dropletPos(i, t) : null;
          if (p) {
            dummy.position.copy(p);
            dummy.scale.setScalar(dropletSeed(i).size);
          } else {
            dummy.position.set(0, -1, 0);
            dummy.scale.setScalar(0.0001);
          }
          dummy.updateMatrix();
          drops.setMatrixAt(i, dummy.matrix);
        }
        drops.instanceMatrix.needsUpdate = true;
        ripples.forEach((r, i) => {
          const dt = lt - IMPACT_T - i * 0.35;
          const u = clamp(dt / 2.4);
          const rad = on && dt > 0 ? 0.25 + u * 1.45 : 0.001;
          r.scale.setScalar(rad);
          (r.material as THREE.MeshBasicMaterial).opacity =
            on && dt > 0 ? 0.5 * (1 - u) * clamp(dt / 0.15) : 0;
        });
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
