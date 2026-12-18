/* ホワイトバランス。電球色と昼光を行き来する照明の下で、白いシャツと
   紙が白く記録される(on)か、光源の色がそのままかぶる(off)かの比較。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;

const demo: Demo = {
  id: "white-balance-color-constancy",
  still: 1.4,
  setup(S) {
    const studio = S.studio({
      floor: "plain",
      keyIntensity: 2.3,
      env: 0.22,
      focus: new THREE.Vector3(0, 1.5, 0),
    });

    // 部屋の壁と窓
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 5),
      S.track(new THREE.MeshStandardMaterial({ color: "#cfc8bc", roughness: 0.95 })),
    );
    wall.position.set(0, 2.5, -2.8);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const windowMat = S.track(new THREE.MeshStandardMaterial({
      color: "#dfeef5", emissive: "#cfe4f2", emissiveIntensity: 1.1, roughness: 0.4,
    }));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.6), windowMat);
    win.position.set(-3.1, 2.6, -2.75);
    S.scene.add(win);
    const frameMat = S.mat.matte("graphite");
    for (const x of [-4.1, -3.1, -2.1]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.7, 0.06), frameMat);
      bar.position.set(x, 2.6, -2.7);
      S.scene.add(bar);
    }

    // 白いシャツ(ハンガー掛け)
    const shirtGroup = new THREE.Group();
    shirtGroup.position.set(0.9, 2.55, -1.15);
    const hangerBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 10), S.mat.metal("stone"));
    hangerBar.rotation.z = Math.PI / 2;
    hangerBar.position.y = 0.55;
    shirtGroup.add(hangerBar);
    const whiteMat = S.track(new THREE.MeshStandardMaterial({ color: "#f7f5f0", roughness: 0.9 }));
    const shirtBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.5, 0.16), whiteMat);
    shirtBody.position.y = -0.35;
    shirtBody.castShadow = true;
    shirtGroup.add(shirtBody);
    for (const side of [-1, 1]) {
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.15), whiteMat);
      sleeve.position.set(side * 0.78, 0.22, 0);
      sleeve.rotation.z = side * -0.55;
      sleeve.castShadow = true;
      shirtGroup.add(sleeve);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 10, 28, Math.PI), whiteMat);
    collar.position.y = 0.42;
    collar.rotation.z = Math.PI;
    shirtGroup.add(collar);
    // ボタン列
    for (let i = 0; i < 5; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), S.mat.ceramic("stone"));
      btn.position.set(0, 0.25 - i * 0.3, 0.1);
      shirtGroup.add(btn);
    }
    S.scene.add(shirtGroup);

    // テーブル: 白い紙・マグ・果物・カラーチェッカー
    const table = S.props.block(4.8, 0.16, 2.0, S.mat.ceramic("#8a6a4e"));
    table.position.set(-0.3, 0.95, 0.35);
    S.scene.add(table);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.02, 1.15), whiteMat);
    paper.position.set(-1.55, 1.05, 0.55);
    paper.rotation.y = 0.3;
    paper.receiveShadow = true;
    S.scene.add(paper);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.42, 24), whiteMat);
    mug.position.set(-0.55, 1.25, 0.15);
    mug.castShadow = true;
    S.scene.add(mug);
    const fruitColors = ["#e4572e", "#f2b134", "#7fb069"];
    fruitColors.forEach((color, i) => {
      const fruit = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 24, 18),
        S.track(new THREE.MeshStandardMaterial({ color, roughness: 0.45 })),
      );
      fruit.position.set(0.25 + i * 0.42, 1.24, 0.75 - (i % 2) * 0.3);
      fruit.castShadow = true;
      S.scene.add(fruit);
    });
    // カラーチェッカー(色の基準)
    const checker = new THREE.Group();
    const patchColors = [
      "#735244", "#c29682", "#627a9d", "#576c43", "#8580b1", "#67bdaa",
      "#d67e2c", "#505fa6", "#c15a63", "#5e3c6c", "#9dbc40", "#e0a32e",
      "#383d96", "#469449", "#af363c", "#e7c71f", "#bb5695", "#0885a1",
      "#f3f3f2", "#c8c8c8", "#a0a0a0", "#7a7a79", "#555555", "#343434",
    ];
    patchColors.forEach((color, i) => {
      const patch = new THREE.Mesh(
        new THREE.BoxGeometry(0.17, 0.17, 0.02),
        S.track(new THREE.MeshStandardMaterial({ color, roughness: 0.85 })),
      );
      patch.position.set((i % 6) * 0.19 - 0.475, 0.28 - Math.floor(i / 6) * 0.19, 0);
      checker.add(patch);
    });
    const checkerBack = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.92, 0.04), S.mat.matte("ink"));
    checkerBack.position.z = -0.03;
    checker.add(checkerBack);
    checker.position.set(-1.7, 1.62, -0.55);
    checker.rotation.x = -0.18;
    S.scene.add(checker);

    // ランプ(光源そのものの色は常に見える)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(2.75, 0, 0.9);
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.5, 12), S.mat.metal("graphite"));
    lampPole.position.y = 1.25;
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.5, 24, 1, true),
      S.track(new THREE.MeshStandardMaterial({
        color: "#e8dcc4", roughness: 0.9, side: THREE.DoubleSide,
      })),
    );
    lampShade.position.y = 2.62;
    const bulbMat = S.track(new THREE.MeshStandardMaterial({
      color: "#201a14", emissive: "#ffb056", emissiveIntensity: 3, roughness: 0.6,
    }));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 12), bulbMat);
    bulb.position.y = 2.5;
    lampGroup.add(lampPole, lampShade, bulb);
    S.scene.add(lampGroup);

    S.camera.fov = 40;
    S.camera.position.set(0.5, 2.5, 6.2);
    S.target.set(-0.1, 1.7, -0.6);

    const lights = [studio.key, studio.pool, studio.hemi, studio.rim];
    const baseColors = lights.map((l) => l.color.clone());
    const warm = new THREE.Color("#ffb056"); // 電球色 2800K
    const cool = new THREE.Color("#bcd6f2"); // 昼光 6500K
    const neutral = new THREE.Color("#ffffff");
    const tmp = new THREE.Color();

    // 色温度: 2800K⇄6500K を 1 周期で往復
    const tempAt = (t: number) => {
      const u = ((t % LOOP) + LOOP) % LOOP / LOOP;
      const k = 0.5 - 0.5 * Math.cos(u * TAU);
      return lerp(2800, 6500, k);
    };

    return {
      update(t, on) {
        const temp = tempAt(t);
        const k = clamp((temp - 2800) / 3700, 0, 1);
        tmp.copy(warm).lerp(cool, k);
        // 光源の見た目(電球・窓)は常に本当の色
        bulbMat.emissive.copy(tmp);
        windowMat.emissive.copy(tmp);
        // 照明の色: off は光源色そのまま、on は逆ゲインで白を白に戻す
        lights.forEach((light, i) => {
          if (on) light.color.copy(baseColors[i]!).lerp(neutral, 0.25);
          else light.color.copy(baseColors[i]!).multiply(tmp).multiplyScalar(1.55);
        });
        shirtGroup.rotation.y = Math.sin((t / LOOP) * TAU) * 0.08;
      },
      hud(t, on) {
        const temp = tempAt(t);
        const k = clamp((temp - 2800) / 3700, 0, 1);
        tmp.copy(warm).lerp(cool, k);
        // 補正ゲイン(白を白に戻す倍率)
        const gainR = on ? 1 / Math.max(tmp.r, 0.05) : 1;
        const gainB = on ? 1 / Math.max(tmp.b, 0.05) : 1;
        const norm = Math.max(gainR, gainB, 1);
        return {
          tag: on ? "白いシャツが白く記録される" : "光源の色がそのままかぶる",
          lines: [
            `光源 ${fmt.num(temp, 0)}K · 補正 R×${fmt.num(gainR / norm)} B×${fmt.num(gainB / norm)}`,
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [shirtGroup],
    };
  },
};
export default demo;
