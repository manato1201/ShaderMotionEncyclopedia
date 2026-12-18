/* 頂点アニメーション。旗竿の旗が VAT テクスチャの再生で波打つ。比較の off は「平らな旗」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract, hash1 } from "../../kit/math";
import {
  VAT_COLS, VAT_FRAMES, VAT_LOOP, VAT_ROWS, VAT_VERTS,
  bakeFlagVat, createVatFlagMaterial, vatFrame,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "vertex-animation-texture",
  still: 1.0,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 55, keyIntensity: 2.4,
      rim: 0.8, env: 0.3, fogNear: 10, fogFar: 26,
      focus: new THREE.Vector3(0, 1.6, 0),
    });

    // 空の背景と遠くの建物の影
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), S.mat.matte("#7fa8c4"));
    sky.position.set(0, 2.6, -3.4);
    S.scene.add(sky);
    for (let i = 0; i < 6; i++) {
      const h = 0.8 + hash1(i, 7) * 1.4;
      const b = S.props.block(0.9 + hash1(i, 11) * 0.7, h, 0.6, S.mat.matte("#5a6d7d"));
      b.position.set(-4.2 + i * 1.7, 0, -2.9);
      S.scene.add(b);
    }
    // 雲(潰した球の集まり。ゆっくり流れる)
    const cloudMat = S.mat.matte("#eef2f4");
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32 - j * 0.05, 20, 14), cloudMat);
        puff.position.set(j * 0.34 - 0.5, hash1(j, i) * 0.12, 0);
        puff.scale.y = 0.55;
        g.add(puff);
      }
      g.position.set(-3 + i * 2.8, 3.4 + (i % 2) * 0.5, -2.6);
      S.scene.add(g);
      clouds.push(g);
    }

    // 旗竿と土台
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.6, 16), S.mat.metal("stone"));
    pole.position.set(-1.35, 1.8, 0);
    pole.castShadow = true;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 14), S.mat.metal("#c8a23c"));
    finial.position.set(-1.35, 3.66, 0);
    finial.castShadow = true;
    const base = S.props.pedestal(0.55, 0.4, "amber");
    base.position.set(-1.35, 0, 0);
    S.scene.add(pole, finial, base);

    // 旗: 25×15 の格子。変形は VAT テクスチャの再生
    const vat = S.track(bakeFlagVat());
    const flagMat = studio.bind(createVatFlagMaterial(vat));
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.4, VAT_COLS - 1, VAT_ROWS - 1),
      flagMat,
    );
    flag.position.set(-1.35 + 1.2, 2.75, 0);
    flag.castShadow = true;
    S.scene.add(flag);
    const shadow = studio.contactShadow(1.4, 0.45);
    shadow.position.set(-0.4, 0.003, 0);

    S.camera.fov = 36;
    S.camera.position.set(0.9, 2.3, 5.4);
    S.target.set(-0.1, 2.1, 0);
    const u = flagMat.uniforms as Record<string, THREE.IUniform<number>>;

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const ph = fract(t / VAT_LOOP);
        clouds.forEach((g, i) => {
          g.position.x = -3 + i * 2.8 + Math.sin(ph * TAU + i * 2.1) * 0.35;
        });
      },
      hud(t, on) {
        return {
          tag: on ? "テクスチャから再生する波打つ旗" : "焼き込みを使わない平らな旗",
          lines: [
            `t ${fmt.sec(fract(t / VAT_LOOP) * VAT_LOOP)} / ${VAT_LOOP}s`,
            on
              ? `VAT ${VAT_VERTS} verts x ${VAT_FRAMES} frames · frame ${vatFrame(t)}/${VAT_FRAMES}`
              : `VAT ${VAT_VERTS} x ${VAT_FRAMES} · playback off`,
          ],
        };
      },
      select: [flag],
    };
  },
};
export default demo;
