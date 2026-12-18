/* 伸びない鎖・ロープ=距離拘束(Three.js)
   2 本の柱の間に張った鎖と、中央に吊るした重り。風で揺れる。
   on では輪と輪の間隔がどこでも一定(距離拘束が保たれる)。
   off では間隔が場所ごとに伸び縮みし、輪自体も引き伸ばされてゴムのようになる。
   HUD には実測の間隔のばらつきを出す。 */
import * as THREE from "three";

export const LOOP = 4;
const LINKS = 21;

export type DistanceConstraint = {
  group: THREE.Group;
  /** 輪の間隔の最小・最大(実測) */
  state: { minGap: number; maxGap: number };
  update(t: number, on: boolean): void;
};

export function createDistanceConstraint(): DistanceConstraint {
  const group = new THREE.Group();
  const state = { minGap: 0, maxGap: 0 };

  const postMat = new THREE.MeshStandardMaterial({ color: "#3a3f47", roughness: 0.55, metalness: 0.6 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#6b4a30", roughness: 0.85 });
  for (const sx of [-1.9, 1.9]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.5, 24), woodMat);
    post.position.set(sx, 1.25, 0);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 12, 28), postMat);
    eye.position.set(sx * 0.97, 2.28, 0);
    eye.castShadow = true;
    group.add(eye);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 0.55), postMat);
    foot.position.set(sx, 0.045, 0);
    foot.castShadow = true;
    foot.receiveShadow = true;
    group.add(foot);
  }

  const linkMat = new THREE.MeshStandardMaterial({
    color: "#b9c1ca", roughness: 0.32, metalness: 1,
  });
  const linkGeo = new THREE.TorusGeometry(0.085, 0.026, 14, 30);
  const links: THREE.Mesh[] = [];
  for (let i = 0; i < LINKS; i++) {
    const link = new THREE.Mesh(linkGeo, linkMat);
    link.castShadow = true;
    group.add(link);
    links.push(link);
  }
  // 中央の重り(鉄球)と、それを吊る短い鎖
  const weight = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 40, 28),
    new THREE.MeshStandardMaterial({ color: "#454b54", roughness: 0.38, metalness: 0.9 }),
  );
  weight.castShadow = true;
  group.add(weight);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 12, 28), linkMat);
  hook.castShadow = true;
  group.add(hook);

  const A = new THREE.Vector3(-1.84, 2.28, 0);
  const B = new THREE.Vector3(1.84, 2.28, 0);
  const pts: THREE.Vector3[] = Array.from({ length: LINKS }, () => new THREE.Vector3());
  const tangent = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const xAxis = new THREE.Vector3(1, 0, 0);

  // 鎖の形: 両端固定、中央が垂れ、全体が横に揺れる
  const curvePoint = (u: number, sway: number, sag: number, out: THREE.Vector3): void => {
    out.lerpVectors(A, B, u);
    out.y -= Math.sin(u * Math.PI) * sag;
    out.z += Math.sin(u * Math.PI) * sway;
    out.x += Math.sin(u * Math.PI * 2) * sway * 0.12;
  };

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      const a = ph * Math.PI * 2;
      const sway = Math.sin(a * 2) * 0.34; // ループで 2 往復
      const sag = 0.62 + Math.sin(a * 2 + 1.1) * 0.07;

      // on: 弧長で等間隔に並べ直す(距離拘束)。off: 媒介変数のまま+寄り集まり
      const SAMPLES = 160;
      const samples: THREE.Vector3[] = [];
      for (let i = 0; i <= SAMPLES; i++) {
        const p = new THREE.Vector3();
        curvePoint(i / SAMPLES, sway, sag, p);
        samples.push(p);
      }
      const cum = [0];
      for (let i = 1; i <= SAMPLES; i++) {
        cum.push(cum[i - 1]! + samples[i]!.distanceTo(samples[i - 1]!));
      }
      const total = cum[SAMPLES]!;
      for (let i = 0; i < LINKS; i++) {
        const u = i / (LINKS - 1);
        if (on) {
          const target = u * total;
          let j = 1;
          while (j < SAMPLES && cum[j]! < target) j++;
          const seg = Math.max(cum[j]! - cum[j - 1]!, 1e-6);
          pts[i]!.lerpVectors(samples[j - 1]!, samples[j]!, (target - cum[j - 1]!) / seg);
        } else {
          // 拘束なし: 中央へ寄ったり端へ伸びたりして間隔がばらつく
          const warped = u + Math.sin(u * Math.PI * 2 + a * 2) * 0.055 * Math.sin(u * Math.PI);
          curvePoint(Math.min(1, Math.max(0, warped)), sway, sag * 1.12, pts[i]!);
        }
      }

      let minGap = Infinity, maxGap = 0;
      for (let i = 0; i < LINKS; i++) {
        const p = pts[i]!;
        const next = pts[Math.min(i + 1, LINKS - 1)]!;
        const prev = pts[Math.max(i - 1, 0)]!;
        tangent.subVectors(next, prev).normalize();
        const link = links[i]!;
        link.position.copy(p);
        quat.setFromUnitVectors(xAxis, tangent);
        link.quaternion.copy(quat);
        // 輪は 1 つおきに 90 度ねじれる
        link.rotateX(i % 2 === 0 ? 0 : Math.PI / 2);
        if (i < LINKS - 1) {
          const gap = p.distanceTo(next);
          minGap = Math.min(minGap, gap);
          maxGap = Math.max(maxGap, gap);
          // off では間隔に応じて輪自体が伸びる(ゴム化)
          const stretch = on ? 1 : gap / (total / (LINKS - 1));
          link.scale.set(stretch, 1 / Math.sqrt(stretch), 1 / Math.sqrt(stretch));
        }
      }
      state.minGap = minGap;
      state.maxGap = maxGap;

      const mid = pts[Math.floor(LINKS / 2)]!;
      hook.position.set(mid.x, mid.y - 0.14, mid.z);
      weight.position.set(mid.x, mid.y - 0.52, mid.z);
    },
  };
}
