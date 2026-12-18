/* 速度を保つマッチ遷移。左の昼の公園と右の夜の屋上を並べ、ボールが
   場面の境界を越えても同じ速度・同じ軌道のまま飛び続ける。
   off は境界で位置が跳んで、動きが切れて見える。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const RANGE = 2.7; // ボールの水平の往復範囲(±)

/** ボールの軌道(左右への往復とバウンド)。off は右の場面で位置が跳ぶ */
function ballAt(t: number, on: boolean): { pos: THREE.Vector2; vel: THREE.Vector2 } {
  const local = ((t % LOOP) + LOOP) % LOOP;
  const u = local / LOOP;
  // 0〜2秒で左→右、2〜4秒で右→左。水平速度は ±2.7/s で一定
  const x = u < 0.5 ? -RANGE + u * 2 * RANGE * 2 : RANGE - (u - 0.5) * 2 * RANGE * 2;
  const vx = u < 0.5 ? RANGE : -RANGE;
  const bouncePhase = (x + RANGE) / (2 * RANGE) * 2;
  const y = 0.55 + Math.abs(Math.sin(bouncePhase * Math.PI)) * 1.55;
  const vy = Math.cos(bouncePhase * Math.PI) * Math.PI * 1.55
    * (2 / (2 * RANGE)) * vx * Math.sign(Math.sin(bouncePhase * Math.PI) || 1);
  // off: 境界(x=0)を越えた右の場面では位置が進行方向へ跳び、軌道が切れる
  const jump = !on && x > 0 ? Math.sign(vx) * 0.7 : 0;
  return { pos: new THREE.Vector2(x + jump, y + (jump !== 0 ? 0.35 : 0)), vel: new THREE.Vector2(vx, vy) };
}

