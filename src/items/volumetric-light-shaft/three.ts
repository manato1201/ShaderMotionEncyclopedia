// 光の柱と塵(Three.js)
// 柱は加算合成の円錐を薄く重ね、実際の明るさはスポットライトが作る。
// 塵は固定シードの位置を t でゆっくり漂わせるので、決定的に再現できる。
import * as THREE from "three";

export type LightShaft = {
  loop: number; // 傾きの往復の秒数
  sway: number; // 傾きの振幅(方向ベクトルの x 成分)
  angleDeg: number; // スポットの半角(度)
  length: number; // 柱の長さ
};

/** 時刻 t の柱の方向。swayOn = 0 なら傾き固定 */
export function shaftDirection(p: LightShaft, t: number, swayOn = 1): THREE.Vector3 {
  const sway = p.sway * swayOn * Math.cos((2 * Math.PI * t) / p.loop);
  return new THREE.Vector3(sway, -1, 0.28).normalize();
}

/** 光の柱一式(円錐+スポット)。原点が光の入口。update(t, swayOn) で向きを決める */
export function createLightShaft(
  p: LightShaft,
): { group: THREE.Group; cone: THREE.Mesh; spot: THREE.SpotLight; update(t: number, swayOn?: number): THREE.Vector3 } {
  const group = new THREE.Group();
  const radius = Math.tan(THREE.MathUtils.degToRad(p.angleDeg)) * p.length;
  const coneGeo = new THREE.ConeGeometry(radius, p.length, 40, 1, true);
  coneGeo.translate(0, -p.length / 2, 0); // 頂点を原点に -Y へ
  const cone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  group.add(cone);
  const spot = new THREE.SpotLight("#ffd9a0", 46, 0, THREE.MathUtils.degToRad(p.angleDeg), 0.6, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0005;
  group.add(spot, spot.target);
  const down = new THREE.Vector3(0, -1, 0);
  const origin = new THREE.Vector3();
  return {
    group,
    cone,
    spot,
    update(t: number, swayOn = 1) {
      const dir = shaftDirection(p, t, swayOn);
      cone.quaternion.setFromUnitVectors(down, dir);
      group.getWorldPosition(origin);
      spot.position.copy(origin);
      spot.target.position.copy(origin).addScaledVector(dir, p.length);
      spot.target.updateMatrixWorld();
      return dir;
    },
  };
}

/** 柱の中の塵。固定シードで軸の周りに置き、t でゆっくり漂わせる */
export function createDust(
  count: number,
  seed: number,
  length: number,
  loop: number,
  material: THREE.Material,
): { points: THREE.Points; update(t: number, dir: THREE.Vector3): void } {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const seedData = new Float32Array(count * 4); // 軸方向の割合・半径の割合・角度・漂いの速さ
  for (let i = 0; i < count; i++) {
    seedData[i * 4] = rand();
    seedData[i * 4 + 1] = Math.sqrt(rand());
    seedData[i * 4 + 2] = rand() * Math.PI * 2;
    seedData[i * 4 + 3] = 0.5 + rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  const side = new THREE.Vector3();
  const up2 = new THREE.Vector3();
  return {
    points,
    update(t: number, dir: THREE.Vector3) {
      side.set(1, 0, 0).cross(dir).normalize();
      up2.copy(dir).cross(side).normalize();
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        // 漂いはループ周期の正弦で往復させ、頭尾で跳ばない
        const ph = (2 * Math.PI * t) / loop + seedData[i * 4 + 2]!;
        const along = (seedData[i * 4]! + 0.02 * seedData[i * 4 + 3]! * Math.sin(ph)) * length;
        const r = seedData[i * 4 + 1]! * 0.26 * along;
        const ang = seedData[i * 4 + 2]! + 0.3 * seedData[i * 4 + 3]! * Math.sin(ph);
        const cx = dir.x * along + (side.x * Math.cos(ang) + up2.x * Math.sin(ang)) * r;
        const cy = dir.y * along + (side.y * Math.cos(ang) + up2.y * Math.sin(ang)) * r;
        const cz = dir.z * along + (side.z * Math.cos(ang) + up2.z * Math.sin(ang)) * r;
        pos.setXYZ(i, cx, cy, cz);
      }
      pos.needsUpdate = true;
    },
  };
}
