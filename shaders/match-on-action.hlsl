// 動作の途中で切ってつなぐ(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 動作の位相を保ったまま背景だけを切り替え、継ぎ目を気づかれにくくする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「跳躍の途中で画が変わっても動作が続いて見える」、On = 0 が「着地して止まってから切り替わり継ぎ目が目立つ」。
// 近似の明記: 人物は模式図。芯は、切り替え時刻でも位置と速度(放物線の位相)を連続に保つこと。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = 跳躍の途中で画が変わっても動作が続いて見える / 0 = 着地して止まってから切り替わり継ぎ目が目立つ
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
    float jumpPh = lerp(frac(ph * 2.0), frac(ph), on);
    float x = lerp(-0.62, 0.62, frac(ph));
    float y = -0.22 + 0.62 * 4.0 * jumpPh * (1.0 - jumpPh) * step(jumpPh, 0.85);
    float cut = step(0.5, ph);
    float3 indoor = lerp(float3(0.62, 0.55, 0.46), float3(0.78, 0.72, 0.62), uv.y);
    float3 rooftop = lerp(float3(0.45, 0.62, 0.85), float3(0.78, 0.86, 0.95), uv.y);
    float3 col = lerp(indoor, rooftop, cut);
    col = lerp(col, float3(0.36, 0.34, 0.32), step(uv.y, 0.20));
    float2 hip = float2(x, y);
    float2 shoulder = hip + float2(0.06, 0.30);
    col = lerp(col, float3(0.22, 0.34, 0.62), smoothstep(0.075, 0.066, segd(p, hip, shoulder)));
    col = lerp(col, float3(0.96, 0.80, 0.66), smoothstep(0.095, 0.086, length(p - (shoulder + float2(0.02, 0.14)))));
    float legSwing = sin(jumpPh * TAU) * 0.18;
    col = lerp(col, float3(0.18, 0.20, 0.28), smoothstep(0.05, 0.042, segd(p, hip, hip + float2(-0.16 + legSwing, -0.30))));
    col = lerp(col, float3(0.18, 0.20, 0.28), smoothstep(0.05, 0.042, segd(p, hip, hip + float2(0.18 - legSwing, -0.26))));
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
