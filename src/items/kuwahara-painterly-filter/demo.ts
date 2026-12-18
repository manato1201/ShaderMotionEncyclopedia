/* 絵画調フィルタ(桑原)。風景の実景が、輪郭を残したまま平らな色面に
   分かれて油絵のようになる(on)。off は細部まで写実的。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;

const demo: Demo = {
  id: "kuwahara-painterly-filter",
  still: 1.2,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 48,
      shadowExtent: 8,
      focus: new THREE.Vector3(0, 1.4, -1),
    });
    S.scene.background = new THREE.Color("#bcd6e8");

    // 写実側と絵画側で差し替える素材ペアを集める
    const swaps: { mesh: THREE.Mesh; detail: THREE.Material; flat: THREE.Material }[] = [];
    const detailGroup = new THREE.Group(); // 細部(草・葉・瓦の線)は on で消える
    const outlineGroup = new THREE.Group(); // 輪郭線は on で現れる
    S.scene.add(detailGroup, outlineGroup);

    const addSwap = (
      geo: THREE.BufferGeometry,
      detailColor: string,
      flatColor: string,
      pos: [number, number, number],
      scale: [number, number, number] = [1, 1, 1],
      rotY = 0,
    ) => {
      const detail = S.track(new THREE.MeshStandardMaterial({ color: detailColor, roughness: 0.9 }));
      const flat = S.track(new THREE.MeshStandardMaterial({
        color: flatColor, roughness: 1, flatShading: true,
      }));
      const mesh = new THREE.Mesh(geo, detail);
      mesh.position.set(...pos);
      mesh.scale.set(...scale);
      mesh.rotation.y = rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      S.scene.add(mesh);
      swaps.push({ mesh, detail, flat });
      // 輪郭: 少し大きくした裏面
      const outline = new THREE.Mesh(geo, S.track(new THREE.MeshBasicMaterial({
        color: "#2e2a26", side: THREE.BackSide,
      })));
      outline.position.copy(mesh.position);
      outline.scale.set(scale[0] * 1.035, scale[1] * 1.035, scale[2] * 1.035);
      outline.rotation.y = rotY;
      outlineGroup.add(outline);
      return mesh;
    };

    // 丘・地面・川
    addSwap(new THREE.SphereGeometry(3.4, 40, 24), "#5d8a4e", "#6fa055", [-2.6, -2.2, -3.4], [1.3, 1, 0.8]);
    addSwap(new THREE.SphereGeometry(3.0, 40, 24), "#4e7d46", "#5d9450", [2.9, -2.4, -3.8], [1.25, 1, 0.8]);
    addSwap(new THREE.CircleGeometry(8, 48).rotateX(-Math.PI / 2), "#79a85e", "#86b968", [0, 0.01, 0.5]);
    addSwap(new THREE.PlaneGeometry(1.5, 7).rotateX(-Math.PI / 2), "#4a86b8", "#5da3cc", [1.15, 0.03, 0.6], [1, 1, 1], 0.35);

    // 家: 壁・屋根・煙突・窓
    addSwap(new THREE.BoxGeometry(1.9, 1.35, 1.6), "#e8dcc4", "#f0e2c0", [-1.55, 0.68, -1.1]);
    addSwap(new THREE.ConeGeometry(1.75, 1.05, 4), "#a84a3a", "#c05a44", [-1.55, 1.88, -1.1], [1, 1, 0.82], Math.PI / 4);
    addSwap(new THREE.BoxGeometry(0.34, 0.8, 0.34), "#8a7a6a", "#9a8a78", [-0.95, 2.1, -1.3]);
    addSwap(new THREE.BoxGeometry(0.5, 0.85, 0.06), "#5a4230", "#6b4e38", [-1.55, 0.45, -0.27]);
    addSwap(new THREE.BoxGeometry(0.44, 0.44, 0.06), "#f7d774", "#ffd968", [-2.1, 0.95, -0.27]);
    addSwap(new THREE.BoxGeometry(0.44, 0.44, 0.06), "#f7d774", "#ffd968", [-1.0, 0.95, -0.27]);

    // 木々
    const rand = rng(42);
    for (const [x, z, s] of [[-3.3, -0.6, 1.15], [0.1, -2.2, 1.35], [3.2, -1.4, 1.2], [2.5, 0.7, 0.9], [-2.9, 1.2, 0.85]] as const) {
      addSwap(new THREE.CylinderGeometry(0.11, 0.16, 1.3, 10), "#5a4230", "#6b4e38", [x, 0.65 * s, z], [s, s, s]);
      addSwap(new THREE.SphereGeometry(0.85, 28, 20), "#3f7a44", "#4e9a52", [x, 1.85 * s, z], [s, s * 1.1, s]);
      // 葉の細部(小球の集まり)
      for (let i = 0; i < 16; i++) {
        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 10, 8),
          S.track(new THREE.MeshStandardMaterial({
            color: i % 3 ? "#4e8a4e" : "#6fae5e", roughness: 1,
          })),
        );
        const a = rand() * TAU;
        leaf.position.set(
          x + Math.cos(a) * 0.72 * s,
          1.85 * s + (rand() - 0.5) * 1.1 * s,
          z + Math.sin(a) * 0.72 * s,
        );
        leaf.castShadow = true;
        detailGroup.add(leaf);
      }
    }
    // 草の細部
    const grassMat = S.track(new THREE.MeshStandardMaterial({ color: "#5d9a4e", roughness: 1 }));
    for (let i = 0; i < 90; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.34, 6), grassMat);
      blade.position.set((rand() - 0.5) * 8, 0.17, (rand() - 0.5) * 5 + 0.6);
      blade.rotation.z = (rand() - 0.5) * 0.5;
      detailGroup.add(blade);
    }
    // 太陽と雲
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), S.mat.glow("amber", 2.2));
    sun.position.set(3.4, 3.6, -4.5);
    S.scene.add(sun);
    for (const [x, y, z] of [[-2.8, 3.5, -4.2], [0.6, 4.0, -4.6]] as const) {
      addSwap(new THREE.SphereGeometry(0.62, 24, 16), "#f4f7f9", "#ffffff", [x, y, z], [1.7, 0.62, 0.8]);
    }
    // 人物
    const figure = S.props.figure("bone");
    figure.position.set(0.35, 0, 0.9);
    figure.rotation.y = -0.7;
    S.scene.add(figure);

    S.camera.fov = 40;
    S.camera.position.set(0.5, 2.5, 7.2);
    S.target.set(0, 1.35, -1);

    return {
      update(t, on) {
        for (const s of swaps) s.mesh.material = on ? s.flat : s.detail;
        detailGroup.visible = !on;
        outlineGroup.visible = on;
        // 川の光と雲のゆっくりした流れ(整数周期)
        sun.position.x = 3.4 + Math.sin((t / LOOP) * TAU) * 0.25;
      },
      hud(t, on) {
        return {
          tag: on ? "平らな色面と残る輪郭(油絵調)" : "細部まで写実的な風景",
          lines: [
            `色面 ${swaps.length}（素材差し替えで近似） · 細部 ${on ? "除去" : "表示"}`,
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [figure],
    };
  },
};
export default demo;
