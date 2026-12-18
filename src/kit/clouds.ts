/* 体積雲の共通部品。3D ノイズのレイマーチングで雲を描く。
   雲の形は 3 段で作る: 大きい塊(低周波 FBM × 包絡)→ 中のうねり(中周波)
   → 縁の細かい削れ(高周波の侵食)。視線の行進は VIEW_STEPS 歩、
   各標本点から太陽へ向かう光の行進は LIGHT_STEPS 歩に固定する。
   時間は位相(0..1)だけを受け取り、風のずれは周期で閉じる:
   積雲ではずれが小さな円を描いて戻り、雲海では格子を折り返す
   タイル可能なノイズを 1 周期ぶん流して戻る。どちらもループの
   頭と尻で形が飛ばない。
   空(太陽・暈・レイリー散乱)と、ノイズ起伏の地形もここで描く。
   地形には雲の影を同じ密度場への光の行進で落とす。 */
import * as THREE from "three";

/** 視線の行進の歩数(公開サイトで動かすため 64 以下) */
export const VIEW_STEPS = 56;
/** 太陽へ向かう光の行進の歩数(8 以下) */
export const LIGHT_STEPS = 6;

/** HUD に出す歩数の表記 */
export const cloudStepsLabel = `視線 ${VIEW_STEPS} 歩 · 光 ${LIGHT_STEPS} 歩`;

/** Henyey-Greenstein 位相関数(HUD の数値表示用。シェーダー側と同じ式) */
export function phaseHG(cosTheta: number, g: number): number {
  const d = 1 + g * g - 2 * g * cosTheta;
  return (1 - g * g) / (4 * Math.PI * Math.pow(Math.max(d, 1e-4), 1.5));
}

export type CloudSceneOptions = {
  /** ループ秒数(項目の loop と同じ) */
  loop: number;
  /** 太陽の向き(雲から太陽へ)。rayleigh のときは swing が上書きする */
  sunDir: [number, number, number];
  /** 太陽の仰角が周期で上下する場面(レイリー散乱) */
  sunSwing?: { azimuthDeg: number; elevCenterDeg: number; elevAmpDeg: number };
  skyZenith: string;
  skyHorizon: string;
  sunColor: string;
  /** 雲の環境光(空からの回り込みの色) */
  ambient: string;
  ambientStrength: number;
  sunStrength: number;
  /** 雲の包絡(楕円体 2 つ。2 つ目は省略可) */
  cloudCenter: [number, number, number];
  cloudRadii: [number, number, number];
  cloudCenter2?: [number, number, number];
  cloudRadii2?: [number, number, number];
  /** 雲海の層として描く */
  sea?: boolean;
  seaTop?: number;
  seaBase?: number;
  /** 密度のしきい値(大きいほど雲が痩せる) */
  coverage: number;
  /** 密度の濃さ(消散係数の倍率) */
  density: number;
  noiseScale: number;
  /** 風のずれの大きさ(積雲の円運動の半径) */
  windRadius: number;
  /** タイル可能なノイズの格子周期。0 なら折り返さない(雲海で使う) */
  tilePeriod?: number;
  /** 位相関数の非対称パラメータ g(on / off) */
  gOn: number;
  gOff: number;
  /** 技法の切替対象。on/off でその項だけが変わる */
  technique: "mie" | "lightMarch" | "multi" | "powder" | "sea" | "rayleigh";
  /** mie の off で雲にかける青灰色 */
  tintOff?: string;
  haloOn: number;
  haloOff: number;
  /** 多重散乱の基礎量(技法が multi の項目では 0 にして on で足す) */
  multiBase: number;
  /** 光の行進の光学的厚さの倍率(既定 1) */
  tauScale?: number;
  /** 地面に落ちる雲影の強さ */
  groundShadow: number;
  /** 遠景のかすみ(距離あたり) */
  hazeDensity: number;
  cirrus: number;
  terrain: {
    amp: number;
    scale: number;
    seed: [number, number];
    base: number;
    valleyDepth: number;
    valleyWidth: number;
    snowLine: number;
    low: string;
    high: string;
    rock: string;
  };
  /** 雲の行進範囲(箱) */
  boxMin: [number, number, number];
  boxMax: [number, number, number];
};