const demo: Demo = {
  id: "velocity-continuity-transition",
  still: 1.18,
  setup(S) {
    const studio = S.studio({
      floor: "none", keyAzimuth: -42, keyElevation: 44, keyIntensity: 2.5,
      rim: 0.7, env: 0.22, fogNear: 16, fogFar: 42,
      focus: new THREE.Vector3(0, 1.6, 0),
    });
    // 場面 A: 昼の公園
    const park = new THREE.Group();
    const parkSky = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 11),
      new THREE.MeshBasicMaterial({ color: "#a8cfe8", fog: false }),
    );
    parkSky.position.set(0, 4.2, -7);
    park.add(parkSky);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.62, 36), new THREE.MeshBasicMaterial({ color: "#fff0c8", fog: false }));
    sun.position.set(-3.6, 4.9, -6.8);
    park.add(sun);
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(16, 0.1, 7), S.mat.matte("#5d8a4a"));
    lawn.position.set(0, -0.05, -1.5);
    lawn.receiveShadow = true;
    park.add(lawn);
    const pathMesh = new THREE.Mesh(new THREE.BoxGeometry(16, 0.04, 1.5), S.mat.matte("#d8cbb0"));
    pathMesh.position.set(0, 0.02, 0.4);
    park.add(pathMesh);
    const treeRand = rng(19);
    for (let i = 0; i < 7; i++) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.5, 10), S.mat.matte("#5d4630"));
      trunk.position.y = 0.75;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.85, 22, 16), S.mat.ceramic("#3d6e4a"));
      crown.position.y = 2.05;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(-6.3 + i * 2.1 + treeRand() * 0.5, 0, -3.4 - treeRand() * 1.2);
      tree.scale.setScalar(0.85 + treeRand() * 0.5);
      tree.visible = tree.position.x < 4.4; // 境界より右の木は出さない
      park.add(tree);
    }
    const bench = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 0.16), S.mat.matte("#7a5636"));
      slat.position.set(0, 0.52, -0.2 + i * 0.2);
      bench.add(slat);
      const backSlat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.05), S.mat.matte("#7a5636"));
      backSlat.position.set(0, 0.82 + i * 0.2, -0.32);
      bench.add(backSlat);
    }
    for (const x of [-0.82, 0.82]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.5), S.mat.metal("#3a3f47"));
      leg.position.set(x, 0.26, 0);
      bench.add(leg);
    }
    bench.position.set(2.6, 0, -1.7);
    park.add(bench);
    // 昼の公園は左半分、夜の屋上は右半分に並べる(場面転換の境界を実景の中に置く)
    parkSky.scale.x = 0.34;
    lawn.scale.x = 0.55;
    pathMesh.scale.x = 0.55;
    park.scale.set(0.6, 0.8, 0.6);
    park.position.set(-2.65, 0, -0.2);
    S.scene.add(park);

    // 場面 B: 夜の屋上
    const rooftop = new THREE.Group();
    const nightSky = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 11),
      new THREE.MeshBasicMaterial({ color: "#141e33", fog: false }),
    );
    nightSky.position.set(0, 4.2, -7);
    rooftop.add(nightSky);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.5, 36), new THREE.MeshBasicMaterial({ color: "#f2ead2", fog: false }));
    moon.position.set(3.8, 5.0, -6.8);
    rooftop.add(moon);
    const starRand = rng(31);
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(160 * 3);
    for (let i = 0; i < 160; i++) {
      starPos[i * 3] = -4 + starRand() * 10; // 星は夜の側だけ
      starPos[i * 3 + 1] = 2.6 + starRand() * 4.6;
      starPos[i * 3 + 2] = -6.7;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    rooftop.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#dfe9f7", size: 0.045 })));
    const roofFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 7), S.mat.matte("#3a3f47"));
    roofFloor.position.set(0, -0.06, -1.5);
    roofFloor.receiveShadow = true;
    rooftop.add(roofFloor);
    // 遠くのビル群と窓明かり
    const winRand = rng(43);
    for (let i = 0; i < 9; i++) {
      const h = 1.6 + winRand() * 2.6;
      const building = new THREE.Mesh(
        new THREE.BoxGeometry(1.5 + winRand(), h, 0.8),
        S.mat.matte("#232b3a"),
      );
      building.position.set(-7.6 + i * 1.95, h / 2, -5.4 - winRand());
      building.visible = building.position.x > -4.4; // 境界より左のビルは出さない
      rooftop.add(building);
      for (let wnd = 0; wnd < 7; wnd++) {
        if (winRand() < 0.4) continue;
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(0.17, 0.23),
          new THREE.MeshBasicMaterial({ color: "#ffd98a", fog: false }),
        );
        win.position.set(
          building.position.x + (winRand() - 0.5) * 1.1,
          0.45 + winRand() * (h - 0.7),
          building.position.z + 0.42,
        );
        win.visible = building.visible;
        rooftop.add(win);
      }
    }
    // 屋上の柵と給水塔、室外機
    for (let i = 0; i < 17; i++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), S.mat.metal("#5a616b"));
      post.position.set(-6.4 + i * 0.8, 0.5, -2.5);
      post.visible = post.position.x > -4.4;
      rooftop.add(post);
    }
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 13.2, 8), S.mat.metal("#5a616b"));
    rail.rotation.z = Math.PI / 2;
    rail.scale.y = 0.55;
    rail.position.set(-0.8, 1.0, -2.5);
    rooftop.add(rail);
    const tank = new THREE.Group();
    const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.25, 22), S.mat.metal("#6e5136"));
    tankBody.position.y = 1.55;
    tankBody.castShadow = true;
    const tankRoof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.55, 22), S.mat.matte("#4a3626"));
    tankRoof.position.y = 2.45;
    tank.add(tankBody, tankRoof);
    for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.95, 0.09), S.mat.matte("#4a3626"));
      leg.position.set(x, 0.47, z);
      tank.add(leg);
    }
    tank.position.set(-2.8, 0, -1.6);
    rooftop.add(tank);
    const acUnit = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.95, 0.75), S.mat.metal("#8d939b"));
    acUnit.position.set(2.8, 0.48, -1.5);
    acUnit.castShadow = true;
    rooftop.add(acUnit);
    const acFan = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 24), S.mat.matte("#2c3138"));
    acFan.rotation.x = Math.PI / 2;
    acFan.position.set(2.8, 0.52, -1.1);
    rooftop.add(acFan);
    nightSky.scale.x = 0.34;
    roofFloor.scale.x = 0.55;
    rooftop.scale.set(0.6, 0.8, 0.6);
    rooftop.position.set(2.65, 0.02, -0.38);
    S.scene.add(rooftop);

    // 主役のボールと残像
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.37, 36, 24), S.mat.ceramic("#e07b39"));
    ball.castShadow = true;
    S.scene.add(ball);
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 10, 40), S.mat.ceramic("#f2ede2"));
    ball.add(stripe);
    const ghosts: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const ghost = new THREE.Mesh(
        new THREE.SphereGeometry(0.32 - i * 0.025, 20, 14),
        new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.34 - i * 0.04, fog: false }),
      );
      ghosts.push(ghost);
      S.scene.add(ghost);
    }
    const shadowBlob = studio.contactShadow(0.42, 0.5);

    S.camera.fov = 38;
    S.camera.position.set(0, 2.05, 6.6);
    S.target.set(0, 1.55, -0.5);

    void studio;
    let velNow = new THREE.Vector2();
    let sceneLabel = "昼の公園";
    return {
      update(t, on) {
        // on は場面の境界を越えても軌道と残像が続く。off は境界で位置が跳ぶ
        const { pos, vel } = ballAt(t, on);
        velNow = vel;
        sceneLabel = pos.x > 0 ? "夜の屋上" : "昼の公園";
        ball.position.set(pos.x, pos.y, 0.35);
        ball.rotation.z = -pos.x / 0.37;
        ball.rotation.x = t * 1.3;
        shadowBlob.position.set(pos.x, 0.03, 0.35);
        const shadowScale = 1.25 - (pos.y - 0.55) * 0.22;
        shadowBlob.scale.setScalar(Math.max(0.45, shadowScale));
        for (let i = 0; i < ghosts.length; i++) {
          const g = ballAt(t - (i + 1) * 0.075, on);
          ghosts[i]!.position.set(g.pos.x, g.pos.y, 0.35);
          ghosts[i]!.visible = true;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "境界でも速度と軌道が続く" : "境界で位置が跳んで切れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `${sceneLabel} · 速度 (${fmt.num(velNow.x)}, ${fmt.num(velNow.y)})`,
          ],
        };
      },
      select: [ball],
    };
  },
};
export default demo;
