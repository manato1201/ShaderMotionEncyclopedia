/* デカール投影。煉瓦の角と木箱と床に、投影機から絵を貼り付ける。
   比較の off は「平らな板のステッカー」(木箱に刺さる)。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { mod } from "../../kit/math";
import {
  LOOP, brickTexture, createDecalProjectionMaterial, decalTexture, plankTexture,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "decal-projection",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -38, keyElevation: 44, env: 0.25, fogNear: 12, fogFar: 30, focus: new THREE.Vector3(0, 1.2, 0) });
    S.scene.background = new THREE.Color("#2a2d33");
    // 壁の角(左の壁と奥の壁)
    const brick = S.track(brickTexture());
    brick.repeat.set(2.4, 1.6);
    const brickMat = S.track(new THREE.MeshStandardMaterial({ map: brick, roughness: 0.94 }));
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(7.4, 4.4, 0.3), brickMat);
    wallBack.position.set(0.4, 2.2, -1.55);
    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.4, 5.2), brickMat);
    wallLeft.position.set(-2.9, 2.2, 0.6);
    wallBack.receiveShadow = wallLeft.receiveShadow = true;
    // 床(コンクリート)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 8).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#5a5a5e", roughness: 0.96 })),
    );
    floor.position.set(0.4, 0, 1.2);
    floor.receiveShadow = true;
    // 木箱と樽
    const plank = S.track(plankTexture());
    const crateMat = S.track(new THREE.MeshStandardMaterial({ map: plank, roughness: 0.9 }));
    const crate = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.15, 1.15, 2, 0.03), crateMat);
    crate.position.set(-0.55, 0.58, -0.35);
    crate.rotation.y = 0.32;
    crate.castShadow = crate.receiveShadow = true;
    const crate2 = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.8, 0.8, 2, 0.03), crateMat);
    crate2.position.set(1.55, 0.4, -0.75);
    crate2.rotation.y = -0.2;
    crate2.castShadow = crate2.receiveShadow = true;
    const barrelProfile = [
      [0.001, 0], [0.30, 0], [0.36, 0.18], [0.39, 0.5], [0.36, 0.82], [0.30, 1.0], [0.001, 1.0],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const barrel = new THREE.Mesh(
      new THREE.LatheGeometry(barrelProfile, 28),
      S.track(new THREE.MeshStandardMaterial({ color: "#4e6a72", roughness: 0.55, metalness: 0.55 })),
    );
    barrel.position.set(0.75, 0, 0.55);
    barrel.castShadow = barrel.receiveShadow = true;
    S.scene.add(wallBack, wallLeft, floor, crate, crate2, barrel);
    studio.contactShadow(1.0, 0.5).position.set(-0.55, 0.01, -0.35);
    studio.contactShadow(0.62, 0.5).position.set(0.75, 0.01, 0.55);
    // デカールの複製メッシュ(同じ形に投影シェーダーを重ねる)
    const decalTex = S.track(decalTexture());
    const decalMat = studio.bind(S.track(createDecalProjectionMaterial()));
    (decalMat.uniforms.uDecalTex as THREE.IUniform<THREE.Texture>).value = decalTex;
    const u = decalMat.uniforms as Record<string, THREE.IUniform<number>>;
    const decalGroup = new THREE.Group();
    for (const src of [wallBack, wallLeft, floor, crate, crate2, barrel]) {
      const copy = new THREE.Mesh(src.geometry, decalMat);
      copy.position.copy(src.position);
      copy.rotation.copy(src.rotation);
      copy.scale.copy(src.scale);
      copy.renderOrder = 3;
      decalGroup.add(copy);
    }
    S.scene.add(decalGroup);
    // 比較用: 平らな板のステッカー
    const flat = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 2.5),
      S.track(new THREE.MeshStandardMaterial({ map: decalTex, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })),
    );
    flat.position.set(-0.35, 1.55, -0.55);
    flat.rotation.y = 0.18;
    S.scene.add(flat);
    // 投影機の小道具(三脚+箱)
    const projector = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.26, 0.46, 2, 0.04), S.mat.matte("graphite"));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 16), S.mat.glow("#bfe3ff", 1.6));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.28;
    projector.add(body, lens);
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.15, 6), S.mat.metal("graphite"));
      const a = (i / 3) * Math.PI * 2;
      leg.position.set(Math.cos(a) * 0.22, -0.62, Math.sin(a) * 0.22);
      leg.rotation.z = Math.cos(a) * 0.36;
      leg.rotation.x = -Math.sin(a) * 0.36;
      projector.add(leg);
    }
    S.scene.add(projector);
    S.camera.fov = 38;
    S.camera.position.set(3.6, 2.7, 6.4);
    S.target.set(-0.35, 1.25, -0.4);
    const projCam = new THREE.PerspectiveCamera(46, 1, 0.5, 14);
    const m = new THREE.Matrix4();
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        decalGroup.visible = on;
        flat.visible = !on;
        // 投影機をゆっくり振り、絵を表面で滑らせる
        const sway = Math.sin((t / LOOP) * Math.PI * 2);
        const px = 1.9 + sway * 0.85;
        const py = 2.05 + Math.cos((t / LOOP) * Math.PI * 2) * 0.3;
        projector.position.set(px, py, 3.6);
        projector.lookAt(-0.7, 1.05, -1.2);
        projCam.position.set(px, py, 3.6);
        projCam.lookAt(-0.7, 1.05, -1.2);
        projCam.updateMatrixWorld();
        m.multiplyMatrices(projCam.projectionMatrix, projCam.matrixWorldInverse);
        (decalMat.uniforms.uProjMatrix as THREE.IUniform<THREE.Matrix4>).value.copy(m);
        const dir = new THREE.Vector3(-0.7 - px, 1.05 - py, -1.2 - 3.6).normalize();
        (decalMat.uniforms.uProjDir as THREE.IUniform<THREE.Vector3>).value.copy(dir);
      },
      hud(t, on) {
        return {
          tag: on ? "角と物を回り込んで貼り付く" : "平らな板が物に刺さる",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 投影先 6 面`,
            on ? `opacity ${fmt.num(u.uOpacity!.value)} · fade ${fmt.num(u.uFade!.value)}` : "ステッカーの板 1 枚",
          ],
        };
      },
      select: [crate],
      uniforms: [
        { key: "uOpacity", label: "デカールの不透明度", min: 0.2, max: 1, step: 0.02, value: 0.92, digits: 2, apply: (v) => (u.uOpacity!.value = v) },
        { key: "uFade", label: "投影箱の縁のぼかし", min: 0.02, max: 0.45, step: 0.01, value: 0.18, digits: 2, apply: (v) => (u.uFade!.value = v) },
      ],
    };
  },
};
export default demo;
