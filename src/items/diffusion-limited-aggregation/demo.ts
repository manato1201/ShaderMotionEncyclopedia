/* 樹枝状に育つ霜の結晶。窓ガラスの上で、漂う粒子が枝先に付いて
   入り組んだ樹枝状の模様へ育つ。off は粒子が散らばったまま付着しない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, rng, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const GW = 110;
const GH = 72;
const N = 850;

/** DLA: 中心の種から、ランダムウォークした粒子が枝に触れた所で固まる */
function growCrystal(): { x: number; y: number }[] {
  const rand = rng(1234);
  const grid = new Uint8Array(GW * GH);
  const pts: { x: number; y: number }[] = [];
  const cx = Math.floor(GW / 2);
  const cy = Math.floor(GH / 2);
  const put = (x: number, y: number) => {
    grid[y * GW + x] = 1;
    pts.push({ x, y });
  };
  put(cx, cy);
  let guard = 0;
  while (pts.length < N && guard++ < N * 60) {
    // 枝の外側の円周から粒子を放つ
    const a = rand() * TAU;
    const r = 12 + Math.sqrt(pts.length) * 1.15;
    let x = Math.round(cx + Math.cos(a) * r);
    let y = Math.round(cy + Math.sin(a) * r * (GH / GW));
    for (let step = 0; step < 900; step++) {
      if (x < 2 || x >= GW - 2 || y < 2 || y >= GH - 2) break;
      const near =
        grid[y * GW + x + 1] || grid[y * GW + x - 1] ||
        grid[(y + 1) * GW + x] || grid[(y - 1) * GW + x];
      if (near && !grid[y * GW + x]) {
        put(x, y);
        break;
      }
      const d = Math.floor(rand() * 4);
      if (d === 0) x++;
      else if (d === 1) x--;
      else if (d === 2) y++;
      else y--;
    }
  }
  return pts;
}

