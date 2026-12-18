/* 折り返す往復ループ=ピンポン(Three.js)
   坂道を転がる玉。on では坂の上まで行ってそのまま折り返して戻るので、
   継ぎ目で跳ばない。off では坂の上で瞬時に麓へ跳んで、また登り始める
   (頭と尾が合わない素材をそのままつないだループ)。玉の位置を実測表示。 */
import * as THREE from "three";

export const LOOP = 10;

export type PingPong = {
  group: THREE.Group;
  state: { height: number; direction: string };
  update(t: number, on: boolean): void;
};

export function createPingPong(): PingPong {
  const group = new THREE.Group();
  const state = { height: 0, direction: "登り" };

  // 坂道(レール付きのスロープ)と支柱
  const slopeMat = new THREE.MeshStandardMaterial({ color: "#7a5a3a", roughness: 0.85 });
  const slope = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.09, 0.85), slopeMat);
  const angle = Math.atan2(1.5, 4.2);
  slope.rotation.z = angle;
  slope.position.set(0, 0.95, 0);
  slope.castShadow = true;
  slope.receiveShadow = true;
  group.add(slope);
  const railMat = new THREE.MeshStandardMaterial({ color: "#3a3f47", roughness: 0.45, metalness: 0.7 });
  for (const dz of [-0.34, 0.34]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.6, 14), railMat);
    rail.rotation.z = Math.PI / 2 + angle;
    rail.position.set(0, 1.06, dz);
    rail.castShadow = true;
    group.add(rail);
  }
  for (const [x, h] of [[-1.95, 0.32], [0, 0.95], [1.95, 1.58]] as const) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.7), slopeMat);
    post.position.set(x, h / 2, 0);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);
  }
  // 両端の旗(麓と頂上)
  const flag = (x: number, y: number, hex: string): void => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 10), railMat);
    pole.position.set(x, y + 0.36, -0.42);
    pole.castShadow = true;
    group.add(pole);
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.2, 0.02),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7, side: THREE.DoubleSide }),
    );
    cloth.position.set(x + 0.18, y + 0.6, -0.42);
    cloth.castShadow = true;
    group.add(cloth);
  };
  flag(-2.05, 0.28, "#3fd8c7");
  flag(2.05, 1.78, "#ff6f61");

  // 玉(縞模様で回転が見える)
  const ball = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 40, 28),
    new THREE.MeshStandardMaterial({ color: "#ffb056", roughness: 0.35 }),
  );
  core.castShadow = true;
  ball.add(core);
  const stripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.035, 12, 44),
    new THREE.MeshStandardMaterial({ color: "#2c3038", roughness: 0.5 }),
  );
  ball.add(stripe);
  const stripe2 = stripe.clone();
  stripe2.rotation.x = Math.PI / 2;
  ball.add(stripe2);
  group.add(ball);

  const start = new THREE.Vector3(-2.0, 0.52, 0);
  const end = new THREE.Vector3(2.0, 2.02, 0);
  const pos = new THREE.Vector3();

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // ループで 2 往復。on=折り返し、off=頂上で麓へ跳ぶ
      const cycle = (ph * 2) % 1;
      let u: number;
      if (on) {
        u = cycle < 0.5 ? cycle * 2 : 2 - cycle * 2;
        state.direction = cycle < 0.5 ? "登り" : "下り(折り返し)";
      } else {
        u = cycle;
        state.direction = cycle > 0.96 ? "麓へ跳ぶ!" : "登り";
      }
      // 端でゆっくりになるイージング(折り返しの自然さ)
      const eased = 0.5 - 0.5 * Math.cos(u * Math.PI);
      pos.lerpVectors(start, end, eased);
      ball.position.copy(pos);
      // 転がり回転は進んだ距離に比例。折り返しでは逆回転になる
      ball.rotation.z = -eased * (start.distanceTo(end) / 0.24);
      state.height = pos.y;
    },
  };
}
