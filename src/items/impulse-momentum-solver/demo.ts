/* 衝突の跳ね返り。ビリヤードの球同士が当たった瞬間に速度が入れ替わる(on)。
   off は力で押し合う解き方で、めり込みながらゆっくり速度が移る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const R = 0.34; // 球の半径
const END = 2.35; // クッション位置(球中心の到達点)

const demo: Demo = {
  id: "impulse-momentum-solver",
  still: 1.12,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 55,
      shadowExtent: 7,
      focus: new THREE.Vector3(0, 0.8, 0),
    });

    // ビリヤード台
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.18, 3.2),
      S.track(new THREE.MeshStandardMaterial({ color: "#2e6b4f", roughness: 0.95 })),
    );
    cloth.position.y = 0.72;
    cloth.receiveShadow = true;
    S.scene.add(cloth);
    const railMat = S.track(new THREE.MeshStandardMaterial({ color: "#5a3d28", roughness: 0.8 }));
    for (const [w, d, x, z] of [
      [6.7, 0.3, 0, -1.72], [6.7, 0.3, 0, 1.72], [0.3, 3.7, -3.32, 0], [0.3, 3.7, 3.32, 0],
    ] as const) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, d), railMat);
      rail.position.set(x, 0.88, z);
      rail.castShadow = true;
      rail.receiveShadow = true;
      S.scene.add(rail);
    }
    for (const [x, z] of [[-3.0, -1.35], [3.0, -1.35], [-3.0, 1.35], [3.0, 1.35]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.28), railMat);
      leg.position.set(x, 0.36, z);
      S.scene.add(leg);
      const pocket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.1, 20),
        S.track(new THREE.MeshStandardMaterial({ color: "#14161a", roughness: 1 })),
      );
      pocket.position.set(x * 1.06, 0.84, z * 1.16);
      S.scene.add(pocket);
    }

    const ballA = new THREE.Mesh(
      new THREE.SphereGeometry(R, 40, 28),
      S.track(new THREE.MeshPhysicalMaterial({ color: "#f2ead8", roughness: 0.18, clearcoat: 0.7 })),
    );
    const ballB = new THREE.Mesh(
      new THREE.SphereGeometry(R, 40, 28),
      S.track(new THREE.MeshPhysicalMaterial({ color: "#c0392b", roughness: 0.18, clearcoat: 0.7 })),
    );
    // 球の模様(転がりが見える帯)
    for (const ball of [ballA, ballB]) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(R * 0.99, 0.045, 10, 48),
        S.track(new THREE.MeshStandardMaterial({
          color: ball === ballA ? "#c0392b" : "#f2ead8", roughness: 0.3,
        })),
      );
      band.rotation.y = Math.PI / 2;
      ball.add(band);
      ball.castShadow = true;
      ball.position.y = 0.81 + R;
      S.scene.add(ball);
    }
    // 衝突の閃光リング
    const flash = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.03, 10, 48),
      S.mat.glow("amber", 3),
    );
    flash.rotation.x = Math.PI / 2;
    flash.position.y = 0.83;
    S.scene.add(flash);
    // 接近と反発の軌跡を示す残像(両球とも過去の位置を薄く置く)
    const ghostBalls: { mesh: THREE.Mesh; ball: 0 | 1; dt: number }[] = [];
    for (const ball of [0, 1] as const) {
      for (let i = 0; i < 5; i++) {
        const ghost = new THREE.Mesh(
          new THREE.SphereGeometry(R * 0.94, 24, 18),
          new THREE.MeshBasicMaterial({
            color: ball === 0 ? "#f2ead8" : "#e06a5a",
            transparent: true, opacity: 0.30 - i * 0.05, depthWrite: false,
          }),
        );
        ghost.position.y = 0.81 + R;
        ghostBalls.push({ mesh: ghost, ball, dt: (i + 1) * 0.09 });
        S.scene.add(ghost);
      }
    }

    S.camera.fov = 38;
    S.camera.position.set(0.45, 3.7, 5.5);
    S.target.set(0, 0.8, 0);

    // 軌道: 1 秒ごとに「A→中央で衝突→B→クッション→B→衝突→A→クッション」
    // on は等速+瞬間の速度交換、off は衝突前後 0.35 秒かけて速度が移り、めり込む
    const positions = (t: number, on: boolean): [number, number] => {
      const tt = ((t % LOOP) + LOOP) % LOOP;
      const seg = Math.floor(tt);
      const f = tt - seg;
      // 移動量の進み方: on は直線、off は両端で鈍る
      const travel = on ? f : smoothstep(0, 1, f);
      const center = R; // 衝突時の球中心(相手と接する位置)
      const [ax, bx] = ((): [number, number] => { switch (seg) {
        case 0: // A: 左クッション→B に衝突
          return [-END + (END - center) * travel, center];
        case 1: // B: 中央→右クッション
          return [-center, center + (END - center) * travel];
        case 2: // B: 右クッション→A に衝突
          return [-center, END - (END - center) * travel];
        default: // A: 中央→左クッション
          return [-center - (END - center) * travel, center];
      } })();
      if (on) return [ax, bx];
      // 力で押し合う解き方では衝突時刻の前後でめり込む
      const squeeze = 0.09 * (Math.exp(-Math.pow((tt - 1) / 0.18, 2))
        + Math.exp(-Math.pow((tt - 3) / 0.18, 2)));
      return [ax + squeeze, bx - squeeze];
    };
    const velocity = (t: number, on: boolean): [number, number] => {
      const e = 0.004;
      const [ax0, bx0] = positions(t - e, on);
      const [ax1, bx1] = positions(t + e, on);
      return [(ax1 - ax0) / (2 * e), (bx1 - bx0) / (2 * e)];
    };

    return {
      update(t, on) {
        const [ax, bx] = positions(t, on);
        ballA.position.x = ax;
        ballB.position.x = bx;
        // 転がり(移動量に比例)
        ballA.rotation.z = -ax / R;
        ballB.rotation.z = -bx / R;
        // 衝突の瞬間(t=1,3)だけ閃光
        const tt = ((t % LOOP) + LOOP) % LOOP;
        const nearHit = Math.min(Math.abs(tt - 1), Math.abs(tt - 3));
        const flashK = on ? clamp(1 - nearHit / 0.24, 0, 1) : 0;
        for (const g of ghostBalls) {
          const [gx0, gx1] = positions(t - g.dt, on);
          g.mesh.position.x = g.ball === 0 ? gx0 : gx1;
        }
        flash.visible = flashK > 0;
        flash.position.x = 0;
        flash.scale.setScalar(0.6 + (1 - flashK) * 1.6);
        (flash.material as THREE.MeshStandardMaterial).emissiveIntensity = flashK * 3;
        // off はめり込みで少し潰れる
        const squash = !on && Math.abs(bx - ax) < 2 * R ? 0.88 : 1;
        ballA.scale.set(squash, Math.min(2 - squash, 1.12), 1);
        ballB.scale.copy(ballA.scale);
      },
      hud(t, on) {
        const [va, vb] = velocity(t, on);
        const [ax, bx] = positions(t, on);
        const overlap = Math.max(0, 2 * R - Math.abs(bx - ax));
        return {
          tag: on ? "当たった瞬間に速度が入れ替わる" : "めり込みながらゆっくり押し合う",
          lines: [
            `白球 ${fmt.num(va, 1)} m/s · 赤球 ${fmt.num(vb, 1)} m/s`,
            `めり込み ${fmt.num(overlap * 100, 0)} cm · 反発係数 ${on ? "1.00" : "—"}`,
          ],
        };
      },
      select: [ballA, ballB],
    };
  },
};
export default demo;
