/* 自作の小道具。旋盤(Lathe)の断面・角丸の箱・カプセルだけで組み、面取りの幅と素材の段階を揃える。
   どれも原点を床の上(y=0)に置いた形で返す。影の設定もここで済ませる。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Materials } from "./materials";

/** 影を落とし、受ける */
export function shadowed<T extends THREE.Object3D>(
  o: T,
  cast = true,
  receive = true,
): T {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return o;
}

/** 断面(半径, 高さ)の点列を回して作る。面取りの小さな段を自動で入れる */
function lathe(
  profile: [number, number][],
  segments = 64,
): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
}

export function createProps(mat: Materials) {
  return {
    /** 丸い台座。天面に差し色の細い光の輪。高さ h、半径 r */
    pedestal(r = 0.9, h = 0.55, accent: string = "teal"): THREE.Group {
      const g = new THREE.Group();
      g.name = "pedestal";
      const c = 0.025;
      const body = new THREE.Mesh(
        lathe([
          [0, 0],
          [r + 0.06, 0],
          [r + 0.08, c],
          [r + 0.08, 0.08],
          [r + 0.02, 0.1],
          [r, 0.12],
          [r, h - c],
          [r - c, h],
          [0, h],
        ]),
        mat.matte("graphite"),
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r - 0.07, 0.008, 8, 96),
        mat.glow(accent, 3),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = h + 0.002;
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(r - 0.12, r - 0.12, 0.012, 64),
        mat.matte("ink"),
      );
      top.position.y = h + 0.006;
      g.add(body, ring, top);
      g.userData.top = h + 0.012;
      return shadowed(g);
    },

    /** 人の大きさの目安になるマネキン(高さ約 1.75、足元が y=0、正面は +z)。
        先細りの四肢・関節・胴のくびれ・手足を持たせ、丸と箱だけの人形に見えないようにする。
        外からは 1 つの Group として置く・回す・拡大するだけで使われる(中の並びには依存させない) */
    figure(c: string = "bone"): THREE.Group {
      const g = new THREE.Group();
      g.name = "figure";
      const skin = mat.ceramic(c);
      const joint = mat.plastic("stone");
      const shoe = mat.matte("graphite");

      /** 先細りのカプセル(中心が原点、軸は y)。bottom 側の半径 rb、top 側の半径 rt、両端の球の中心の間が len */
      const limb = (rt: number, rb: number, len: number, m: THREE.Material) => {
        const pts: THREE.Vector2[] = [new THREE.Vector2(0, -len / 2 - rb)];
        for (let k = 1; k <= 6; k++) {
          const a = -Math.PI / 2 + (k / 6) * (Math.PI / 2);
          pts.push(new THREE.Vector2(rb * Math.cos(a), -len / 2 + rb * Math.sin(a)));
        }
        for (let k = 0; k <= 6; k++) {
          const a = (k / 6) * (Math.PI / 2);
          pts.push(new THREE.Vector2(rt * Math.cos(a), len / 2 + rt * Math.sin(a)));
        }
        return new THREE.Mesh(new THREE.LatheGeometry(pts, 24), m);
      };
      const ball = (r: number, x: number, y: number, z: number, m = joint) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m);
        b.position.set(x, y, z);
        return b;
      };

      for (const s of [-1, 1]) {
        const x = 0.1 * s;
        // 脚: 太もも・ひざ・すね・くつ
        const thigh = limb(0.082, 0.057, 0.41, skin);
        thigh.position.set(x, 0.675, 0);
        const shin = limb(0.054, 0.04, 0.38, skin);
        shin.position.set(x, 0.275, 0);
        const foot = new THREE.Mesh(new RoundedBoxGeometry(0.105, 0.07, 0.27, 3, 0.03), shoe);
        foot.position.set(x, 0.035, 0.045);
        g.add(thigh, shin, foot, ball(0.06, x, 0.47, 0.004), ball(0.042, x, 0.085, 0));

        // 腕: 肩を軸に少し開き、ひじを少し曲げる
        const arm = new THREE.Group();
        arm.position.set(0.205 * s, 1.41, 0);
        arm.rotation.z = 0.1 * s;
        const upper = limb(0.047, 0.04, 0.27, skin);
        upper.position.y = -0.15;
        const elbow = new THREE.Group();
        elbow.position.y = -0.29;
        elbow.rotation.x = -0.22;
        const fore = limb(0.039, 0.03, 0.25, skin);
        fore.position.y = -0.14;
        const hand = limb(0.028, 0.024, 0.06, skin);
        hand.position.y = -0.31;
        hand.scale.set(1.3, 1, 0.75);
        elbow.add(fore, hand, ball(0.04, 0, 0, 0));
        arm.add(upper, elbow, ball(0.058, 0, 0, 0));
        g.add(arm);
      }

      // 骨盤と、くびれのある胴(断面を滑らかな曲線でつないで回す)
      const hips = new THREE.Mesh(new THREE.SphereGeometry(0.15, 28, 18), skin);
      hips.scale.set(1.12, 0.6, 0.74);
      hips.position.y = 0.92;
      const prof = new THREE.SplineCurve(
        [
          [0.0, 0.88],
          [0.13, 0.9],
          [0.128, 0.98],
          [0.124, 1.05],
          [0.13, 1.12],
          [0.162, 1.25],
          [0.178, 1.34],
          [0.15, 1.44],
          [0.07, 1.5],
          [0.0, 1.51],
        ].map(([r, y]) => new THREE.Vector2(r, y)),
      ).getPoints(40);
      const torso = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), skin);
      torso.scale.set(1.1, 1, 0.7);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.052, 0.12, 20), joint);
      neck.position.y = 1.52;
      // 頭: 卵形(あご側をすぼめる)。顔は描かない(向きは足と肩で分かる)
      const headPts = new THREE.SplineCurve(
        [
          [0.0, -0.118],
          [0.05, -0.105],
          [0.088, -0.05],
          [0.104, 0.02],
          [0.092, 0.085],
          [0.05, 0.12],
          [0.0, 0.128],
        ].map(([r, y]) => new THREE.Vector2(r, y)),
      ).getPoints(24);
      const head = new THREE.Mesh(new THREE.LatheGeometry(headPts, 32), skin);
      head.scale.set(0.95, 1, 1.08);
      head.position.y = 1.64;
      g.add(hips, torso, neck, head);
      return shadowed(g);
    },

    /** 柱(礎石・柱身・柱頭)。奥行きの手がかりに並べる */
    column(h = 3.2, r = 0.22): THREE.Group {
      const g = new THREE.Group();
      g.name = "column";
      const base = new THREE.Mesh(
        new RoundedBoxGeometry(r * 3, 0.24, r * 3, 3, 0.03),
        mat.matte("graphite"),
      );
      base.position.y = 0.12;
      const shaft = new THREE.Mesh(
        lathe(
          [
            [0, 0],
            [r * 1.15, 0],
            [r, 0.08],
            [r * 0.9, h - 0.6],
            [r * 1.1, h - 0.5],
            [0, h - 0.5],
          ],
          32,
        ),
        mat.ceramic("stone"),
      );
      shaft.position.y = 0.24;
      const cap = new THREE.Mesh(
        new RoundedBoxGeometry(r * 3.2, 0.22, r * 3.2, 3, 0.03),
        mat.matte("graphite"),
      );
      cap.position.y = h - 0.15;
      g.add(base, shaft, cap);
      return shadowed(g);
    },

    /** 角丸の箱 */
    block(
      w = 1,
      h = 1,
      d = 1,
      m: THREE.Material = mat.ceramic("bone"),
    ): THREE.Mesh {
      const geo = new RoundedBoxGeometry(w, h, d, 4, Math.min(w, h, d) * 0.08);
      geo.translate(0, h / 2, 0);
      return shadowed(new THREE.Mesh(geo, m));
    },

    /** 門形の枠(2 本の柱と横棒)。振り子などを吊る。幅 w、高さ h */
    gantry(w = 4, h = 2.4, accent: string = "teal"): THREE.Group {
      const g = new THREE.Group();
      g.name = "gantry";
      const post = (x: number) => {
        const p = new THREE.Mesh(
          new RoundedBoxGeometry(0.12, h, 0.12, 3, 0.02),
          mat.metal("graphite"),
        );
        p.position.set(x, h / 2, 0);
        const foot = new THREE.Mesh(
          new RoundedBoxGeometry(0.5, 0.06, 0.5, 3, 0.02),
          mat.matte("graphite"),
        );
        foot.position.set(x, 0.03, 0);
        g.add(p, foot);
      };
      post(-w / 2);
      post(w / 2);
      const bar = new THREE.Mesh(
        new RoundedBoxGeometry(w + 0.3, 0.1, 0.16, 3, 0.02),
        mat.metal("stone"),
      );
      bar.position.y = h;
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.2, 0.012, 0.012),
        mat.glow(accent, 2.2),
      );
      line.position.set(0, h - 0.058, 0.08);
      g.add(bar, line);
      g.userData.barY = h - 0.05;
      return shadowed(g);
    },

    /** 床の立ち位置の印(発光する細い輪) */
    mark(r = 0.6, accent: string = "teal"): THREE.Mesh {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.012, r, 96),
        mat.glow(accent, 1.4),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.003;
      return m;
    },
  };
}
export type Props = ReturnType<typeof createProps>;
