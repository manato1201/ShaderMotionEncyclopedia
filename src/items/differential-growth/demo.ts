/* 珊瑚・脳皺のような成長模様。輪が伸びては折れ畳まれ、密集した珊瑚の
   塊になる(on)。off は単純な輪のまま。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const COUNT = 260;

const demo: Demo = {
  id: "differential-growth",
  still: 3.4,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -30,
      keyElevation: 50,
      env: 0.45,
      focus: new THREE.Vector3(0, 1.2, 0),
    });
    S.scene.background = new THREE.Color("#0d2b33");

    // 海底の砂と岩
    const sand = new THREE.Mesh(
      new THREE.CircleGeometry(8, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#8a7f63", roughness: 1 })),
    );
    sand.position.y = 0.01;
    sand.receiveShadow = true;
    S.scene.add(sand);
    const rockMat = S.track(new THREE.MeshStandardMaterial({ color: "#4d565e", roughness: 1 }));
    for (const [x, z, s] of [[-2.3, -0.8, 1.1], [2.4, -1.1, 1.4], [0.2, -2.2, 1.8]] as const) {
      const rock = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 18), rockMat);
      rock.scale.set(s, s * 0.55, s * 0.8);
      rock.position.set(x, 0.1, z);
      rock.castShadow = true;
      rock.receiveShadow = true;
      S.scene.add(rock);
    }
    // 土台の岩(珊瑚が育つ場所)
    const base = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 20), rockMat);
    base.scale.set(1.55, 0.55, 1.2);
    base.position.y = 0.18;
    base.castShadow = true;
    base.receiveShadow = true;
    S.scene.add(base);

    // 珊瑚のポリプ群。輪の上の点が、成長とともに折れ畳まれた形へ移る
    const polypGeo = new THREE.SphereGeometry(0.085, 14, 10);
    const polypMat = S.track(new THREE.MeshStandardMaterial({ roughness: 0.55 }));
    const coral = new THREE.InstancedMesh(polypGeo, polypMat, COUNT);
    S.track(coral); // InstancedMesh の行列・色バッファはビューアが拾わないので登録する
    coral.castShadow = true;
    S.scene.add(coral);
    const cA = new THREE.Color("#ff7e67");
    const cB = new THREE.Color("#ffb056");
    const cC = new THREE.Color("#e84a7f");
    const tmpColor = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      const k = i / COUNT;
      tmpColor.copy(k < 0.5 ? cA.clone().lerp(cB, k * 2) : cB.clone().lerp(cC, k * 2 - 1));
      coral.setColorAt(i, tmpColor);
    }
    if (coral.instanceColor) coral.instanceColor.needsUpdate = true;

    // 泡
    const bubbles: THREE.Mesh[] = [];
    const bubbleMat = S.track(new THREE.MeshStandardMaterial({
      color: "#cfeef5", transparent: true, opacity: 0.45, roughness: 0.1,
    }));
    for (let i = 0; i < 18; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (i % 4) * 0.012, 12, 8), bubbleMat);
      bubbles.push(b);
      S.scene.add(b);
    }

    S.camera.fov = 38;
    S.camera.position.set(0.8, 3.4, 6.0);
    S.target.set(0, 1.15, 0);

    // 折れ畳まれた最終形: 高周波のうねりを重ねた閉曲線(脳皺・珊瑚の輪郭)
    const folded = (a: number) =>
      1.25 + 0.34 * Math.sin(a * 7 + 1.3) + 0.22 * Math.sin(a * 13 + 4.0) + 0.12 * Math.sin(a * 23 + 0.7);
    const dummy = new THREE.Object3D();
    const state = (t: number, on: boolean) => {
      const u = ((t / LOOP) % 1 + 1) % 1;
      // 成長: 前半で育ち、後半で戻る(ループ一致)
      const grow = on ? 0.5 - 0.5 * Math.cos(u * TAU) : 0;
      return { u, grow };
    };
    let ringLength = 0;

    return {
      update(t, on) {
        const { grow } = state(t, on);
        let length = 0;
        let prev: THREE.Vector3 | null = null;
        for (let i = 0; i < COUNT; i++) {
          const a = (i / COUNT) * TAU;
          const r = lerp(1.05, folded(a), grow);
          const y = 0.62 + grow * 0.38 * Math.sin(a * 9 + 2.0) + grow * 0.25;
          const p = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r * 0.78);
          if (prev) length += p.distanceTo(prev);
          prev = p;
          dummy.position.copy(p);
          dummy.scale.setScalar(lerp(0.8, 1.25, grow) * (1 + 0.18 * Math.sin(a * 17)));
          dummy.updateMatrix();
          coral.setMatrixAt(i, dummy.matrix);
        }
        coral.instanceMatrix.needsUpdate = true;
        ringLength = length;
        bubbles.forEach((b, i) => {
          const rise = ((t * 0.14 + i * 0.173) % 1 + 1) % 1;
          b.position.set(
            Math.sin(i * 7.3) * 2.6 + Math.sin(t * 1.4 + i) * 0.08,
            0.3 + rise * 3.2,
            Math.cos(i * 5.1) * 1.6 - 0.6,
          );
        });
      },
      hud(t, on) {
        const { grow } = state(t, on);
        return {
          tag: on ? "折れ畳まれて密集する珊瑚" : "単純な輪のまま",
          lines: [
            `成長 ${fmt.pct(grow)} · ポリプ ${COUNT} 個`,
            `輪の長さ ${fmt.num(ringLength, 1)} m · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [coral],
    };
  },
};
export default demo;
