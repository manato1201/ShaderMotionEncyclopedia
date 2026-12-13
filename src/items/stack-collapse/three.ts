// 積み木の崩れ(Three.js)
// 物理シミュレーションではなく、開始姿勢と終了姿勢を smoothstep で補間して崩れを作る。
// 倒れ始めを上から順にずらすことで、崩れの順序と方向が読める。
// 姿勢は時間 t と何番目かだけの式なので、シークしても同じ姿になる。
// 時間の割り振り: 0-1.2s 静止 → 1.2-1.8s 押し手が当たる → 1.8-4.2s 上から順に倒れる
// → 4.2-4.6s 静止 → 4.6-6.0s 逆再生で積み直して循環する。
import * as THREE from "three";

export const STACK_COLLAPSE = {
  /** 積み木の個数(i=0 が一番下) */
  count: 6,
  /** 積み木の大きさ */
  width: 0.72,
  height: 0.36,
  depth: 0.72,
  /** ループ秒数 */
  loop: 6,
  /** 押し手が動き出す時刻と、当たる時刻 */
  pushAt: 1.2,
  hitAt: 1.8,
  /** 崩れ終わる時刻と、逆再生が始まる時刻 */
  collapseEnd: 4.2,
  holdUntil: 4.6,
  /** 1 個が倒れ切るまでの秒数と、倒れ始めのずれ(上から順) */
  fallDuration: 1,
  fallGap: 0.28,
  /** 押し手の球の半径・高さ・待機位置・当たる位置 */
  pusherRadius: 0.24,
  pusherY: 1.95,
  pusherRestX: -1.45,
  pusherContactX: -0.57,
};

/** 積んだときの x のずれ(下から順)。少しずつずらして積む */
export const START_X = [0, 0.04, -0.03, 0.05, -0.04, 0.03];
/** 倒れた後の x(下から順)。上の物ほど遠くへ散らばる */
export const END_X = [0.55, 1.0, 1.45, 1.9, 2.35, 2.8];
/** 倒れた後の回転(度、下から順)。80-100° 程度で個体差を付ける */
export const END_ROT_DEG = [-82, -96, -86, -100, -90, -94];

const smooth01 = (v: number): number => {
  const x = THREE.MathUtils.clamp(v, 0, 1);
  return x * x * (3 - 2 * x);
};

/** ループ内の時刻を、逆再生の区間では戻る向きに読み替える */
export function effectiveTime(t: number): number {
  const s = STACK_COLLAPSE;
  const x = ((t % s.loop) + s.loop) % s.loop;
  if (x <= s.holdUntil) return x;
  // 4.6-6.0s で 0-4.6s を逆再生する(約 3.3 倍速)
  return s.holdUntil - (x - s.holdUntil) * (s.holdUntil / (s.loop - s.holdUntil));
}

/** i 番目が倒れ始める時刻。一番上(i=5)が最初で、下へ行くほど遅い */
export function fallStart(i: number): number {
  const s = STACK_COLLAPSE;
  return s.hitAt + (s.count - 1 - i) * s.fallGap;
}

/** i 番目の倒れ具合(0=立っている、1=倒れ切った)。off では常に 0 */
export function collapseProgress(i: number, t: number, on: boolean): number {
  if (!on) return 0;
  const s = STACK_COLLAPSE;
  return smooth01((effectiveTime(t) - fallStart(i)) / s.fallDuration);
}

/** 倒れ切った個数 */
export function fallenCount(t: number, on: boolean): number {
  let n = 0;
  for (let i = 0; i < STACK_COLLAPSE.count; i++) {
    if (collapseProgress(i, t, on) >= 0.999) n++;
  }
  return n;
}

/**
 * i 番目の姿勢 {x, y, rotZ}(i=0 が一番下、rotZ はラジアン)。
 * 開始姿勢から終了姿勢へ smoothstep で補間し、途中で少し浮く弧を足して床へのめり込みを避ける。
 * 終了の高さは回転から求めるので、倒れた物はちょうど床の上に乗る。
 */
export function blockPose(
  i: number,
  t: number,
  on: boolean,
): { x: number; y: number; rotZ: number } {
  const s = STACK_COLLAPSE;
  const startX = START_X[i]!;
  const startY = s.height / 2 + i * s.height;
  const u = collapseProgress(i, t, on);
  if (u <= 0) return { x: startX, y: startY, rotZ: 0 };
  const endRot = THREE.MathUtils.degToRad(END_ROT_DEG[i]!);
  const endY =
    (Math.abs(Math.sin(endRot)) * s.width + Math.abs(Math.cos(endRot)) * s.height) / 2;
  const lift = 0.05 + 0.02 * (s.count - 1 - i); // 下の物ほど大きく浮く
  return {
    x: THREE.MathUtils.lerp(startX, END_X[i]!, u),
    y: THREE.MathUtils.lerp(startY, endY, u) + Math.sin(Math.PI * u) * lift,
    rotZ: endRot * u,
  };
}

/** 押し手の球の x。off では待機位置のままで、当たらない */
export function pusherX(t: number, on: boolean): number {
  const s = STACK_COLLAPSE;
  if (!on) return s.pusherRestX;
  const te = effectiveTime(t);
  const seg = (a: number, b: number, from: number, to: number): number =>
    THREE.MathUtils.lerp(from, to, smooth01((te - a) / (b - a)));
  if (te < s.pushAt) return s.pusherRestX;
  if (te < s.hitAt) return seg(s.pushAt, s.hitAt, s.pusherRestX, s.pusherContactX);
  if (te < 2.3) return seg(s.hitAt, 2.3, s.pusherContactX, -0.2); // 押し込む
  if (te < 3.2) return seg(2.3, 3.2, -0.2, s.pusherRestX); // 引く
  return s.pusherRestX;
}

/** 積み木の列を作る。原点は床の上、積み木の中心が blockPose の x・y に来る */
export function createStackCollapse(materials: THREE.Material[]): {
  group: THREE.Group;
  blocks: THREE.Mesh[];
  update(t: number, on: boolean): void;
} {
  const s = STACK_COLLAPSE;
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(s.width, s.height, s.depth);
  const blocks: THREE.Mesh[] = [];
  for (let i = 0; i < s.count; i++) {
    const block = new THREE.Mesh(geo, materials[i % materials.length]!);
    const pose = blockPose(i, 0, true);
    block.position.set(pose.x, pose.y, 0);
    block.castShadow = block.receiveShadow = true;
    group.add(block);
    blocks.push(block);
  }
  return {
    group,
    blocks,
    update(t: number, on: boolean) {
      blocks.forEach((block, i) => {
        const pose = blockPose(i, t, on);
        block.position.set(pose.x, pose.y, 0);
        block.rotation.z = pose.rotZ;
      });
    },
  };
}
