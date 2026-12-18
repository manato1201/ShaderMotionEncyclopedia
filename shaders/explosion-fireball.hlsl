// 爆発の火球(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 閃光、ノイズで崩れる輪郭の火球(白から赤へ冷める)、立ち上がる煙、地面の衝撃波を時間配分で重ねる。煙と火は視線方向に刻んで積み上げる。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「爆発前の静かな置き場」、On = 1 が「膨らむ火球と煙」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 膨らむ火球と煙 / 0 = 爆発前の静かな置き場(比較用)
    float    BlastSize;  // 火球の大きさ(1.0)
    float    SmokeAmt;  // 煙の濃さ(0.8)
    float    FogNear;
    float    FogFar;
    float    _pad0;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float3   FogColor;
    float    _pad5;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  depth : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;                               // 透視投影では w が視点からの奥行き
    return o;
}

static const float TAU = 6.28318530718;
float frc(float x) { return x - floor(x); }
float hash21(float2 p) {
  float2 q = frac(p * float2(123.34, 345.45));
  float d = dot(q, q + float2(34.345, 34.345));
  q += float2(d, d);
  return frac(q.x * q.y);
}
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (float2(3.0, 3.0) - f * 2.0);
  float a = hash21(i);
  float b = hash21(i + float2(1.0, 0.0));
  float c = hash21(i + float2(0.0, 1.0));
  float d = hash21(i + float2(1.0, 1.0));
  return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + float2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}
float capsule(float2 p, float2 a, float2 b, float r) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float circle(float2 p, float2 c, float r) { return length(p - c) - r; }


