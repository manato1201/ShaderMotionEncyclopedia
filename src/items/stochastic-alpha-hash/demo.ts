/* 葉むらの透け感。葉のカードを確率で間引くと、半透明を使わなくても
   木漏れ日のように向こうが透けて見える。off は全ての葉が不透明で壁になる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, hash1, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const COVERAGE = 0.58; // on で残す葉の割合

function leafTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 128, 128);
  const rand = rng(7);
  for (let i = 0; i < 26; i++) {
    const x = 14 + rand() * 100;
    const y = 14 + rand() * 100;
    const a = rand() * TAU;
    const len = 20 + rand() * 22;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = `hsl(${105 + rand() * 35}, 48%, ${30 + rand() * 22}%)`;
    g.beginPath();
    g.ellipse(0, 0, len / 2, len / 5, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const demo: Demo = {
  id: "stochastic-alpha-hash",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -50, keyElevation: 48, keyIntensity: 2.7,
      rim: 0.8, env: 0.2, fogNear: 15, fogFar: 38,
      focus: new THREE.Vector3(0, 1.9, -0.5),
    });
    // 向こう側の家(透けて見えるかどうかが分かる)
    const house = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.9, 0.5), S.mat.ceramic("#e8dcc4"));
    walls.position.y = 1.45;
    walls.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.5, 4), S.mat.ceramic("#a34a3c"));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 0.42);
    roof.position.y = 3.6;
    roof.castShadow = true;
    house.add(walls, roof);
    for (const x of [-1.45, 0, 1.45]) {
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 1.25),
        new THREE.MeshBasicMaterial({ color: "#ffe9a8", fog: false }),
      );
      win.position.set(x, 1.75, 0.26);
      house.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.04), S.mat.matte("#5d4630"));
      frame.position.set(x, 1.75, 0.24);
      house.add(frame);
    }
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.9, 0.06), S.mat.matte("#5d4630"));
    doorMesh.position.set(0, 0.95, 0.27);
    house.add(doorMesh);
    house.position.set(0.4, 0, -3.1);
    S.scene.add(house);
    // 庭の芝と小道、花
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(11, 0.08, 6), S.mat.matte("#4e7a3d"));
    lawn.position.set(0, -0.04, -0.6);
    lawn.receiveShadow = true;
    S.scene.add(lawn);
    const pathMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 4.6), S.mat.matte("#c9bfa8"));
    pathMesh.position.set(0.4, 0.015, -0.7);
    S.scene.add(pathMesh);
    const flowerRand = rng(83);
    const flowerCols = ["#e88bb0", "#e8c15a", "#f2ede2", "#c9553e"];
    for (let i = 0; i < 42; i++) {
      const x = (flowerRand() - 0.5) * 8.5;
      if (Math.abs(x - 0.4) < 0.85) continue;
      const z = -2.4 + flowerRand() * 3.6;
      const headMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 12, 9),
        S.mat.ceramic(flowerCols[i % flowerCols.length]!),
      );
      headMesh.position.set(x, 0.22, z);
      headMesh.castShadow = true;
      S.scene.add(headMesh);
    }

    // 主役の木: 幹と枝
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 2.3, 14), S.mat.matte("#5d4630"));
    trunk.position.set(-0.9, 1.15, -0.9);
    trunk.castShadow = true;
    S.scene.add(trunk);
    for (const [rz, len] of [[-0.7, 1.5], [0.65, 1.35], [0.15, 1.6]] as const) {
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, len, 10), S.mat.matte("#5d4630"));
      branch.position.set(-0.9 + Math.sin(rz) * len * 0.42, 2.25 + Math.cos(rz) * len * 0.42, -0.9);
      branch.rotation.z = -rz;
      branch.castShadow = true;
      S.scene.add(branch);
    }
    // 葉カードの群れ(樹冠の楕円体に散らす)
    const COUNT = 620;
    const leafMat = S.track(new THREE.MeshStandardMaterial({
      map: S.track(leafTexture()),
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.9,
    }));
    const leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.62), leafMat, COUNT);
    S.track(leaves); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    leaves.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    leaves.castShadow = true;
    S.scene.add(leaves);
    const leafRand = rng(97);
    const leafData = Array.from({ length: COUNT }, (_, i) => {
      const u = leafRand() * TAU;
      const v = Math.acos(2 * leafRand() - 1);
      const r = 0.45 + Math.cbrt(leafRand()) * 0.55;
      return {
        pos: new THREE.Vector3(
          -0.9 + Math.sin(v) * Math.cos(u) * r * 2.05,
          3.15 + Math.cos(v) * r * 1.35,
          -0.9 + Math.sin(v) * Math.sin(u) * r * 1.25,
        ),
        rot: new THREE.Euler(leafRand() * TAU, leafRand() * TAU, leafRand() * TAU),
        scale: 0.8 + leafRand() * 0.75,
        hash: hash1(i, 4242),
        swayPhase: leafRand() * TAU,
      };
    });
    // 木漏れ日の光の筋
    const rayMat = new THREE.MeshBasicMaterial({
      color: "#fff3c8", transparent: true, opacity: 0.14, depthWrite: false, fog: false,
      side: THREE.DoubleSide,
    });
    S.track(rayMat);
    const rays: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 4.4), rayMat);
      ray.position.set(-1.9 + i * 0.75, 1.9, -0.45);
      ray.rotation.z = 0.62;
      ray.renderOrder = 3;
      rays.push(ray);
      S.scene.add(ray);
    }

    S.camera.fov = 38;
    S.camera.position.set(0.85, 2.35, 5.9);
    S.target.set(-0.2, 2.15, -1.1);
    const dummy = new THREE.Object3D();
    let visibleCount = 0;
    return {
      update(t, on) {
        visibleCount = 0;
        for (let i = 0; i < COUNT; i++) {
          const leaf = leafData[i]!;
          // ハッシュがしきい値を下回る葉だけ残す(確率的な間引き)
          const keep = !on || leaf.hash < COVERAGE;
          if (keep) visibleCount++;
          const sway = Math.sin(t * (TAU / LOOP) * 2 + leaf.swayPhase) * 0.045;
          dummy.position.set(leaf.pos.x + sway, leaf.pos.y + Math.cos(t * (TAU / LOOP) * 2 + leaf.swayPhase) * 0.03, leaf.pos.z);
          dummy.rotation.copy(leaf.rot);
          dummy.rotation.z += sway * 1.6;
          dummy.scale.setScalar(keep ? leaf.scale : 0.0001);
          dummy.updateMatrix();
          leaves.setMatrixAt(i, dummy.matrix);
        }
        leaves.instanceMatrix.needsUpdate = true;
        rayMat.opacity = on ? 0.15 : 0.0;
        for (const ray of rays) ray.visible = on;
      },
      hud(t, on) {
        return {
          tag: on ? "確率で間引いて向こうが透ける" : "全ての葉が不透明で壁になる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `表示中の葉 ${visibleCount} / ${COUNT}(${fmt.pct(visibleCount / COUNT)})`,
          ],
        };
      },
      select: [leaves],
    };
  },
};
export default demo;
