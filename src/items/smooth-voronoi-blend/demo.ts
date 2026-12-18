/* 溶け合うセル模様(スムーズボロノイ)。陶器の壺と床タイルの模様が、
   鋭い境界(off)から丸みのある有機的なセル(on)へ変わる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const CELLS = 42;

/** ボロノイ模様のテクスチャ。smooth で境界を溶かす */
function voronoiTexture(
  track: <T extends { dispose(): void }>(x: T) => T,
  smooth: boolean,
): THREE.CanvasTexture {
  const N = 192;
  const rand = rng(99);
  const seeds: [number, number][] = [];
  for (let i = 0; i < CELLS; i++) seeds.push([rand(), rand()]);
  const palette = [
    [0.91, 0.44, 0.32], [0.16, 0.62, 0.56], [0.96, 0.64, 0.38],
    [0.35, 0.55, 0.75], [0.85, 0.72, 0.45], [0.55, 0.42, 0.68],
  ];
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const g = c.getContext("2d")!;
  const img = g.createImageData(N, N);
  const k = smooth ? 0.16 : 0.001; // 滑らかな最小値の幅
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const px = x / N;
      const py = y / N;
      // 最近傍と次近傍(タイル状に繰り返すため 3x3 の複製を見る)
      let f1 = 9, f2 = 9, id1 = 0, id2 = 0;
      for (let i = 0; i < CELLS; i++) {
        const [sx, sy] = seeds[i]!;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const dx = px - (sx + ox);
            const dy = py - (sy + oy);
            const d = Math.hypot(dx, dy);
            if (d < f1) { f2 = f1; id2 = id1; f1 = d; id1 = i; }
            else if (d < f2) { f2 = d; id2 = i; }
          }
        }
      }
      // 境界付近で 2 セルの色を混ぜる(スムーズボロノイの溶け合い)
      const edge = f2 - f1;
      const mixK = smooth ? clamp(0.5 - edge / (2 * k), 0, 1) : 0;
      const ca = palette[id1 % palette.length]!;
      const cb = palette[id2 % palette.length]!;
      const shade = 1 - clamp(f1 * 1.15, 0, 0.38); // 中心が明るい
      const border = smooth
        ? 1 - 0.25 * Math.exp(-Math.pow(edge / 0.045, 2))
        : edge < 0.012 ? 0.45 : 1;
      const idx = (y * N + x) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const v = (ca[ch]! * (1 - mixK) + cb[ch]! * mixK) * shade * border;
        img.data[idx + ch] = clamp(v, 0, 1) * 255;
      }
      img.data[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

const demo: Demo = {
  id: "smooth-voronoi-blend",
  still: 1.2,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 48,
      focus: new THREE.Vector3(0, 1.4, 0),
    });

    const sharpTex = voronoiTexture(S.track, false);
    const smoothTex = voronoiTexture(S.track, true);
    const vaseMat = S.track(new THREE.MeshPhysicalMaterial({
      map: smoothTex, roughness: 0.32, clearcoat: 0.65, clearcoatRoughness: 0.35,
    }));
    const floorTexSharp = sharpTex.clone();
    const floorTexSmooth = smoothTex.clone();
    for (const tex of [floorTexSharp, floorTexSmooth]) {
      tex.repeat.set(3, 3);
      tex.needsUpdate = true;
      S.track(tex);
    }
    const floorMat = S.track(new THREE.MeshStandardMaterial({
      map: floorTexSmooth, roughness: 0.55,
    }));

    // 壺(旋盤形)
    const profile: [number, number][] = [
      [0.02, 0], [0.52, 0], [0.72, 0.18], [0.86, 0.62], [0.8, 1.15],
      [0.52, 1.62], [0.4, 1.95], [0.48, 2.2], [0.56, 2.32],
    ];
    const vase = new THREE.Mesh(
      new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 72),
      vaseMat,
    );
    vase.position.set(-0.55, 0.42, 0);
    vase.castShadow = true;
    vase.receiveShadow = true;
    S.scene.add(vase);
    const pedestal = S.props.pedestal(0.95, 0.42, "amber");
    pedestal.position.set(-0.55, 0, 0);
    S.scene.add(pedestal);

    // 模様タイルの床
    const floor = new THREE.Mesh(new THREE.CircleGeometry(5.2, 56).rotateX(-Math.PI / 2), floorMat);
    floor.position.y = 0.01;
    floor.receiveShadow = true;
    S.scene.add(floor);

    // 小さな器と球(模様の応用例)
    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 40, 20, 0, TAU, Math.PI * 0.45, Math.PI * 0.55),
      vaseMat,
    );
    bowl.position.set(1.55, 0.62, 0.75);
    bowl.castShadow = true;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 28), vaseMat);
    orb.position.set(1.7, 0.44, -0.85);
    orb.castShadow = true;
    S.scene.add(bowl, orb);
    const figure = S.props.figure("bone");
    figure.position.set(-2.4, 0, 0.9);
    figure.rotation.y = 0.7;
    S.scene.add(figure);

    S.camera.fov = 40;
    S.camera.position.set(1.6, 2.8, 6.0);
    S.target.set(-0.2, 1.45, 0);

    return {
      update(t, on) {
        vaseMat.map = on ? smoothTex : sharpTex;
        floorMat.map = on ? floorTexSmooth : floorTexSharp;
        // 壺がゆっくり回って模様のつながりが見える(1 回転/ループ)
        vase.rotation.y = (t / LOOP) * TAU;
        orb.rotation.y = -(t / LOOP) * TAU;
      },
      hud(t, on) {
        return {
          tag: on ? "溶け合う柔らかいセル模様" : "鋭い境界のセル模様",
          lines: [
            `セル ${CELLS} 個 · 混ぜ幅 k ${on ? "0.16" : "0.00"}`,
            `壺の回転 ${fmt.deg(((t / LOOP) % 1) * 360)} · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [vase],
    };
  },
};
export default demo;
