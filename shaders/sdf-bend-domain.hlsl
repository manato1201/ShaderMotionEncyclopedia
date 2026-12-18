// 形を弧に沿って曲げる（ドメインベンド）(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 座標ごと弧に沿って回すドメインベンドで、断面を保ったまま形を曲げる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「橋が断面を保ったまま弧に沿ってしなる」、On = 0 が「まっすぐなままになる」。
// 近似の明記: ベンドは距離を歪めるため、距離場の値は近似になる(描画の輪郭として使う最小形)。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 橋が断面を保ったまま弧に沿ってしなる / 0 = まっすぐなままになる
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
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float k = lerp(0.0, 0.85, on) * (0.55 + 0.45 * tri);
    float2 q = p;
    if (abs(k) > 0.001) {
      float ang = k * p.x;
      float c = cos(ang);
      float s = sin(ang);
      float2 r = float2(p.x, p.y - 1.0 / k);
      q = float2(c * r.x - s * r.y, s * r.x + c * r.y);
      q.y += 1.0 / k;
      q.x = p.x;
    }
    float deck = abs(q.y - 0.02) - 0.055;
    float arch = abs(length(q - float2(0.0, -0.55)) - 0.62) - 0.035;
    float pillar = min(abs(q.x + 0.42) - 0.035, abs(q.x - 0.42) - 0.035);
    pillar = max(pillar, abs(q.y + 0.22) - 0.24);
    float d = min(deck, min(arch, pillar));
    d = max(d, abs(q.x) - 0.78);
    float3 col = lerp(float3(0.55, 0.68, 0.85), float3(0.85, 0.90, 0.96), uv.y);
    col = lerp(col, float3(0.25, 0.45, 0.62), step(uv.y, 0.16));
    float stripe = 0.85 + 0.15 * sin(q.x * 40.0);
    col = lerp(col, float3(0.62, 0.34, 0.26) * stripe, smoothstep(0.010, -0.010, d));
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
