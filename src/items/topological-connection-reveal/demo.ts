/* つながる順に組み上がる橋。橋脚→主塔→ケーブル→橋桁→照明と、
   支える部品から順に現れるので組み立ての理屈が読める。
   off は全部品が同時に現れて、支えのない橋桁が浮いて見える。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, ease, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 5;

type Part = { mesh: THREE.Object3D; rank: number; baseScale: THREE.Vector3; baseY: number };

const demo: Demo = {
  id: "topological-connection-reveal",
  still: 2.2,
  setup(S) {
    S.studio({
      floor: "none", keyAzimuth: -45, keyElevation: 40, keyIntensity: 2.3,
      rim: 0.8, env: 0.22, fogNear: 16, fogFar: 42,
      focus: new THREE.Vector3(0, 1.8, 0),
    });
    // 谷と川、両岸の岩
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 13),
      new THREE.MeshStandardMaterial({ color: "#2e6e8e", roughness: 0.25, metalness: 0.08 }),
    );
    river.rotation.x = -Math.PI / 2;
    river.position.y = -0.85;
    river.receiveShadow = true;
    S.scene.add(river);
    const bankMat = S.mat.matte("#4e6e42");
    for (const s of [-1, 1]) {
      const bank = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 20), bankMat);
      bank.scale.set(3.6, 1.5, 4.6);
      bank.position.set(s * 4.55, -0.85, 0);
      bank.receiveShadow = true;
      bank.castShadow = true;
      S.scene.add(bank);
      for (let i = 0; i < 6; i++) {
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 8), S.mat.matte("#4a3626"));
        trunk.position.y = 0.25;
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.0, 12), S.mat.ceramic("#2e5e3a"));
        crown.position.y = 0.95;
        crown.castShadow = true;
        tree.add(trunk, crown);
        tree.position.set(s * (3.6 + (i % 3) * 0.95), 0.32 + (i % 2) * 0.24, -2.6 + Math.floor(i / 3) * 4.6 + (i % 2) * 0.7);
        S.scene.add(tree);
      }
    }
    // 空のグラデーション
    const skyC = document.createElement("canvas");
    skyC.width = 16;
    skyC.height = 256;
    const sg = skyC.getContext("2d")!;
    const grad = sg.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#6f9fd0");
    grad.addColorStop(0.7, "#cfe0ea");
    grad.addColorStop(1, "#f2e4c4");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 16, 256);
    const skyTex = S.track(new THREE.CanvasTexture(skyC));
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 15),
      new THREE.MeshBasicMaterial({ map: skyTex, fog: false }),
    );
    sky.position.set(0, 5, -11);
    S.scene.add(sky);

    const parts: Part[] = [];
    const addPart = (mesh: THREE.Object3D, rank: number) => {
      mesh.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      parts.push({ mesh, rank, baseScale: mesh.scale.clone(), baseY: mesh.position.y });
      S.scene.add(mesh);
      return mesh;
    };
    const steel = S.mat.metal("#8d939b");
    const steelRed = S.mat.ceramic("#b84a3c");
    const concrete = S.mat.ceramic("#b8b2a4");

    // 1: 橋脚(両岸)
    for (const s of [-1, 1]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.5, 1.7), concrete);
      pier.position.set(s * 2.85, -0.1, 0);
      addPart(pier, 0);
    }
    // 2: 主塔(2 本ずつ)
    for (const s of [-1, 1]) {
      for (const z of [-0.62, 0.62]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.3, 0.24), steelRed);
        tower.position.set(s * 2.55, 2.15, z);
        addPart(tower, 1);
      }
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 1.45), steelRed);
      cross.position.set(s * 2.55, 3.35, 0);
      addPart(cross, 1.4);
    }
    // 3: 主ケーブル(塔の頂上を結ぶ弧)とハンガー
    const cablePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = -2.55 + u * 5.1;
      const y = 3.78 - Math.sin(u * Math.PI) * 1.55;
      cablePoints.push(new THREE.Vector3(x, y, 0));
    }
    for (const z of [-0.62, 0.62]) {
      const curve = new THREE.CatmullRomCurve3(cablePoints.map((p) => new THREE.Vector3(p.x, p.y, z)));
      const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.035, 8), steel);
      addPart(cable, 2);
      // 岸へ伸びる側ケーブル
      for (const s of [-1, 1]) {
        const sideCurve = new THREE.LineCurve3(
          new THREE.Vector3(s * 2.55, 3.78, z),
          new THREE.Vector3(s * 4.35, 0.75, z),
        );
        const side = new THREE.Mesh(new THREE.TubeGeometry(sideCurve, 8, 0.03, 8), steel);
        addPart(side, 2.2);
      }
    }
    // 4: 橋桁(両端から中央へ順に)
    const DECK_SEG = 9;
    for (let i = 0; i < DECK_SEG; i++) {
      const x = -2.72 + (i + 0.5) * (5.44 / DECK_SEG);
      const seg = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(5.44 / DECK_SEG - 0.03, 0.16, 1.55), steel);
      seg.add(slab);
      const road = new THREE.Mesh(new THREE.BoxGeometry(5.44 / DECK_SEG - 0.03, 0.04, 1.15), S.mat.matte("#33383f"));
      road.position.y = 0.1;
      seg.add(road);
      for (const z of [-0.72, 0.72]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(5.44 / DECK_SEG - 0.03, 0.07, 0.05), steelRed);
        rail.position.set(0, 0.34, z);
        seg.add(rail);
      }
      seg.position.set(x, 0.98, 0);
      const fromEdge = Math.min(i, DECK_SEG - 1 - i);
      addPart(seg, 3 + fromEdge * 0.45);
      // ハンガー(ケーブルから橋桁を吊る)
      const u = (x + 2.55) / 5.1;
      const cableY = 3.78 - Math.sin(clamp(u) * Math.PI) * 1.55;
      if (cableY > 1.35) {
        for (const z of [-0.62, 0.62]) {
          const hanger = new THREE.Mesh(
            new THREE.CylinderGeometry(0.018, 0.018, cableY - 1.06, 6),
            steel,
          );
          hanger.position.set(x, (cableY + 1.06) / 2, z);
          addPart(hanger, 3.2 + fromEdge * 0.45);
        }
      }
    }
    // 5: 照明と車
    const lampMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const x = -2.3 + i * 0.92;
      const lampGroup = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.85, 8), steel);
      post.position.y = 0.42;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), S.mat.glow("#ffe9a8", 2.2));
      bulb.position.y = 0.9;
      lampGroup.add(post, bulb);
      lampGroup.position.set(x, 1.1, i % 2 === 0 ? -0.68 : 0.68);
      lampMeshes.push(bulb);
      addPart(lampGroup, 5.2 + i * 0.12);
    }
    const car = new THREE.Group();
    const carBody = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 0.44), S.mat.ceramic("#2e6fd8"));
    carBody.position.y = 0.24;
    carBody.castShadow = true;
    const carCabin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.26, 0.4), S.mat.ceramic("#b9d2e4"));
    carCabin.position.set(-0.04, 0.5, 0);
    car.add(carBody, carCabin);
    for (const [x, z] of [[-0.28, -0.22], [0.28, -0.22], [-0.28, 0.22], [0.28, 0.22]] as const) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16), S.mat.rubber());
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.11, z);
      car.add(wheel);
    }
    car.position.set(-2.2, 1.12, 0.28);
    S.scene.add(car);

    S.camera.fov = 38;
    S.camera.position.set(1.0, 2.75, 7.1);
    S.target.set(0, 1.9, 0);
    const baseCam = S.camera.position.clone();
    const MAX_RANK = 6;
    let assembled = 0;
    return {
      update(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        // 組み上がる→保つ→逆順に解ける
        const build = smoothstep(0.04, 0.68, ph) * (1 - smoothstep(0.88, 1, ph));
        assembled = 0;
        for (const part of parts) {
          let amt: number;
          if (on) {
            amt = clamp(build * (MAX_RANK + 1) - part.rank);
          } else {
            amt = clamp(build * 1.6);
          }
          const e = ease.outBack(clamp(amt));
          part.mesh.visible = amt > 0.02;
          if (amt > 0.98) assembled++;
          const s = Math.max(0.001, e);
          part.mesh.scale.set(part.baseScale.x * s, part.baseScale.y * s, part.baseScale.z * s);
          part.mesh.position.y = part.baseY - (1 - clamp(amt)) * 0.35;
        }
        // 車は橋が完成してから渡る
        const carU = smoothstep(0.7, 0.88, ph);
        car.visible = build > 0.92;
        car.position.x = -2.4 + carU * 4.9;
        car.position.y = 1.12 + Math.sin(t * 14) * 0.008;
        const a = (t / LOOP) * TAU;
        S.camera.position.set(baseCam.x + Math.sin(a) * 0.6, baseCam.y + Math.sin(a * 2) * 0.12, baseCam.z);
      },
      hud(t, on) {
        return {
          tag: on ? "支える順に組み上がる橋" : "全部品が同時に現れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `組み上がった部品 ${assembled} / ${parts.length}`,
          ],
        };
      },
      select: parts.slice(2, 3).map((p) => p.mesh),
    };
  },
};
export default demo;
