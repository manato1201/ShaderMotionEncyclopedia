/* 動きを減らす代替表現。2台の画面を並べ、左は大きく滑り込む動き、
   右はその場のフェードで順序と出現を伝える。比較の on は右(代替)を強調し、
   off は左(滑り込み)を強調する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, ease, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";

const LOOP = 4;
const M = (c: string, r = 0.85, mt = 0) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: mt });
function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const box = (w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0, r = 0.85) =>
  mesh(new THREE.BoxGeometry(w, h, d), M(c, r), x, y, z);
const ph = (t: number) => ((t / LOOP) % 1 + 1) % 1;

type Card = { g: THREE.Group; mats: THREE.MeshStandardMaterial[]; y: number; i: number; streak: THREE.Mesh };

const demo: Demo = {
  id: "reduced-motion-equivalence",
  still: 1.1,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.9, 0) });
    const accents = ["#c9553e", "#e8a13c", "#5d9a6e", "#3e7a8a", "#7a6ea8"];
    const makePanel = (header: string) => {
      const panel = new THREE.Group();
      panel.add(box(3.3, 4.3, 0.14, "#22262e", 0, 0, 0, 0.45));
      const screen = mesh(new THREE.PlaneGeometry(3.05, 4.05), M("#f2efe8", 0.6), 0, 0, 0.08);
      screen.castShadow = false;
      panel.add(screen);
      panel.add(box(2.7, 0.34, 0.03, header, 0, 1.72, 0.1, 0.6)); // ヘッダ
      const cards: Card[] = [];
      for (let i = 0; i < 5; i++) {
        const g = new THREE.Group();
        const mats: THREE.MeshStandardMaterial[] = [];
        const mk = (m: THREE.Mesh) => {
          mats.push(m.material as THREE.MeshStandardMaterial);
          g.add(m);
          return m;
        };
        mk(box(2.7, 0.56, 0.05, "#ffffff", 0, 0, 0, 0.65));
        mk(box(0.44, 0.44, 0.06, accents[i]!, -1.02, 0, 0.01, 0.6));
        mk(box(1.5, 0.11, 0.06, "#4a4f56", 0.18, 0.12, 0.01, 0.7));
        mk(box(1.15, 0.09, 0.06, "#b9bec6", 0.0, -0.12, 0.01, 0.7));
        // 滑り込みの軌跡(左の画面でのみ見せる)
        const streak = mesh(
          new THREE.BoxGeometry(1.6, 0.07, 0.02),
          new THREE.MeshBasicMaterial({ color: accents[i]!, transparent: true, opacity: 0.45, depthWrite: false }),
          -2.0, 0, 0,
        );
        streak.castShadow = false;
        g.add(streak);
        const y = 1.12 - i * 0.72;
        g.position.set(0, y, 0.12);
        panel.add(g);
        cards.push({ g, mats, y, i, streak });
      }
      // 強調表示用の暗幕(強調されていない側を落とす)
      const dim = new THREE.Mesh(
        new THREE.PlaneGeometry(3.34, 4.34),
        new THREE.MeshBasicMaterial({ color: "#05070a", transparent: true, opacity: 0, depthWrite: false }),
      );
      dim.position.z = 0.3;
      dim.renderOrder = 5;
      panel.add(dim);
      panel.scale.setScalar(0.8);
      S.scene.add(panel);
      return { panel, cards, dim };
    };
    const slide = makePanel("#b5524a"); // 左: 大きく滑り込む
    slide.panel.position.set(-1.85, 2.05, 0);
    const fade = makePanel("#3e7a8a"); // 右: その場のフェード
    fade.panel.position.set(1.85, 2.05, 0);

    S.camera.fov = 36;
    S.camera.position.set(0, 2.35, 8.4);
    S.target.set(0, 2.0, 0);
    let travel = 0;
    return {
      update(t, on) {
        const p = ph(t);
        travel = 0;
        const run = (cards: Card[], mode: "slide" | "fade") => {
          for (const card of cards) {
            const start = 0.06 + card.i * 0.09;
            const k = clamp((p - start) / 0.22);
            const out = clamp((p - 0.86) / 0.12);
            const alpha = (mode === "fade" ? k : clamp(k * 1.6)) * (1 - out);
            if (mode === "fade") {
              card.g.position.set(0, card.y, 0.12);
              const s = lerp(0.97, 1, ease.outCubic(k));
              card.g.scale.set(s, s, 1);
              card.streak.visible = false;
            } else {
              const e = ease.outBack(k);
              const x = lerp(-2.3, 0, e); // 左の画面の外から滑り込む(右の画面へはみ出さない)
              travel = Math.max(travel, Math.abs(x));
              card.g.position.set(x, card.y + Math.sin(k * Math.PI) * 0.12, 0.12);
              card.g.scale.set(1, 1, 1);
              card.streak.visible = k > 0.02 && k < 0.98;
            }
            for (const m of card.mats) {
              m.transparent = true;
              m.opacity = alpha;
            }
            card.g.visible = alpha > 0.01;
          }
        };
        run(slide.cards, "slide");
        run(fade.cards, "fade");
        // on では代替(右)を、off では滑り込み(左)を強調する
        (slide.dim.material as THREE.MeshBasicMaterial).opacity = on ? 0.45 : 0;
        (fade.dim.material as THREE.MeshBasicMaterial).opacity = on ? 0 : 0.45;
        slide.panel.scale.setScalar(on ? 0.78 : 0.84);
        fade.panel.scale.setScalar(on ? 0.84 : 0.78);
      },
      hud(_t, on) {
        return {
          tag: on ? "右: その場のフェードで現れる" : "左: 大きく滑り込んで弾む",
          lines: [
            `カード各5枚 · 左の移動距離 ${fmt.num(travel)} m · 右の移動距離 0.00 m`,
            on ? "順序と出現は保たれる" : "前庭への刺激が強い動き",
          ],
        };
      },
      select: [fade.panel],
    };
  },
};
export default demo;
