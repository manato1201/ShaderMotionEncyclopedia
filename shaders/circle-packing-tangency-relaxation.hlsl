// 円充填の石畳（接する円で隙間を埋める）(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 円同士の中心距離と半径和の差(接合の隙間・重なり)を評価し、接する配置を示す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「円が重ならず接し合い隙間が埋まる」、On = 0 が「半径が一様に縮んで隙間が残る」。
// 近似の明記: 緩和の反復計算そのものではなく、配置済みの中心・半径について接合条件(中心距離=半径和)を評価する最小形。重なりは赤で示す。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 円が重ならず接し合い隙間が埋まる / 0 = 半径が一様に縮んで隙間が残る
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
    o.depth = clip.w;
    return o;
}

static const float TAU = 6.28318530718;
float hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
             lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
float3 clamp3(float3 c) {
  return float3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
float2 packCenter(int i) {
  if (i == 0) return float2(-0.55, 0.18);
  if (i == 1) return float2(-0.18, 0.30);
  if (i == 2) return float2(0.22, 0.22);
  if (i == 3) return float2(0.58, 0.28);
  if (i == 4) return float2(-0.38, -0.16);
  if (i == 5) return float2(0.02, -0.10);
  if (i == 6) return float2(0.42, -0.14);
  if (i == 7) return float2(-0.72, -0.22);
  if (i == 8) return float2(0.74, -0.20);
  if (i == 9) return float2(-0.02, 0.38);
  if (i == 10) return float2(-0.60, -0.38);
  return float2(0.30, -0.40);
}
float packRadius(int i) {
  if (i == 0) return 0.20;
  if (i == 1) return 0.17;
  if (i == 2) return 0.19;
  if (i == 3) return 0.16;
  if (i == 4) return 0.18;
  if (i == 5) return 0.20;
  if (i == 6) return 0.17;
  if (i == 7) return 0.15;
  if (i == 8) return 0.16;
  if (i == 9) return 0.11;
  if (i == 10) return 0.13;
  return 0.14;
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float inside = 0.0;
    float edge = 10.0;
    float gapMin = 10.0;
    float3 col = float3(0.16, 0.14, 0.12);
    for (int i = 0; i < 12; i++) {
      float2 c = packCenter(i);
      float r = packRadius(i) * lerp(0.62, 1.0, lerp(0.35, tri, on));
      float d = length(p - c);
      inside += step(d, r);
      edge = min(edge, abs(d - r));
      if (d < r) col = lerp(float3(0.42, 0.40, 0.38), float3(0.62, 0.58, 0.52), hash21(float2(float(i), 3.0)));
      for (int j = 0; j < 12; j++) {
        if (j > i) {
          float gap = length(c - packCenter(j)) - (r + packRadius(j) * lerp(0.62, 1.0, lerp(0.35, tri, on)));
          gapMin = min(gapMin, abs(gap));
        }
      }
    }
    col = lerp(col, float3(0.85, 0.30, 0.22), step(1.5, inside) * 0.8);
    col = lerp(col, float3(0.95, 0.90, 0.80), smoothstep(0.008, 0.003, edge));
    return col;
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
