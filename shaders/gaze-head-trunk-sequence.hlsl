// 振り向きの順序(視線→頭→体幹)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 視線・頭・体幹の順に遅延と振幅を分けて回し、振り向きの順序を作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「視線が先に動き頭と体幹が遅れてついてくる」、On = 0 が「全身が同時に回る機械的な動きになる」。
// 近似の明記: 骨格アニメーションではなく、部位ごとの遅延量(視線先行・頭・体幹の順)を位相のずれで表す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 視線が先に動き頭と体幹が遅れてついてくる / 0 = 全身が同時に回る機械的な動きになる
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
    float target = lerp(-0.85, 0.85, tri);
    float gaze = lerp(target, lerp(-0.85, 0.85, 1.0 - abs(1.0 - 2.0 * frac(ph + 0.05))), on);
    float head = lerp(target, lerp(-0.85, 0.85, 1.0 - abs(1.0 - 2.0 * frac(ph - 0.045))), on);
    float trunk = lerp(target, lerp(-0.85, 0.85, 1.0 - abs(1.0 - 2.0 * frac(ph - 0.10))), on);
    float3 col = lerp(float3(0.12, 0.13, 0.17), float3(0.24, 0.25, 0.32), uv.y);
    float body = smoothstep(0.02, -0.02, abs(p.x - trunk * 0.16) - 0.30) * step(uv.y, 0.42);
    col = lerp(col, float3(0.30, 0.42, 0.62), body);
    float2 headC = float2(head * 0.22, 0.16);
    float headMask = smoothstep(0.02, -0.02, length((p - headC) * float2(1.15, 1.0)) - 0.20);
    col = lerp(col, float3(0.96, 0.80, 0.66), headMask);
    float2 eyeC = headC + float2(gaze * 0.10, 0.03);
    col = lerp(col, float3(0.10, 0.08, 0.08), smoothstep(0.035, 0.028, length(p - eyeC)));
    float2 gazeEnd = eyeC + float2(sin(gaze) * 0.55, cos(gaze) * 0.10 - 0.02);
    col = lerp(col, float3(1.0, 0.80, 0.35), smoothstep(0.010, 0.005, segd(p, eyeC, gazeEnd)) * 0.8);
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