float hash31(float3 p) {
  p = frac(p * 0.3183099 + float3(0.11, 0.37, 0.73));
  p *= 17.0;
  return frac(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float vnoise3(float3 p) {
  float3 i = floor(p);
  float3 f = frac(p);
  f = f * f * (3.0 - 2.0 * f);
  return lerp(
    lerp(lerp(hash31(i), hash31(i + float3(1.0, 0.0, 0.0)), f.x), lerp(hash31(i + float3(0.0, 1.0, 0.0)), hash31(i + float3(1.0, 1.0, 0.0)), f.x), f.y),
    lerp(lerp(hash31(i + float3(0.0, 0.0, 1.0)), hash31(i + float3(1.0, 0.0, 1.0)), f.x), lerp(hash31(i + float3(0.0, 1.0, 1.0)), hash31(i + float3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z);
}

// 丸みのある房が重なる形(谷の鋭いノイズ)
float billow(float3 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 4; i++) {
    v += a * abs(vnoise3(p) * 2.0 - 1.0);
    // 軸をひねって升目の角が出ないようにする
    p = float3(0.8 * p.x - 0.6 * p.y, 0.6 * p.x + 0.8 * p.y, p.z);
    p = float3(p.x, 0.8 * p.y - 0.6 * p.z, 0.6 * p.y + 0.8 * p.z);
    p = p * 2.07 + float3(7.1, 3.3, 5.9);
    a *= 0.5;
  }
  return v;
}

// 煙の塊の濃さ。q は火球の中心からの位置(板の高さを 1 とする)
float densityAt(float3 q, float radius, float age) {
  float n = billow(q / max(radius, 0.05) * 1.9 - float3(0.0, age * 2.2, 0.0));
  float d = length(q * float3(1.0, 1.12, 1.0)) - radius * (0.55 + n * 0.85);
  return smoothstep(0.05, -0.08, d);
}

// 温度の色: 黒 → 赤 → 橙 → 黄白
float3 fireColor(float t) {
  float3 c = lerp(float3(0.02, 0.0, 0.0), float3(0.75, 0.09, 0.01), smoothstep(0.08, 0.35, t));
  c = lerp(c, float3(1.0, 0.42, 0.04), smoothstep(0.35, 0.6, t));
  c = lerp(c, float3(1.0, 0.86, 0.45), smoothstep(0.6, 0.82, t));
  return lerp(c, float3(1.0, 0.98, 0.92), smoothstep(0.85, 1.0, t));
}

// 色(乗算済み)と不透明度を返す。背景は描かない
float4 shade(float2 uv, float ph, float on, float blastSize, float smokeAmt) {
  // 爆発の時間配分: ph 0.08 で閃光、火球は膨らんで冷め、煙が残って消える
  float age = clamp((ph - 0.08) / 0.80, 0.0, 1.0);
  float alive = on * smoothstep(0.06, 0.09, ph) * (1.0 - smoothstep(0.90, 0.99, ph));
  float2 p = (uv - float2(0.5, 0.0)) * float2(1.783, 1.0); // 板の縦横比
  float grow = 1.0 - exp(-age * 7.0);
  float radius = blastSize * (0.05 + 0.25 * grow + 0.05 * age);
  float3 center = float3(0.0, 0.30 + age * 0.30, 0.0);
  float fade = 1.0 - smoothstep(0.55, 1.0, age);
  float thick = lerp(1.0, smokeAmt, smoothstep(0.25, 0.65, age));

  float3 col = float3(0.0, 0.0, 0.0);
  float alpha = 0.0;
  if (alive > 0.001 && length(p - center.xy) < radius * 1.5) {
    float depth = radius * 1.4;
    float dz = depth * 2.0 / 34.0;
    for (int i = 0; i < 34; i++) {
      float3 q = float3(p - center.xy, depth - (float(i) + 0.5) * dz);
      float den = densityAt(q, radius, age) * alive * fade * thick;
      if (den < 0.01) continue;
      float a = 1.0 - exp(-den * dz * 26.0);
      // 熱: 中心と雑音の谷ほど熱く、時間で冷める
      float core = 1.0 - clamp(length(q) / radius, 0.0, 1.0);
      float vein = billow(q / max(radius, 0.05) * 3.4 + float3(0.0, -age * 3.0, 4.0));
      float temp = clamp((core * 1.25 + vein * 0.85) * (1.0 - smoothstep(0.02, 0.75, age) * 0.92) + (1.0 - age) * 0.12, 0.0, 1.0);
      // 上からの光で煙の陰影を作る
      float lit = clamp((den - densityAt(q + float3(-0.05, 0.07, 0.03), radius, age) * alive * fade * thick) * 1.2 + 0.35, 0.0, 1.0);
      float3 smoke = lerp(float3(0.035, 0.03, 0.03), float3(0.23, 0.205, 0.19), lit);
      smoke += float3(0.5, 0.17, 0.03) * core * (1.0 - age);
      float3 sample3 = lerp(smoke, fireColor(temp) * 2.1, smoothstep(0.18, 0.42, temp));
      col += (1.0 - alpha) * a * sample3;
      alpha += (1.0 - alpha) * a;
      if (alpha > 0.97) break;
    }
  }
  // 地面を走る衝撃波の輪
  float waveR = age * 0.95;
  float wave = exp(-abs(length((p - float2(0.0, 0.2)) * float2(1.0, 4.2)) - waveR) * 30.0) * pow(1.0 - age, 2.0) * alive;
  col += float3(0.9, 0.8, 0.66) * wave * 0.55;
  // 尾を引いて飛ぶ破片
  for (int i = 0; i < 26; i++) {
    float fi = float(i) + 1.0;
    float a = hash21(float2(fi * 3.1, 9.0)) * TAU;
    float speed = 0.35 + 0.55 * hash21(float2(fi * 5.7, 4.0));
    float2 head = float2(0.0, 0.30) + float2(cos(a) * speed * age * 1.1, sin(a) * speed * age * 0.85 + age * 0.25 - age * age * 0.55);
    float2 vel = float2(cos(a) * speed * 1.1, sin(a) * speed * 0.85 + 0.25 - age * 1.1);
    float len = 0.02 + 0.07 * (1.0 - age);
    float d = capsule(p, head, head - normalize(vel) * len, 0.0008);
    float glow = exp(-max(d, 0.0) * 260.0) * alive * pow(1.0 - age, 1.4) * step(0.04, age);
    col += float3(1.0, 0.55, 0.18) * glow * 1.5;
  }
  // 閃光: 最初の一瞬だけ白く飛ぶ
  float flash = exp(-abs(ph - 0.085) * 60.0) * on * exp(-length(p - float2(0.0, 0.32)) * 3.5);
  col += float3(1.0, 0.95, 0.85) * flash * 2.2;
  return float4(col, alpha);
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float4 c = shade(i.uv, ph, On, BlastSize, SmokeAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    return float4(lerp(c.rgb, FogColor * c.a, fog * 0.35), c.a); // 乗算済みアルファで合成する
}
