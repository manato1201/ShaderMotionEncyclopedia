// スピードランプ(見せ場でスロー)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 再生倍率を時間の関数として切り替え、見せ場だけスローにする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「跳ぶ瞬間だけ時間が遅くなり板の回転が見える」、On = 0 が「一定倍率で見せ場が一瞬で過ぎる」。
// 近似の明記: 倍率の積分は解析的に扱いやすい区分線形の歪み時間で近似する。スロー区間の倍率は0.16。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 跳ぶ瞬間だけ時間が遅くなり板の回転が見える / 0 = 一定倍率で見せ場が一瞬で過ぎる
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
float rateAt(float t, float on) {
  float slow = smoothstep(0.38, 0.46, t) * (1.0 - smoothstep(0.58, 0.66, t));
  return lerp(1.0, lerp(1.35, 0.16, slow), on);
}
float warpedTime(float t, float on) {
  float slowAmt = 0.30 * smoothstep(0.38, 0.66, t);
  return clamp(lerp(t, t * 1.18 - slowAmt, on), 0.0, 1.0);
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float rate = rateAt(ph, on);
    float warped = warpedTime(ph, on);
    float3 col = lerp(float3(0.55, 0.70, 0.88), float3(0.85, 0.90, 0.96), uv.y);
    col = lerp(col, float3(0.38, 0.36, 0.34), step(uv.y, 0.20));
    float x = lerp(-0.68, 0.68, warped);
    float jump = 4.0 * clamp((warped - 0.35) / 0.3, 0.0, 1.0) * (1.0 - clamp((warped - 0.35) / 0.3, 0.0, 1.0));
    float2 hip = float2(x, -0.18 + jump * 0.34);
    col = lerp(col, float3(0.22, 0.34, 0.62), smoothstep(0.070, 0.062, segd(p, hip, hip + float2(0.05, 0.30))));
    col = lerp(col, float3(0.96, 0.80, 0.66), smoothstep(0.090, 0.082, length(p - (hip + float2(0.07, 0.44)))));
    float boardAng = warped * TAU * 2.0;
    float2 boardDir = float2(cos(boardAng), sin(boardAng)) * 0.16;
    col = lerp(col, float3(0.85, 0.45, 0.25), smoothstep(0.022, 0.016, segd(p, hip + float2(0.0, -0.16) - boardDir, hip + float2(0.0, -0.16) + boardDir)));
    float graphY = 0.06 + rateAt(uv.x, on) * 0.10;
    col = lerp(col, float3(0.95, 0.80, 0.35), smoothstep(0.008, 0.004, abs(uv.y - graphY)));
    col = lerp(col, float3(0.95, 0.40, 0.30), smoothstep(0.006, 0.002, abs(uv.x - ph)) * step(uv.y, 0.20));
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
