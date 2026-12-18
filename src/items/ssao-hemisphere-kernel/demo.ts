/* 窪みに陰が集まる(SSAO)。静物の窪み・接地面・本の隙間が暗く沈む(on)と、
   全体が一様に明るい(off)実景の比較。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;

function blobTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(10,12,18,0.82)");
  grad.addColorStop(0.55, "rgba(10,12,18,0.5)");
  grad.addColorStop(1, "rgba(10,12,18,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const demo: Demo = {
  id: "ssao-hemisphere-kernel",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -30,
      keyElevation: 55,
      keyIntensity: 1.9,
      env: 0.55,
      focus: new THREE.Vector3(0, 1.3, 0),
    });

    // 壁龕(アルコーブ)と台
    const wallMat = S.track(new THREE.MeshStandardMaterial({ color: "#d8cfc0", roughness: 0.95 }));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), wallMat);
    back.position.set(0, 2.5, -2.5);
    back.receiveShadow = true;
    S.scene.add(back);
    const table = S.props.block(5.6, 0.18, 2.6, S.mat.ceramic("#7a6a58"));
    table.position.set(0, 0.92, -0.6);
    S.scene.add(table);
    for (const [x, z] of [[-2.55, -1.65], [2.55, -1.65], [-2.55, 0.45], [2.55, 0.45]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.92, 0.16), S.mat.matte("graphite"));
      leg.position.set(x, 0.46, z);
      S.scene.add(leg);
    }

    // 胸像(窪みのある彫刻)
    const bust = new THREE.Group();
    const stone = S.mat.ceramic("bone");
    const bustBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.3, 28), stone);
    bustBase.position.y = 0.15;
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 22), stone);
    shoulders.scale.set(1.25, 0.72, 0.85);
    shoulders.position.y = 0.62;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.34, 20), stone);
    neck.position.y = 1.0;
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 36, 28), stone);
    headMesh.scale.set(0.88, 1.12, 0.95);
    headMesh.position.y = 1.48;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 14), stone);
    nose.position.set(0, 1.44, 0.34);
    nose.rotation.x = Math.PI / 2 + 0.3;
    for (const part of [bustBase, shoulders, neck, headMesh, nose]) {
      part.castShadow = true;
      part.receiveShadow = true;
      bust.add(part);
    }
    bust.position.set(-1.45, 1.01, -0.9);
    S.scene.add(bust);

    // 器の中の球・積んだ本・壺
    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 40, 20, 0, TAU, Math.PI * 0.42, Math.PI * 0.58),
      S.mat.ceramic("teal"),
    );
    bowl.position.set(0.55, 1.62, -0.55);
    bowl.castShadow = true;
    bowl.receiveShadow = true;
    S.scene.add(bowl);
    const fruitColors = ["#e4572e", "#f2b134", "#a84a3a", "#7fb069", "#e07a9a"];
    const fruits: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      const fruit = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 24, 18),
        S.track(new THREE.MeshStandardMaterial({ color: fruitColors[i % 5], roughness: 0.45 })),
      );
      fruit.position.set(
        0.55 + Math.cos(a) * (i === 6 ? 0 : 0.34),
        i === 6 ? 1.78 : 1.52,
        -0.55 + Math.sin(a) * (i === 6 ? 0 : 0.34),
      );
      fruit.castShadow = true;
      fruit.receiveShadow = true;
      fruits.push(fruit);
      S.scene.add(fruit);
    }
    const bookColors = ["#7a4a3a", "#3a5d7a", "#5d7a4a"];
    for (let i = 0; i < 3; i++) {
      const book = S.props.block(0.95 - i * 0.1, 0.17, 0.68, S.mat.ceramic(bookColors[i]!));
      book.position.set(2.05, 1.01 + i * 0.17, -0.75);
      book.rotation.y = (i - 1) * 0.16;
      S.scene.add(book);
    }
    const vaseProfile: [number, number][] = [
      [0.02, 0], [0.3, 0], [0.42, 0.3], [0.36, 0.72], [0.2, 0.98], [0.26, 1.12],
    ];
    const vase = new THREE.Mesh(
      new THREE.LatheGeometry(vaseProfile.map(([r, y]) => new THREE.Vector2(r, y)), 48),
      S.mat.ceramic("violet"),
    );
    vase.position.set(-2.55, 1.01, -0.35);
    vase.castShadow = true;
    S.scene.add(vase);

    // 遮蔽の陰: 接地面・窪み・隙間に重ねる
    const blobTex = S.track(blobTexture());
    const shades = new THREE.Group();
    const blobMat = S.track(new THREE.MeshBasicMaterial({
      map: blobTex, transparent: true, depthWrite: false,
    }));
    const addBlob = (
      w: number, h: number,
      pos: [number, number, number],
      rot: [number, number, number] = [-Math.PI / 2, 0, 0],
      opacity = 1,
    ) => {
      const mat = blobMat.clone();
      mat.opacity = opacity;
      S.track(mat);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(...pos);
      m.rotation.set(...rot);
      m.renderOrder = 2;
      shades.add(m);
    };
    // 台の上の接地面
    addBlob(1.7, 1.7, [-1.45, 1.02, -0.9]);
    addBlob(2.1, 2.1, [0.55, 1.02, -0.55]);
    addBlob(1.6, 1.3, [2.05, 1.02, -0.75]);
    addBlob(1.15, 1.15, [-2.55, 1.02, -0.35]);
    // 器の中の窪み(球の隙間)
    addBlob(1.25, 1.25, [0.55, 1.47, -0.55], [-Math.PI / 2, 0, 0], 0.85);
    // 胸像の首元・顎下
    addBlob(0.85, 0.5, [-1.45, 2.06, -0.62], [-0.5, 0, 0], 0.8);
    // 壁と台の際
    addBlob(6.4, 1.15, [0, 1.55, -2.46], [0, 0, 0], 0.75);
    // 本の重なりの隙間
    addBlob(1.15, 0.5, [2.05, 1.2, -0.38], [-0.35, 0, 0], 0.8);
    S.scene.add(shades);

    S.camera.fov = 40;
    S.camera.position.set(1.4, 2.7, 5.6);
    S.target.set(-0.2, 1.6, -0.7);
    const baseX = S.camera.position.x;

    return {
      update(t, on) {
        shades.visible = on;
        S.camera.position.x = baseX + Math.sin((t / LOOP) * TAU) * 0.55;
      },
      hud(t, on) {
        return {
          tag: on ? "窪みと接地面に陰が集まる" : "窪みまで一様に明るい",
          lines: [
            `陰ブロブ近似 · 強さ ${on ? "0.82" : "0.00"}`,
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [bust],
    };
  },
};
export default demo;