const demo: Demo = {
  id: "diffusion-limited-aggregation",
  still: 5.2,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -30, keyElevation: 40, keyIntensity: 1.7,
      rim: 0.7, env: 0.18, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 1.7, 0),
    });
    // 夜の窓: 枠とガラス、向こうの月と雪の丘
    const frameMat = S.mat.matte("#4a3626");
    const W = 4.9;
    const H = 3.2;
    const paneY = 1.95;
    const night = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 2.5, H + 2),
      new THREE.MeshBasicMaterial({ color: "#16263e", fog: false }),
    );
    night.position.set(0, paneY, -1.15);
    S.scene.add(night);
    const moon = new THREE.Mesh(
      new THREE.CircleGeometry(0.34, 36),
      new THREE.MeshBasicMaterial({ color: "#f2ead2", fog: false }),
    );
    moon.position.set(1.75, paneY + 1.05, -1.1);
    S.scene.add(moon);
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18), S.mat.matte("#dfe9f2"));
    hill.scale.set(4.6, 0.85, 0.7);
    hill.position.set(-0.6, paneY - H / 2 - 0.35, -0.95);
    S.scene.add(hill);
    const starRand = rng(99);
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(140 * 3);
    for (let i = 0; i < 140; i++) {
      starPos[i * 3] = (starRand() - 0.5) * (W + 2);
      starPos[i * 3 + 1] = paneY + (starRand() - 0.3) * H;
      starPos[i * 3 + 2] = -1.08;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#cfe0f2", size: 0.035 }));
    S.scene.add(stars);

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      new THREE.MeshPhysicalMaterial({
        color: "#b9d2e4", transparent: true, opacity: 0.16, roughness: 0.12, metalness: 0,
      }),
    );
    glass.position.set(0, paneY, 0);
    S.scene.add(glass);
    const bar = (w: number, h: number, x: number, y: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), frameMat);
      m.position.set(x, y, 0.02);
      m.castShadow = true;
      S.scene.add(m);
    };
    bar(W + 0.24, 0.16, 0, paneY + H / 2 + 0.08);
    bar(W + 0.24, 0.16, 0, paneY - H / 2 - 0.08);
    bar(0.16, H + 0.3, -W / 2 - 0.08, paneY);
    bar(0.16, H + 0.3, W / 2 + 0.08, paneY);
    bar(0.09, H, 0, paneY);
    // 窓辺と鉢植え、湯気の立つマグ
    const sill = new THREE.Mesh(new THREE.BoxGeometry(W + 0.7, 0.11, 0.62), frameMat);
    sill.position.set(0, paneY - H / 2 - 0.22, 0.22);
    sill.castShadow = true;
    sill.receiveShadow = true;
    S.scene.add(sill);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.3, 18), S.mat.ceramic("#a34a3c"));
    pot.position.set(-1.95, paneY - H / 2 + 0.0, 0.3);
    pot.castShadow = true;
    S.scene.add(pot);
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.5, 8), S.mat.ceramic("#3d6e4a"));
      const a = (i / 7) * TAU;
      leaf.position.set(-1.95 + Math.cos(a) * 0.1, paneY - H / 2 + 0.38, 0.3 + Math.sin(a) * 0.1);
      leaf.rotation.set(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55);
      S.scene.add(leaf);
    }
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.24, 20), S.mat.ceramic("#c9a24a"));
    mug.position.set(1.9, paneY - H / 2 - 0.05, 0.32);
    mug.castShadow = true;
    S.scene.add(mug);

    // 霜の粒子: on は結晶の位置、off は散らばった位置
    const crystal = growCrystal();
    const scatterRand = rng(555);
    const frost = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.037, 8, 6),
      new THREE.MeshStandardMaterial({ color: "#eaf4fc", roughness: 0.35, emissive: "#9fc4e4", emissiveIntensity: 0.35 }),
      crystal.length,
    );
    S.track(frost); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    frost.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    S.scene.add(frost);
    const cell = Math.min(W / GW, H / GH);
    const onPos = crystal.map((p) => new THREE.Vector3(
      (p.x - GW / 2) * cell * 1.28,
      paneY + (p.y - GH / 2) * cell * 1.28,
      0.035,
    ));
    const offPos = crystal.map(() => new THREE.Vector3(
      (scatterRand() - 0.5) * (W - 0.3),
      paneY + (scatterRand() - 0.5) * (H - 0.3),
      0.035,
    ));
    // 漂う水蒸気の粒(off でも見える浮遊感)
    const dummy = new THREE.Object3D();
    S.camera.fov = 38;
    S.camera.position.set(0.35, 2.15, 5.6);
    S.target.set(0, 1.85, 0);
    let attached = 0;
    return {
      update(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        // 育つ(0–0.58)→保つ(0.58–0.8)→溶けて消える(0.8–1)
        const grow = smoothstep(0, 0.58, ph);
        const melt = smoothstep(0.8, 1, ph);
        attached = on ? Math.floor(grow * crystal.length) : 0;
        for (let i = 0; i < crystal.length; i++) {
          if (on) {
            const born = i < attached;
            const age = born ? clamp((grow * crystal.length - i) / 26) : 0;
            dummy.position.copy(onPos[i]!);
            dummy.scale.set(1, 1, 0.45).multiplyScalar(Math.max(0.0001, age * (1 - melt)));
          } else {
            // 散らばったまま小さく漂う
            const base = offPos[i]!;
            dummy.position.set(
              base.x + Math.sin(t * 0.7 + i * 1.7) * 0.05,
              base.y + Math.cos(t * 0.55 + i * 2.3) * 0.05,
              base.z,
            );
            dummy.scale.set(0.8, 0.8, 0.4);
          }
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          frost.setMatrixAt(i, dummy.matrix);
        }
        frost.instanceMatrix.needsUpdate = true;
      },
      hud(t, on) {
        return {
          tag: on ? "枝先に付いて育つ霜の結晶" : "粒子が散らばったまま",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `付着した粒子 ${attached} / ${crystal.length}` : `付着した粒子 0 / ${crystal.length}`,
          ],
        };
      },
      select: [glass],
    };
  },
};
export default demo;
