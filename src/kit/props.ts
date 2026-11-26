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

    /** 人の大きさの目安になる簡単なマネキン(高さ約 1.7)。素材の色 c */
    figure(c: string = "bone"): THREE.Group {
      const g = new THREE.Group();
      g.name = "figure";
      const m = mat.ceramic(c);
      const joint = mat.ceramic("stone");
      const cap = (
        r: number,
        len: number,
        x: number,
        y: number,
        z = 0,
        rz = 0,
      ) => {
        const mesh = new THREE.Mesh(
          new THREE.CapsuleGeometry(r, len, 8, 24),
          m,
        );
        mesh.position.set(x, y, z);
        mesh.rotation.z = rz;
        g.add(mesh);
        return mesh;
      };
      cap(0.085, 0.62, -0.11, 0.42); // 脚
      cap(0.085, 0.62, 0.11, 0.42);
      const hips = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 32, 16),
        joint,
      );
      hips.scale.set(1.2, 0.7, 0.9);
      hips.position.y = 0.86;
      g.add(hips);
      const torso = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.17, 0.34, 8, 32),
        m,
      );
      torso.position.y = 1.16;
      torso.scale.set(1.15, 1, 0.78);
      g.add(torso);
      cap(0.06, 0.5, -0.3, 1.04, 0, -0.07); // 腕(肩から下げる)
      cap(0.06, 0.5, 0.3, 1.04, 0, 0.07);
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.06, 0.1, 16),
        joint,
      );
      neck.position.y = 1.46;
      g.add(neck);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 24), m);
      head.scale.set(0.92, 1.12, 1);
      head.position.y = 1.6;
      g.add(head);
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
