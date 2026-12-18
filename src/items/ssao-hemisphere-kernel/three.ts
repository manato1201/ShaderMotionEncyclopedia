/* 窪みに陰が集まる(SSAO)(Three.js)
   法線方向の半球へ偏らせた32サンプルのカーネルと、遮蔽率から明るさ比を求める芯。
   デモ本体の陰はブロブによる近似で、ここでは本来のサンプル生成を示す。 */

export const LOOP = 10;
export const SAMPLE_COUNT = 32;
export const RADIUS = 0.5; // m
export const MIN_BRIGHTNESS = 0.22;

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** 半球カーネル: 接線空間で z>=0、中心へ寄る分布(scale の二乗) */
export function hemisphereKernel(count = SAMPLE_COUNT, seed = 4242): [number, number, number][] {
  const rand = rng(seed);
  const kernel: [number, number, number][] = [];
  for (let i = 0; i < count; i++) {
    const theta = rand() * Math.PI * 2;
    const z = rand();
    const r = Math.sqrt(Math.max(0, 1 - z * z));
    const scale = 0.1 + 0.9 * (i / count) ** 2;
    kernel.push([Math.cos(theta) * r * scale, Math.sin(theta) * r * scale, z * scale]);
  }
  return kernel;
}

/** 遮蔽率 occlusion(0..1)から窪みの明るさ比。最小で0.22まで沈む */
export function aoBrightness(occlusion: number, on: boolean): number {
  return on ? Math.min(1, Math.max(MIN_BRIGHTNESS, 1 - occlusion * 1.15)) : 1;
}
