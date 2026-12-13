// ばねの連鎖(Three.js)
// ばねで吊るしたおもりを横に並べ、隣へ行くほど揺れを遅らせ、振幅を少しずつ小さくする。
// 変位は時間 t と何番目かだけの式なので、シークしても同じ姿になる。
// 周期 2 秒に対してループ 6 秒はちょうど 3 周期で、頭と尻の絵が一致する。
import * as THREE from "three";

export const SPRING_CHAIN = {
  /** おもりの個数 */
  count: 7,
  /** 並びの間隔 */
  spacing: 0.55,
  /** 揺れの周期(秒) */
  period: 2,
  /** 先頭の振幅 */
  amplitude: 0.42,
  /** 隣への遅れ(秒) */
  delay: 0.22,
  /** 1 個ごとの振幅の減衰 */
  decay: 0.88,
  /** おもりの半径 */
  radius: 0.14,
  /** 静止時のばねの長さ(横棒からおもりの中心まで) */
  restLength: 0.95,
};

/**
 * i 番目のおもりの上下の変位。
 * on: 0.42·0.88^i·sin(2π(t/2 - i·0.22/2))。隣へ行くほど遅れて、小さく揺れる。
 * off: 先頭(i=0)だけが同じ式で揺れ、残りは 0。
 */
export function chainOffset(i: number, t: number, on: boolean): number {
  if (!on && i > 0) return 0;
  const s = SPRING_CHAIN;
  return (
    s.amplitude *
    Math.pow(s.decay, i) *
    Math.sin(2 * Math.PI * (t / s.period - (i * s.delay) / s.period))
  );
}

/**
 * 連鎖を作る。原点は横棒の高さで列の中心。おもりは restLength だけ下に吊る。
 * ばねは細い円柱で、おもりの上下に合わせて伸縮する。隣同士は線でつなぐ。
 */
export function createSpringChain(materials: {
  first: THREE.Material;
  ball: THREE.Material;
  spring: THREE.Material;
  link: THREE.Material;
}): {
  group: THREE.Group;
  balls: THREE.Mesh[];
  update(t: number, on: boolean): void;
} {
  const s = SPRING_CHAIN;
  const group = new THREE.Group();
  const ballGeo = new THREE.SphereGeometry(s.radius, 32, 24);
  const springGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 10);
  const balls: THREE.Mesh[] = [];
  const springs: THREE.Mesh[] = [];
  for (let i = 0; i < s.count; i++) {
    const x = (i - (s.count - 1) / 2) * s.spacing;
    const ball = new THREE.Mesh(ballGeo, i === 0 ? materials.first : materials.ball);
    ball.position.set(x, -s.restLength, 0);
    ball.castShadow = ball.receiveShadow = true;
    const spring = new THREE.Mesh(springGeo, materials.spring);
    spring.position.set(x, -s.restLength / 2, 0);
    spring.scale.y = s.restLength;
    spring.castShadow = true;
    group.add(ball, spring);
    balls.push(ball);
    springs.push(spring);
  }
  // 隣同士をつなぐ線(波の形が見えるように)
  const linkPos = new Float32Array((s.count - 1) * 2 * 3);
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute("position", new THREE.BufferAttribute(linkPos, 3));
  const links = new THREE.LineSegments(linkGeo, materials.link);
  group.add(links);

  return {
    group,
    balls,
    update(t: number, on: boolean) {
      for (let i = 0; i < s.count; i++) {
        const y = -s.restLength + chainOffset(i, t, on);
        balls[i]!.position.y = y;
        // ばねは横棒(y=0)からおもりの中心まで伸縮して追随する
        springs[i]!.position.y = y / 2;
        springs[i]!.scale.y = -y;
      }
      for (let i = 0; i < s.count - 1; i++) {
        const a = balls[i]!.position;
        const b = balls[i + 1]!.position;
        linkPos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
      }
      linkGeo.attributes.position!.needsUpdate = true;
    },
  };
}
