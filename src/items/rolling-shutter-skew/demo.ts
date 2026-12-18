/* ローリングシャッターの傾き。カメラが速くパンすると、行ごとの読み出し
   時刻差で柱や建物が斜めに歪む(on)。off は全行同時で真っ直ぐ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const ROWS = 22; // 読み出し行の分割

const demo: Demo = {
  id: "rolling-shutter-skew",
  still: 2.5,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 50,
      shadowExtent: 9,
      fogNear: 14,
      fogFar: 38,
      focus: new THREE.Vector3(0, 1.8, -3),
    });
    S.scene.background = new THREE.Color("#a8c4d8");

    // 駅のホームと線路
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.5, 3.4),
      S.track(new THREE.MeshStandardMaterial({ color: "#9aa0a3", roughness: 0.95 })),
    );
    platform.position.set(0, 0.25, 1.6);
    platform.receiveShadow = true;
    S.scene.add(platform);
    const trackBed = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.12, 2.6),
      S.track(new THREE.MeshStandardMaterial({ color: "#555a5e", roughness: 1 })),
    );
    trackBed.position.set(0, 0.06, -1.6);
    trackBed.receiveShadow = true;
    S.scene.add(trackBed);
    for (const z of [-2.15, -1.05]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(16, 0.09, 0.09), S.mat.chrome());
      rail.position.set(0, 0.17, z);
      S.scene.add(rail);
    }

    // 歪む対象: 柱・建物・標識を「行ごとの帯」で組み、帯ごとに横へずらす
    type Banded = { group: THREE.Group; bands: THREE.Mesh[]; baseX: number };
    const banded: Banded[] = [];
    const addBanded = (
      x: number, z: number, w: number, h: number, d: number,
      color: string, yBase = 0.5,
    ) => {
      const group = new THREE.Group();
      group.position.set(x, yBase, z);
      const mat = S.track(new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));
      const bands: THREE.Mesh[] = [];
      const bandH = h / ROWS;
      for (let i = 0; i < ROWS; i++) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(w, bandH * 1.02, d), mat);
        band.position.y = bandH * (i + 0.5);
        band.castShadow = true;
        band.receiveShadow = true;
        group.add(band);
        bands.push(band);
      }
      S.scene.add(group);
      banded.push({ group, bands, baseX: x });
      return group;
    };
    // ホームの柱(真っ直ぐなはずの縦線)
    for (const x of [-4.4, -1.5, 1.5, 4.4]) addBanded(x, 0.4, 0.34, 3.6, 0.34, "#3f5d6b");
    // 屋根
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.16, 3.0), S.mat.ceramic("#6b7a84"));
    roof.position.set(0, 4.25, 0.9);
    roof.castShadow = true;
    S.scene.add(roof);
    // 奥の建物群
    addBanded(-5.2, -5.5, 3.0, 5.2, 1.6, "#c8b8a2", 0);
    addBanded(-1.4, -6.2, 2.6, 6.4, 1.6, "#a8b8c8", 0);
    addBanded(2.4, -5.8, 3.2, 4.6, 1.6, "#c8a29a", 0);
    addBanded(5.8, -6.4, 2.8, 5.8, 1.6, "#b5c4a8", 0);
    // 駅名標
    addBanded(0, 0.15, 1.7, 0.85, 0.1, "#274156", 2.55);

    // 電車(速く通過する)
    const train = new THREE.Group();
    const trainBody = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 1.7, 1.5),
      S.track(new THREE.MeshStandardMaterial({ color: "#c8ccd2", roughness: 0.35, metalness: 0.5 })),
    );
    trainBody.position.y = 1.35;
    trainBody.castShadow = true;
    train.add(trainBody);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(7.52, 0.34, 1.52),
      S.track(new THREE.MeshStandardMaterial({ color: "#2e7d6b", roughness: 0.5 })),
    );
    stripe.position.y = 1.05;
    train.add(stripe);
    const winMat = S.track(new THREE.MeshStandardMaterial({ color: "#22303c", roughness: 0.2 }));
    for (let i = 0; i < 7; i++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.62), winMat);
      win.position.set(-3.1 + i * 1.03, 1.68, 0.76);
      train.add(win);
    }
    train.position.z = -1.6;
    S.scene.add(train);

    // 待つ人物
    const figure = S.props.figure("bone");
    figure.position.set(-2.6, 0.5, 1.9);
    figure.rotation.y = Math.PI;
    S.scene.add(figure);

    S.camera.fov = 42;
    S.camera.position.set(0, 2.3, 8.6);
    S.target.set(0, 2.0, -2);

    // パン: 左右へ往復。速度が最大のところで傾きも最大
    const panAt = (t: number) => {
      const u = ((t % LOOP) + LOOP) % LOOP / LOOP;
      const x = Math.sin(u * TAU * 2) * 2.6;
      const vel = Math.cos(u * TAU * 2) * 2.6 * (TAU * 2 / LOOP); // m/s
      return { x, vel };
    };

    return {
      update(t, on) {
        const { x, vel } = panAt(t);
        S.camera.position.x = x;
        S.target.x = x * 0.82;
        // 電車はパンと逆向きに速く流れる(2 周期でループ一致)
        const tu = ((t / LOOP) * 2 % 1 + 1) % 1;
        train.position.x = -11 + tu * 22;
        // 読み出し 33ms の間にカメラが動く分だけ、上の行ほど横へずれる
        const readout = 0.033;
        const skewTotal = on ? clamp(-vel * readout * 9, -1.15, 1.15) : 0;
        for (const item of banded) {
          item.bands.forEach((band, i) => {
            const rowK = i / (ROWS - 1); // 下の行=先に読む
            band.position.x = skewTotal * rowK;
          });
        }
        roof.position.x = skewTotal * 0.95;
      },
      hud(t, on) {
        const { vel } = panAt(t);
        const skew = on ? clamp(-vel * 0.033 * 9, -1.15, 1.15) : 0;
        const skewDeg = THREE.MathUtils.radToDeg(Math.atan(Math.abs(skew) / 3.6));
        return {
          tag: on ? "柱と建物が斜めに歪む" : "全行同時で真っ直ぐ写る",
          lines: [
            `パン速度 ${fmt.num(Math.abs(vel), 1)} m/s · 読み出し 33ms`,
            `上下のずれ ${fmt.num(Math.abs(skew))} m · 傾き ${fmt.deg(skewDeg, 1)}`,
          ],
        };
      },
      select: [train],
    };
  },
};
export default demo;