export type CloudScene = {
  group: THREE.Group;
  materials: THREE.ShaderMaterial[];
  uniforms: Record<string, THREE.IUniform>;
  update(t: number, on: boolean): void;
  /** 位相 0..1 */
  phase(t: number): number;
  /** 太陽の仰角(度) */
  sunElevationDeg(t: number): number;
};

/* 共通 GLSL。uniform は全材質で同じ実体を共有するので、更新は 1 か所で済む */
const COMMON_GLSL = /* glsl */ `
uniform float uPhase;
uniform float uOn;
uniform vec3 uWind;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunStrength;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uAmbient;
uniform float uAmbientStrength;
uniform float uCoverage;
uniform float uDensity;
uniform float uNoiseScale;
uniform float uTilePeriod;
uniform vec3 uCenter;
uniform vec3 uRadii;
uniform vec3 uCenter2;
uniform vec3 uRadii2;
uniform float uSeaMix;
uniform float uSeaTop;
uniform float uSeaBase;
uniform float uCloudBottom;
uniform float uCloudTop;
uniform float uG;
uniform float uGOff;
uniform float uTechMie;
uniform float uTechLight;
uniform float uTechMulti;
uniform float uTechPowder;
uniform float uTechSea;
uniform float uTechRayleigh;
uniform vec3 uTintOff;
uniform float uHaloOn;
uniform float uHaloOff;
uniform float uMultiBase;
uniform float uTauScale;
uniform float uMultiAmount;
uniform float uPowder;
uniform float uSeaAmount;
uniform float uBetaScale;
uniform float uGroundShadow;
uniform float uHazeDensity;
uniform float uCirrus;
uniform float uTerrainAmp;
uniform float uTerrainScale;
uniform vec2 uTerrainSeed;
uniform float uTerrainBase;
uniform float uValleyDepth;
uniform float uValleyWidth;
uniform float uSnowLine;
uniform vec3 uGroundLow;
uniform vec3 uGroundHigh;
uniform vec3 uRock;
uniform vec3 uBoxMin;
uniform vec3 uBoxMax;

const int VIEW_STEPS = ${VIEW_STEPS};
const int LIGHT_STEPS = ${LIGHT_STEPS};

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

/* 3D 値ノイズ。period > 0 のとき x の格子を period で折り返し、
   x 方向にタイル可能にする(雲海の流れを周期で閉じるため) */
float noise3(vec3 p, float period) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float x0 = i.x;
  float x1 = i.x + 1.0;
  if (period > 0.5) {
    x0 = mod(x0, period);
    x1 = mod(x1, period);
  }
  float n000 = hash13(vec3(x0, i.y, i.z));
  float n100 = hash13(vec3(x1, i.y, i.z));
  float n010 = hash13(vec3(x0, i.y + 1.0, i.z));
  float n110 = hash13(vec3(x1, i.y + 1.0, i.z));
  float n001 = hash13(vec3(x0, i.y, i.z + 1.0));
  float n101 = hash13(vec3(x1, i.y, i.z + 1.0));
  float n011 = hash13(vec3(x0, i.y + 1.0, i.z + 1.0));
  float n111 = hash13(vec3(x1, i.y + 1.0, i.z + 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm2d(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 4; i++) {
    v += a * noise2(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

/* 雲の密度。detail: 0 = 大きい塊だけ(光の行進用)、
   1 = 中のうねりまで、2 = 縁の削れまで(視線の行進用) */
float cloudDensity(vec3 p, float detail) {
  vec3 q = (p + uWind) * vec3(uNoiseScale, uNoiseScale * 1.45, uNoiseScale);
  /* 積雲は格子を傾けて、水平の縞が出ないようにする(雲海はタイルを保つ) */
  if (uTilePeriod < 0.5) q = mat3(0.80, 0.36, -0.48, -0.60, 0.48, -0.64, 0.0, 0.80, 0.60) * q;
  float env;
  float large = -1.0;
  if (uSeaMix > 0.5) {
    if (p.y > uSeaTop + 1.05 || p.y < uSeaBase - 0.75) return 0.0;
    large = 0.62 * noise3(q, uTilePeriod)
          + 0.38 * noise3(q * 2.13 + vec3(5.2, 1.3, 8.4), uTilePeriod * 2.13);
    float top = uSeaTop + (large - 0.5) * 1.6;
    env = (1.0 - smoothstep(top - 1.5, top + 0.3, p.y))
        * smoothstep(uSeaBase - 0.7, uSeaBase + 0.9, p.y);
    if (env < 0.02) return 0.0;
  } else {
    vec3 d1 = (p - uCenter) / uRadii;
    float e1 = 1.0 - smoothstep(0.62, 1.02, length(d1));
    vec3 d2 = (p - uCenter2) / uRadii2;
    float e2 = (1.0 - smoothstep(0.62, 1.02, length(d2))) * 0.94;
    env = max(e1, e2);
    /* 底を平らに、頭を丸く */
    env *= smoothstep(uCloudBottom - 0.15, uCloudBottom + 0.75, p.y);
    if (env < 0.03) return 0.0;
    large = 0.62 * noise3(q, uTilePeriod)
          + 0.38 * noise3(q * 2.13 + vec3(5.2, 1.3, 8.4), uTilePeriod * 2.13);
  }
  /* 1 段目: 大きい塊。光の行進(detail 0)は 1 オクターブで近似する */
  if (detail < 0.5) {
    float approx = noise3(q * 1.35 + vec3(2.1, 0.7, 4.3), uTilePeriod * 1.35);
    float sh0 = env * (0.22 + 1.16 * approx);
    float d0 = clamp((sh0 - uCoverage) / max(1.0 - uCoverage, 0.001), 0.0, 1.0);
    float dens0 = pow(d0, 1.2) * uDensity;
    if (uTechSea > 0.5) dens0 *= mix(0.0, uSeaAmount, uOn);
    return dens0;
  }
  float shape = env * (0.22 + 1.16 * large);
  if (shape < uCoverage - 0.34) return 0.0;
  if (detail > 0.5) {
    /* 2 段目: 中のうねり */
    float medium = noise3(q * 2.63 + vec3(11.3, 7.1, 5.7), uTilePeriod * 2.63);
    float puff = abs(medium * 2.0 - 1.0);
    shape += (puff - 0.3) * 0.46 * env;
  }
  if (detail > 1.5 && shape < 1.0) {
    /* 3 段目: 縁の細かい削れ。薄い所ほど強く削り、濃い芯は残す */
    float er = noise3(q * 6.1 + vec3(23.7, 17.9, 9.2), uTilePeriod * 6.1);
    float fine = noise3(q * 14.3 + vec3(3.1, 29.4, 17.6), uTilePeriod * 14.3);
    float grain = abs(er * 2.0 - 1.0) * 0.65 + abs(fine * 2.0 - 1.0) * 0.35;
    float edge = 1.0 - smoothstep(0.34, 0.98, shape);
    shape += (grain - 0.42) * 0.52 * edge;
  }
  float dens = clamp((shape - uCoverage) * 2.6 / max(1.0 - uCoverage, 0.001), 0.0, 1.0);
  dens = dens * uDensity;
  if (uTechSea > 0.5) dens *= mix(0.0, uSeaAmount, uOn);
  return dens;
}

/* 太陽へ向かう光の行進。途中の密度から光学的厚さ tau を積分する */
float lightTau(vec3 p) {
  float tau = 0.0;
  float stepLen = 0.16;
  vec3 pos = p;
  for (int i = 0; i < LIGHT_STEPS; i++) {
    pos += uSunDir * stepLen;
    tau += cloudDensity(pos, 0.0) * stepLen;
    stepLen *= 1.55;
  }
  return tau * uTauScale;
}

/* Henyey-Greenstein 位相関数。等方散乱で 1 になるよう 4pi 倍して返す */
float phaseNorm(float cosTheta, float g) {
  float d = 1.0 + g * g - 2.0 * g * cosTheta;
  return (1.0 - g * g) / pow(max(d, 0.0004), 1.5);
}

/* レイリー散乱: 散乱係数は波長の 4 乗に反比例する。
   太陽が低いほど長い大気を通り、青から先に失われて赤くなる */
vec3 rayleighSun() {
  vec3 beta = vec3(0.43, 1.0, 2.44) * 0.14 * uBetaScale;
  float airmass = 1.0 / (max(uSunDir.y, 0.0) + 0.12);
  vec3 trans = exp(-beta * airmass);
  float dim = smoothstep(-0.14, 0.03, uSunDir.y);
  return trans * 1.4 * mix(0.25, 1.0, dim);
}

vec3 effSunColor() {
  if (uTechRayleigh < 0.5) return uSunColor;
  return mix(vec3(1.05, 1.0, 0.92), rayleighSun(), uOn);
}

vec3 effSkyZenith() {
  if (uTechRayleigh < 0.5) return uSkyZenith;
  float day = smoothstep(-0.06, 0.38, uSunDir.y);
  vec3 onCol = mix(vec3(0.03, 0.06, 0.16), vec3(0.045, 0.17, 0.47), day);
  return mix(uSkyZenith, onCol, uOn);
}

vec3 effSkyHorizon() {
  if (uTechRayleigh < 0.5) return uSkyHorizon;
  float day = smoothstep(-0.06, 0.38, uSunDir.y);
  vec3 onCol = mix(vec3(0.45, 0.16, 0.06), vec3(0.42, 0.55, 0.68), day);
  return mix(uSkyHorizon, onCol, uOn);
}

/* 雲海から突き出る峰。輪郭をノイズでゆがめ、尾根と沢を刻む */
float peakAt(vec2 xz, vec2 center, float radius, float height) {
  vec2 d = xz - center;
  if (length(d) > radius * 1.4) return 0.0;
  float warp = fbm2d(xz * 0.55 + center) - 0.5;
  float k = max(1.0 - (length(d) + warp * radius * 0.7) / radius, 0.0);
  float ridge = 1.0 - abs(2.0 * fbm2d(xz * 0.62 + 31.0) - 1.0);
  return height * pow(k, 1.35) * (0.72 + 0.38 * ridge);
}

/* ノイズ起伏の地形。円すいは使わず、尾根状 FBM で山並みを作る */
float terrainHeight(vec2 xz) {
  vec2 q = xz * uTerrainScale + uTerrainSeed;
  float r = 1.0 - abs(2.0 * fbm2d(q) - 1.0);
  float h = pow(clamp(r, 0.0, 1.0), 1.7) * uTerrainAmp;
  h *= 0.30 + 0.70 * (1.0 - smoothstep(-28.0, 6.0, xz.y));
  h += pow(clamp(abs(xz.x) / 30.0, 0.0, 1.0), 2.0) * uTerrainAmp * 0.4
     * (1.0 - smoothstep(-26.0, 4.0, xz.y));
  h -= uValleyDepth * exp(-pow(xz.x / max(uValleyWidth, 0.1), 2.0))
     * (1.0 - smoothstep(-34.0, 2.0, xz.y));
  h = max(h, -0.5);
  if (uSeaMix > 0.5) {
    h *= 0.22; // 雲に沈む地面。峰だけが雲の上に出る
    h = max(h, peakAt(xz, vec2(-5.6, -13.0), 6.0, 7.0));
    h = max(h, peakAt(xz, vec2(5.2, -18.0), 7.5, 7.6));
    h = max(h, peakAt(xz, vec2(0.6, -30.0), 10.0, 8.4));
    h = max(h, peakAt(xz, vec2(11.0, -9.0), 5.0, 5.4));
  }
  return h + uTerrainBase;
}
`;

