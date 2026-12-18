/* 退場は入場より速く弱く。アプリ画面のカードが入れ替わり、
   去るカードはすっと消えて、来るカードが順に入る。
   比較の off は「退場も入場と同じ長さと強さ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, ease } from "../../kit/math";
import { ENTER_SEC, EXIT_LOOP, EXIT_SEC, cardTexture } from "./three";
import type { Demo } from "../../demos/types";

type Card = { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; page: number; row: number;
  ghosts: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] };

const demo: Demo = {
  id: "exit-faster-than-enter",
  still: 1.16,   // 切り替えの最中: 去るカードと入るカードが同時に見える瞬間
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.4, env: 0.2, focus: new THREE.Vector3(0, 1.6, 0) });
    // スマートフォンの画面
    const phone = S.props.block(2.0, 3.4, 0.12, S.mat.plastic("ink"));
    phone.position.set(0, 0.1, -0.08);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 3.2), S.mat.matte("#20242c"));
    screen.position.set(0, 1.8, 0.0);
    S.scene.add(phone, screen);
    const header = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.42), S.mat.plastic("teal"));
    header.position.set(0, 3.18, 0.01);
    S.scene.add(header);

    const pages: [string, string][][] = [
      [["朝の予定", "#3fd8c7"], ["買い物リスト", "#ffb056"], ["天気", "#9a8cff"]],
      [["新着メッセージ", "#ff6f61"], ["写真", "#3fd8c7"], ["メモ", "#ffb056"]],
    ];
    const cards: Card[] = [];
    pages.forEach((page, p) => {
      page.forEach(([title, accent], row) => {
        const mat = new THREE.MeshBasicMaterial({ map: S.track(cardTexture(title, accent)), transparent: true });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.51), mat);
        mesh.position.set(0, 2.55 - row * 0.72, 0.03 + p * 0.005);
        S.scene.add(mesh);
        // 移動の残像。入場は長く濃く、退場(on)は短く薄くして速度差を静止画でも読ませる
        const ghosts = [0, 1, 2].map((i) => {
          const gmat = new THREE.MeshBasicMaterial({ map: mat.map, transparent: true, opacity: 0, depthWrite: false });
          const gmesh = new THREE.Mesh(mesh.geometry, gmat);
          gmesh.position.copy(mesh.position);
          gmesh.position.z -= 0.002 * (i + 1);
          gmesh.visible = false;
          S.scene.add(gmesh);
          return { mesh: gmesh, mat: gmat };
        });
        cards.push({ mesh, mat, page: p, row, ghosts });
      });
    });

    S.camera.fov = 36;
    S.camera.position.set(0.45, 1.95, 4.9);
    S.target.set(0, 1.75, 0);

    // 切り替えは t=1.0(A→B)と t=3.8(B→A)
    const switches = [1.0, 3.8];
    return {
      update(t, on) {
        const lt = ((t % EXIT_LOOP) + EXIT_LOOP) % EXIT_LOOP;
        const exitSec = on ? EXIT_SEC : ENTER_SEC;
        // 現在のページと、切り替えからの経過
        let current = 0;
        let since = 99;
        let leaving = -1;
        for (let i = 0; i < switches.length; i++) {
          const u = lt - switches[i]!;
          if (u >= 0 && u < 2.4) {
            current = (i + 1) % 2;
            leaving = i % 2;
            since = u;
          } else if (u >= 2.4) {
            current = (i + 1) % 2;
            leaving = -1;
            since = 99;
          }
        }
        for (const card of cards) {
          const homeY = 2.55 - card.row * 0.72;
          // 残像の間隔と濃さ。入場は長く、退場(on)は短く薄い
          let trail = 0;
          let trailAlpha = 0;
          if (card.page === current) {
            const k = ease.outCubic(clamp((since - card.row * 0.09) / ENTER_SEC));
            card.mesh.position.set((1 - k) * 0.55, homeY, card.mesh.position.z);
            card.mat.opacity = k;
            card.mesh.visible = k > 0.01;
            trail = 0.17 * (1 - k) + 0.02;
            trailAlpha = 0.32 * k * (1 - k) * 4;
          } else if (card.page === leaving) {
            const k = clamp(since / exitSec);
            // on: 小さく沈んで早く消える。off: 入場と同じ距離を同じ時間かけて去る
            const dist = on ? 0.22 : 0.55;
            card.mesh.position.set(-k * dist, homeY - k * (on ? 0.12 : 0), card.mesh.position.z);
            card.mat.opacity = 1 - k;
            card.mesh.visible = k < 1;
            trail = on ? 0.055 : 0.17;
            trailAlpha = (on ? 0.16 : 0.32) * (1 - k);
          } else {
            card.mesh.visible = false;
          }
          card.ghosts.forEach((g, i) => {
            // 残像は進行方向の後ろ(+x 側、退場では少し上)に置く
            g.mesh.position.set(
              card.mesh.position.x + trail * (i + 1),
              card.mesh.position.y + (card.page === leaving && on ? 0.03 * (i + 1) : 0),
              g.mesh.position.z,
            );
            g.mat.opacity = trailAlpha * (1 - i * 0.3);
            g.mesh.visible = card.mesh.visible && g.mat.opacity > 0.01;
          });
        }
      },
      hud(t, on) {
        const lt = ((t % EXIT_LOOP) + EXIT_LOOP) % EXIT_LOOP;
        return {
          tag: on ? "退場は短く、入場は丁寧" : "退場と入場が同じ強さ",
          lines: [
            `t ${fmt.sec(lt)} / ${EXIT_LOOP}s`,
            `enter ${Math.round(ENTER_SEC * 1000)}ms · exit ${Math.round((on ? EXIT_SEC : ENTER_SEC) * 1000)}ms`,
          ],
        };
      },
      select: [phone],
    };
  },
};
export default demo;
