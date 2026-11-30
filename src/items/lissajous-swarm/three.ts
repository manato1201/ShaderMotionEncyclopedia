// リサージュの群れ(Three.js)
// 1 匹ずつ x・y・z を別々の周波数の sin で動かす(リサージュ曲線)。周波数を 1 匹ごとに小さな整数の組から選び、位相も変えると、
// シミュレーションなしで群れが交差しながら飛ぶように見える。周波数がループの整数倍なので、ループの秒数でぴったり元に戻る。
import * as THREE from "three";

/** mulberry32。同じ seed なら同じ列 */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Swarm = {
  count: number;
  loop: number;
  center: THREE.Vector3;
  /** 各軸の振れ幅 */
  amp: THREE.Vector3;
  seed: number;
};

/** 1 匹ぶん: 各軸の周波数(ループ 1 周あたりの回数・整数)と位相 */
export type Agent = {
  f: [number, number, number];
  p: [number, number, number];
};

/** varied = true: 周波数の組と位相を固定シードで選ぶ。false: 全部が同じ軌道を時間差で追う */
export function makeAgents(s: Swarm, varied: boolean): Agent[] {
  const r = rng(s.seed);
  const pick = (xs: number[]) => xs[Math.floor(r() * xs.length)]!;
  const out: Agent[] = [];
  for (let i = 0; i < s.count; i++) {
    if (varied) {
      out.push({
        f: [pick([1, 2, 3]), pick([2, 3, 4]), pick([1, 2])],
        p: [r() * Math.PI * 2, r() * Math.PI * 2, r() * Math.PI * 2],
      });
    } else {
      // 同じ曲線 (2, 3, 1) を、1 周を count 等分した時間差で追う
      const lag = (i / s.count) * Math.PI * 2;
      out.push({ f: [2, 3, 1], p: [2 * lag, 3 * lag, lag] });
    }
  }
  return out;
}

/** 時刻 t の位置と速度 */
export function agentState(
  s: Swarm,
  a: Agent,
  t: number,
  pos: THREE.Vector3,
  vel: THREE.Vector3,
): void {
  const w = (Math.PI * 2) / s.loop;
  const ax = [s.amp.x, s.amp.y, s.amp.z];
  const o = [0, 0, 0],
    v = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    const ph = a.f[k]! * w * t + a.p[k]!;
    o[k] = ax[k]! * Math.sin(ph);
    v[k] = ax[k]! * a.f[k]! * w * Math.cos(ph);
  }
  pos.set(o[0]!, o[1]!, o[2]!).add(s.center);
  vel.set(v[0]!, v[1]!, v[2]!);
}

/** 群れを InstancedMesh で作る。1 匹は進む向き(+Z)に細長い形を想定し、速度の向きへ回す */
export function createSwarm(
  s: Swarm,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
): { mesh: THREE.InstancedMesh; update(t: number, varied: boolean): void } {
  const mesh = new THREE.InstancedMesh(geometry, material, s.count);
  mesh.castShadow = true;
  const sets = { true: makeAgents(s, true), false: makeAgents(s, false) };
  const pos = new THREE.Vector3(),
    vel = new THREE.Vector3(),
    ahead = new THREE.Vector3();
  const m4 = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    one = new THREE.Vector3(1, 1, 1);
  const look = new THREE.Matrix4(),
    up = new THREE.Vector3(0, 1, 0);
  return {
    mesh,
    update(t, varied) {
      sets[varied ? "true" : "false"].forEach((a, i) => {
        agentState(s, a, t, pos, vel);
        if (vel.lengthSq() < 1e-8) vel.set(0, 0, 1);
        // Matrix4.lookAt は +Z を eye − target に向けるので、進む向きの反対側を target にする
        ahead.copy(pos).sub(vel);
        q.setFromRotationMatrix(look.lookAt(pos, ahead, up));
        mesh.setMatrixAt(i, m4.compose(pos, q, one));
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