const SKY_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SKY_FRAG = /* glsl */ `
${COMMON_GLSL}
varying vec3 vWorld;
void main() {
  vec3 rd = normalize(vWorld - cameraPosition);
  vec3 zen = effSkyZenith();
  vec3 hor = effSkyHorizon();
  float hgt = clamp(rd.y, -0.12, 1.0);
  vec3 col = mix(hor, zen, pow(clamp(hgt, 0.0, 1.0), 0.34));
  col = mix(col, hor * 0.82, smoothstep(0.0, -0.12, rd.y));
  vec3 sunCol = effSunColor();
  float d = dot(rd, uSunDir);
  float haloAmt = mix(uHaloOff, uHaloOn, uTechMie > 0.5 ? uOn : 1.0);
  /* 太陽の暈(前方散乱の広がり)と太陽面 */
  col += sunCol * haloAmt * (pow(max(d, 0.0), 9.0) * 0.17 + pow(max(d, 0.0), 90.0) * 0.75);
  float disc = smoothstep(0.99988, 0.99996, d);
  col += sunCol * disc * 9.0;
  /* 薄い巻雲の筋(空の細部) */
  if (uCirrus > 0.01 && rd.y > 0.04) {
    vec2 cuv = rd.xz / (rd.y + 0.28);
    float cir = noise2(cuv * vec2(1.4, 4.2) + vec2(3.7, 8.1)) * 0.65 + noise2(cuv * vec2(3.1, 9.0) + vec2(9.2, 1.4)) * 0.35;
    float band = smoothstep(0.58, 0.85, cir) * smoothstep(0.04, 0.22, rd.y);
    col = mix(col, sunCol * 0.55 + vec3(0.30), band * uCirrus);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

const TERRAIN_VERT = /* glsl */ `
${COMMON_GLSL}
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float h = terrainHeight(wp.xz);
  float e = 0.4;
  float hx = terrainHeight(wp.xz + vec2(e, 0.0));
  float hz = terrainHeight(wp.xz + vec2(0.0, e));
  wp.y += h;
  vWorld = wp.xyz;
  vNormal = normalize(vec3(-(hx - h) / e, 1.0, -(hz - h) / e));
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const TERRAIN_FRAG = /* glsl */ `
${COMMON_GLSL}
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vec3 n = normalize(vNormal);
  vec3 rd = normalize(vWorld - cameraPosition);
  float dist = length(vWorld - cameraPosition);
  /* 高さと傾斜で色を分ける: 谷の緑、尾根の岩、高い所の雪 */
  float slope = 1.0 - n.y;
  vec3 base = mix(uGroundLow, uGroundHigh, smoothstep(0.2, uSnowLine, vWorld.y));
  base = mix(base, uRock, smoothstep(0.05, 0.22, slope));
  float snow = smoothstep(uSnowLine, uSnowLine + 0.9, vWorld.y)
             * (1.0 - smoothstep(0.30, 0.55, slope));
  base = mix(base, vec3(0.82, 0.86, 0.92), snow);
  /* 細部の斑(草・岩肌の粒) */
  float detail = noise2(vWorld.xz * 3.4) * 0.6 + noise2(vWorld.xz * 13.0) * 0.4;
  base *= 0.52 + 0.82 * detail;
  base = mix(base, base * vec3(1.25, 1.08, 0.62), smoothstep(0.55, 0.8, noise2(vWorld.xz * 0.32 + 4.7)) * 0.45);
  /* 雲影: 地面の点から太陽へ光の行進をして密度で遮る */
  float shadowAmt = uGroundShadow * (uTechLight > 0.5 ? uOn : 1.0);
  float tauG = 0.0;
  if (shadowAmt > 0.01) {
    if (uSeaMix > 0.5) {
      float seaOn = uTechSea > 0.5 ? uOn * uSeaAmount : 1.0;
      tauG = clamp(uSeaTop - vWorld.y, 0.0, 2.0) * 0.9 * seaOn;
    } else {
      /* 包絡楕円体を太陽方向へ抜ける弦の長さで雲影を近似する */
      vec3 roE = (vWorld - uCenter) / uRadii;
      vec3 rdE = uSunDir / uRadii;
      float bE = dot(roE, rdE);
      float cE = dot(roE, roE) - 1.0;
      float discE = bE * bE - dot(rdE, rdE) * cE;
      if (discE > 0.0) {
        float chord = (sqrt(discE) * 2.0) / max(dot(rdE, rdE), 0.001);
        float tEnter = (-bE - sqrt(discE)) / max(dot(rdE, rdE), 0.001);
        if (tEnter + chord > 0.0) {
          tauG = chord * 0.85 * (0.65 + 0.6 * noise2(vWorld.xz * 0.45 + 2.3));
        }
      }
    }
  }
  float shadow = 1.0 - shadowAmt * (1.0 - exp(-tauG * 1.4));
  float diff = max(dot(n, uSunDir), 0.0);
  vec3 col = base * (uAmbient * uAmbientStrength * 0.62
           + effSunColor() * uSunStrength * diff * shadow);
  /* 遠景のかすみ(空気遠近)。レイリーの項目では on でだけ強く出る */
  float hazeAmt = uHazeDensity * (uTechRayleigh > 0.5 ? mix(0.12, 1.0, uOn) : 1.0);
  float fogF = 1.0 - exp(-dist * hazeAmt);
  vec3 hazeCol = effSkyHorizon() + effSunColor() * pow(max(dot(rd, uSunDir), 0.0), 6.0) * 0.35;
  col = mix(col, hazeCol, fogF);
  gl_FragColor = vec4(col, 1.0);
}
`;

