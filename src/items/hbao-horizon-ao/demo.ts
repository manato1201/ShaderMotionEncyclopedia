/* 隅に溜まる陰(HBAO)。部屋の隅・棚の下・家具の際が暗く沈む(on)と、
   隅まで一様に明るい(off)実景の比較。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;

/** 隅の陰グラデーション(端ほど濃い)テクスチャ */
function shadeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.85)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 64);
  return new THREE.CanvasTexture(c);
}
function blobTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.8)");
  grad.addColorStop(0.6, "rgba(0,0,0,0.45)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const demo: Demo = {
  id: "hbao-horizon-ao",
  still: 1.0,
  setup(S) {
    S.studio({
      floor: "none",
      keyAzimuth: -30,
      keyElevation: 55,
      keyIntensity: 2.0,
      env: 0.5,
      focus: new THREE.Vector3(0, 1.4, -1),
    });

    // 部屋の隅: 奥壁・左壁・床
    const wallMat = S.track(new THREE.MeshStandardMaterial({ color: "#cfc4b2", roughness: 0.95 }));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.6), wallMat);
    back.position.set(0.6, 2.3, -2.6);
    back.receiveShadow = true;
    const left = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.6), wallMat);
    left.position.set(-3.4, 2.3, 0.4);
    left.rotation.y = Math.PI / 2;
    left.receiveShadow = true;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 9).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#a08b6d", roughness: 0.9 })),
    );
    floor.position.set(0.4, 0, 0.6);
    floor.receiveShadow = true;
    S.scene.add(back, left, floor);

    // 棚・箱・ソファ・鉢(遮蔽物)
    const shelfMat = S.track(new THREE.MeshStandardMaterial({ color: "#6b4a33", roughness: 0.85 }));
    for (const y of [1.15, 1.95, 2.75]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.09, 0.62), shelfMat);
      shelf.position.set(-1.2, y, -2.25);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      S.scene.add(shelf);
    }
    const bookColors = ["#a84a3a", "#3a6b8e", "#c8a03a", "#5d7a4a", "#7a4a7e"];
    for (let i = 0; i < 14; i++) {
      const shelfY = [1.15, 1.95, 2.75][i % 3]!;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.52, 0.4),
        S.track(new THREE.MeshStandardMaterial({ color: bookColors[i % 5], roughness: 0.9 })),
      );
      book.position.set(-2.6 + (i % 5) * 0.55 + Math.floor(i / 5) * 0.18, shelfY + 0.31, -2.25);
      book.castShadow = true;
      S.scene.add(book);
    }
    const sofa = S.props.block(2.6, 0.95, 1.05, S.mat.ceramic("#5d7268"));
    sofa.position.set(1.9, 0, -1.9);
    const crate = S.props.block(0.85, 0.85, 0.85, S.mat.ceramic("#b08a5a"));
    crate.position.set(-2.75, 0, -1.7);
    const crate2 = S.props.block(0.65, 0.65, 0.65, S.mat.ceramic("#9a7a4e"));
    crate2.position.set(-2.7, 0.85, -1.75);
    const figure = S.props.figure("bone");
    figure.position.set(0.4, 0, -0.5);
    figure.rotation.y = -0.5;
    S.scene.add(sofa, crate, crate2, figure);

    // 隅の陰: 壁と床の際・棚の下・家具の足元に重ねる
    const shadeTex = S.track(shadeTexture());
    const blobTex = S.track(blobTexture());
    const shades = new THREE.Group();
    const shadeMat = S.track(new THREE.MeshBasicMaterial({
      map: shadeTex, transparent: true, depthWrite: false,
    }));
    const blobMat = S.track(new THREE.MeshBasicMaterial({
      map: blobTex, transparent: true, depthWrite: false,
    }));
    const addShade = (
      w: number, h: number,
      pos: [number, number, number],
      rot: [number, number, number],
      blob = false,
    ) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), blob ? blobMat : shadeMat);
      m.position.set(...pos);
      m.rotation.set(...rot);
      m.renderOrder = 2;
      shades.add(m);
    };
    // 奥壁と床の際(下ほど濃い)
    addShade(9, 1.15, [0.6, 0.57, -2.58], [0, 0, Math.PI]);
    // 左壁と床の際
    addShade(7, 1.15, [-3.38, 0.57, 0.4], [0, Math.PI / 2, Math.PI]);
    // 隅の縦の陰(左壁寄り)
    addShade(1.5, 4.6, [-3.32, 2.3, -2.58], [0, 0, Math.PI / 2]);
    // 棚の下
    for (const y of [1.15, 1.95, 2.75]) {
      addShade(3.4, 0.62, [-1.2, y - 0.32, -2.57], [0, 0, Math.PI]);
    }
    // 家具の足元の溜まり
    addShade(3.4, 1.7, [1.9, 0.02, -1.85], [-Math.PI / 2, 0, 0], true);
    addShade(1.7, 1.7, [-2.75, 0.02, -1.7], [-Math.PI / 2, 0, 0], true);
    addShade(1.1, 1.1, [0.4, 0.02, -0.5], [-Math.PI / 2, 0, 0], true);
    S.scene.add(shades);

    S.camera.fov = 40;
    S.camera.position.set(2.6, 2.6, 5.4);
    S.target.set(-0.6, 1.35, -1.2);
    const baseX = S.camera.position.x;

    return {
      update(t, on) {
        shades.visible = on;
        // 視点がわずかに動いても隅の陰は形に沿って残る
        S.camera.position.x = baseX + Math.sin((t / LOOP) * TAU) * 0.35;
      },
      hud(t, on) {
        return {
          tag: on ? "隅・棚下・足元に陰が溜まる" : "隅まで一様に明るい",
          lines: [
            on ? "陰のグラデーション板 9 枚で近似(HBAO の見え方)" : "陰の板なし",
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [sofa],
    };
  },
};
export default demo;
