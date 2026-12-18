// UV島の詰め込み配置(パッキング)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: UV島を回転・配置してテクスチャ領域の空きを減らし、使用率を上げる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「島が詰まって使用率が高く鮮明になる」、On = 0 が「空きが多く解像度が無駄になる」。
// 近似の明記: 詰め込み探索(パッキングの最適化)そのものではなく、配置前後の島の矩形と使用率の違いを示す最小形。配置は事前に決めた例。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 島が詰まって使用率が高く鮮明になる / 0 = 空きが多く解像度が無駄になる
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
float4 islandRect(int i, float isPacked) {
  if (isPacked > 0.5) {
    if (i == 0) return float4(0.02, 0.55, 0.44, 0.43);
    if (i == 1) return float4(0.48, 0.62, 0.30, 0.36);
    if (i == 2) return float4(0.80, 0.55, 0.18, 0.43);
    if (i == 3) return float4(0.02, 0.08, 0.34, 0.44);
    if (i == 4) return float4(0.38, 0.08, 0.28, 0.50);
    if (i == 5) return float4(0.68, 0.20, 0.30, 0.32);
    if (i == 6) return float4(0.68, 0.04, 0.14, 0.14);
    return float4(0.84, 0.04, 0.14, 0.14);
  }
  if (i == 0) return float4(0.04, 0.66, 0.22, 0.22);
  if (i == 1) return float4(0.62, 0.70, 0.16, 0.18);
  if (i == 2) return float4(0.36, 0.58, 0.10, 0.22);
  if (i == 3) return float4(0.06, 0.14, 0.18, 0.22);
  if (i == 4) return float4(0.44, 0.10, 0.15, 0.26);
  if (i == 5) return float4(0.74, 0.24, 0.16, 0.16);
  if (i == 6) return float4(0.28, 0.34, 0.08, 0.08);
  return float4(0.86, 0.52, 0.08, 0.08);
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float3 col = float3(0.10, 0.11, 0.14);
    float usage = 0.0;
    for (int i = 0; i < 8; i++) {
      float4 packedRect = islandRect(i, 1.0);
      float4 loose = islandRect(i, 0.0);
      float4 r = lerp(loose, packedRect, on);
      float2 local = float2((uv.x - r.x) / r.z, (uv.y - r.y) / r.w);
      float inside = step(0.0, local.x) * step(local.x, 1.0) * step(0.0, local.y) * step(local.y, 1.0);
      float checker = step(0.5, frac(local.x * 6.0 + local.y * 6.0));
      float3 tint = lerp(float3(0.35, 0.55, 0.80), float3(0.92, 0.68, 0.38), hash21(float2(float(i), 9.0)));
      col = lerp(col, tint * (0.65 + 0.35 * checker), inside);
      usage += r.z * r.w;
    }
    float border = smoothstep(0.006, 0.002, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
    col = lerp(col, float3(0.95, 0.92, 0.85), border);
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