const CLOUD_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const CLOUD_FRAG = /* glsl */ `
${COMMON_GLSL}
varying vec3 vWorld;
void main() {
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vWorld - ro);
  /* 雲の箱との交差。箱の外は行進しない */
  vec3 inv = 1.0 / rd;
  vec3 tA = (uBoxMin - ro) * inv;
  vec3 tB = (uBoxMax - ro) * inv;
  vec3 tMin = min(tA, tB);
  vec3 tMax = max(tA, tB);
  float t0 = max(max(tMin.x, tMin.y), max(tMin.z, 0.0));
  float t1 = min(min(tMax.x, tMax.y), tMax.z);
  if (t1 <= t0) discard;
  /* 雲海: 先に地面との交点を求め、そこで行進を打ち切る(峰の輪郭がざらつかない) */
  if (uSeaMix > 0.5) {
    float tg = t0;
    float prev = t0;
    for (int i = 0; i < 64; i++) {
      vec3 p = ro + rd * tg;
      float h = p.y - terrainHeight(p.xz);
      if (h < 0.0) {
        for (int k = 0; k < 5; k++) {
          float mid = 0.5 * (prev + tg);
          vec3 m = ro + rd * mid;
          if (m.y < terrainHeight(m.xz)) tg = mid; else prev = mid;
        }
        t1 = prev;
        break;
      }
      prev = tg;
      tg += max(h * 0.35, 0.1);
      if (tg > t1) break;
    }
    if (t1 <= t0) discard;
  }
  float cosT = dot(rd, uSunDir);
  float g = mix(uGOff, uG, uTechMie > 0.5 ? uOn : 1.0);
  vec3 sunCol = effSunColor() * uSunStrength;
  float multiAmt = uMultiBase + (uTechMulti > 0.5 ? uOn * uMultiAmount : 0.0);
  float jitter = hash21(gl_FragCoord.xy);
  vec3 col = vec3(0.0);
  float trans = 1.0;
  float span = t1 - t0;
  for (int i = 0; i < VIEW_STEPS; i++) {
    if (trans < 0.03) break;
    /* 手前を細かく、奥を粗く刻む(歩数は VIEW_STEPS のまま) */
    float f0 = (exp(1.35 * float(i) / float(VIEW_STEPS)) - 1.0) / (exp(1.35) - 1.0);
    float f1 = (exp(1.35 * float(i + 1) / float(VIEW_STEPS)) - 1.0) / (exp(1.35) - 1.0);
    float dt = span * (f1 - f0);
    float t = t0 + span * mix(f0, f1, jitter);
    vec3 p = ro + rd * t;
    float above = uSeaMix > 0.5 ? p.y - terrainHeight(p.xz) : 1.0;
    float dens = cloudDensity(p, 2.0) * smoothstep(-0.05, 0.6, above);
    if (dens < 0.01) continue;
    float tau = lightTau(p);
    if (uTechLight > 0.5) tau *= uOn;
    /* 直接光: 単一散乱 + 多重散乱のオクターブ近似。
       次数が上がるほど減衰が緩み、位相が等方に近づく */
    vec3 direct = vec3(0.0);
    float wgt = 1.0;
    float tauK = 1.0;
    float gK = 1.0;
    for (int k = 0; k < 3; k++) {
      float ph = 0.10 + 0.44 * min(phaseNorm(cosT, g * gK), 5.0);
      direct += sunCol * (wgt * exp(-tau * tauK) * ph);
      wgt *= 0.55 * multiAmt;
      tauK *= 0.45;
      gK *= 0.55;
    }
    /* パウダー効果: 光が入った直後の薄い縁は、散乱して戻る光が
       少ないので暗く落ちる */
    float powderF = 1.0;
    if (uTechPowder > 0.5) {
      float core = cloudDensity(p, 0.0) / max(uDensity, 0.001);
      float pf = 0.06 + 0.94 * smoothstep(0.0, 0.62, core);
      powderF = mix(1.0, pow(pf, uPowder), uOn);
    }
    float heightFrac = clamp((p.y - uCloudBottom) / max(uCloudTop - uCloudBottom, 0.1), 0.0, 1.0);
    vec3 ambient = uAmbient * uAmbientStrength
      * (0.34 + 0.66 * heightFrac)
      * (0.26 + 0.74 * exp(-tau * 0.45))
      * mix(1.0, 0.32 + 0.68 * powderF, uTechPowder > 0.5 ? uOn : 0.0);
    vec3 inScatter = direct * powderF + ambient;
    if (uTechMie > 0.5) inScatter *= mix(uTintOff, vec3(1.0), uOn);
    float alpha = 1.0 - exp(-dens * dt);
    col += trans * alpha * inScatter;
    trans *= 1.0 - alpha;
  }
  /* 事前乗算済みアルファで出す(合成は One / OneMinusSrcAlpha) */
  gl_FragColor = vec4(col, 1.0 - trans);
}
`;

export function createCloudScene(opts: CloudSceneOptions): CloudScene {
  const col = (hex: string) => new THREE.Color(hex);
  const center2 = opts.cloudCenter2 ?? opts.cloudCenter;
  const radii2 = opts.cloudRadii2 ?? [0.001, 0.001, 0.001];
  const seaTop = opts.seaTop ?? 2.4;
  const seaBase = opts.seaBase ?? 0.2;
  const uniforms: Record<string, THREE.IUniform> = {
    uPhase: { value: 0 },
    uOn: { value: 1 },
    uWind: { value: new THREE.Vector3() },
    uSunDir: { value: new THREE.Vector3(...opts.sunDir).normalize() },
    uSunColor: { value: col(opts.sunColor) },
    uSunStrength: { value: opts.sunStrength },
    uSkyZenith: { value: col(opts.skyZenith) },
    uSkyHorizon: { value: col(opts.skyHorizon) },
    uAmbient: { value: col(opts.ambient) },
    uAmbientStrength: { value: opts.ambientStrength },
    uCoverage: { value: opts.coverage },
    uDensity: { value: opts.density },
    uNoiseScale: { value: opts.noiseScale },
    uTilePeriod: { value: opts.tilePeriod ?? 0 },
    uCenter: { value: new THREE.Vector3(...opts.cloudCenter) },
    uRadii: { value: new THREE.Vector3(...opts.cloudRadii) },
    uCenter2: { value: new THREE.Vector3(...center2) },
    uRadii2: { value: new THREE.Vector3(...radii2) },
    uSeaMix: { value: opts.sea ? 1 : 0 },
    uSeaTop: { value: seaTop },
    uSeaBase: { value: seaBase },
    uCloudBottom: {
      value: opts.sea ? seaBase : opts.cloudCenter[1] - opts.cloudRadii[1],
    },
    uCloudTop: {
      value: opts.sea ? seaTop + 0.8 : opts.cloudCenter[1] + opts.cloudRadii[1],
    },
    uG: { value: opts.gOn },
    uGOff: { value: opts.gOff },
    uTechMie: { value: opts.technique === "mie" ? 1 : 0 },
    uTechLight: { value: opts.technique === "lightMarch" ? 1 : 0 },
    uTechMulti: { value: opts.technique === "multi" ? 1 : 0 },
    uTechPowder: { value: opts.technique === "powder" ? 1 : 0 },
    uTechSea: { value: opts.technique === "sea" ? 1 : 0 },
    uTechRayleigh: { value: opts.technique === "rayleigh" ? 1 : 0 },
    uTintOff: { value: col(opts.tintOff ?? "#ffffff") },
    uHaloOn: { value: opts.haloOn },
    uHaloOff: { value: opts.haloOff },
    uMultiBase: { value: opts.multiBase },
    uTauScale: { value: opts.tauScale ?? 1 },
    uMultiAmount: { value: 1 },
    uPowder: { value: 1 },
    uSeaAmount: { value: 1 },
    uBetaScale: { value: 1 },
    uGroundShadow: { value: opts.groundShadow },
    uHazeDensity: { value: opts.hazeDensity },
    uCirrus: { value: opts.cirrus },
    uTerrainAmp: { value: opts.terrain.amp },
    uTerrainScale: { value: opts.terrain.scale },
    uTerrainSeed: { value: new THREE.Vector2(...opts.terrain.seed) },
    uTerrainBase: { value: opts.terrain.base },
    uValleyDepth: { value: opts.terrain.valleyDepth },
    uValleyWidth: { value: opts.terrain.valleyWidth },
    uSnowLine: { value: opts.terrain.snowLine },
    uGroundLow: { value: col(opts.terrain.low) },
    uGroundHigh: { value: col(opts.terrain.high) },
    uRock: { value: col(opts.terrain.rock) },
    uBoxMin: { value: new THREE.Vector3(...opts.boxMin) },
    uBoxMax: { value: new THREE.Vector3(...opts.boxMax) },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const terrainMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: TERRAIN_VERT,
    fragmentShader: TERRAIN_FRAG,
  });
  const cloudMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: CLOUD_VERT,
    fragmentShader: CLOUD_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });

  const group = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 40, 24), skyMat);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  group.add(sky);

  const terrainGeo = new THREE.PlaneGeometry(120, 120, 280, 280);
  terrainGeo.rotateX(-Math.PI / 2);
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.position.set(0, 0, -26);
  group.add(terrain);

  const boxSize = new THREE.Vector3(
    opts.boxMax[0] - opts.boxMin[0],
    opts.boxMax[1] - opts.boxMin[1],
    opts.boxMax[2] - opts.boxMin[2],
  );
  const cloud = new THREE.Mesh(
    new THREE.BoxGeometry(boxSize.x, boxSize.y, boxSize.z),
    cloudMat,
  );
  cloud.position.set(
    (opts.boxMin[0] + opts.boxMax[0]) / 2,
    (opts.boxMin[1] + opts.boxMax[1]) / 2,
    (opts.boxMin[2] + opts.boxMax[2]) / 2,
  );
  cloud.renderOrder = 10;
  cloud.frustumCulled = false;
  group.add(cloud);

  const phase = (t: number) => ((t / opts.loop) % 1 + 1) % 1;
  const sunElevationDeg = (t: number) => {
    if (opts.sunSwing) {
      const th = phase(t) * Math.PI * 2;
      return opts.sunSwing.elevCenterDeg + opts.sunSwing.elevAmpDeg * Math.cos(th);
    }
    const d = new THREE.Vector3(...opts.sunDir).normalize();
    return (Math.asin(d.y) * 180) / Math.PI;
  };

  return {
    group,
    materials: [skyMat, terrainMat, cloudMat],
    uniforms,
    phase,
    sunElevationDeg,
    update(t, on) {
      const p = phase(t);
      const th = p * Math.PI * 2;
      uniforms.uPhase!.value = p;
      uniforms.uOn!.value = on ? 1 : 0;
      const wind = uniforms.uWind!.value as THREE.Vector3;
      if ((opts.tilePeriod ?? 0) > 0) {
        /* タイル可能なノイズを 1 周期ぶん流す。終わりで頭の形に戻る */
        wind.set((-p * (opts.tilePeriod ?? 0)) / opts.noiseScale, 0, 0);
      } else {
        /* ずれが小さな円を描いて戻るので、形が飛ばずにうねる */
        const r = opts.windRadius;
        wind.set(
          r * Math.sin(th),
          r * 0.16 * Math.sin(2 * th),
          r * 0.42 * (1 - Math.cos(th)),
        );
      }
      if (opts.sunSwing) {
        const elev = (sunElevationDeg(t) * Math.PI) / 180;
        const az = (opts.sunSwing.azimuthDeg * Math.PI) / 180;
        (uniforms.uSunDir!.value as THREE.Vector3)
          .set(Math.sin(az) * Math.cos(elev), Math.sin(elev), -Math.cos(az) * Math.cos(elev))
          .normalize();
      }
    },
  };
}
