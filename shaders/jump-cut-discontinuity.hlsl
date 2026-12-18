// ジャンプカット（同じ構図で時間を跳ばす）(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 同じ構図のまま姿勢の位相を離散ステップに量子化し、時間を跳ばす。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「姿勢だけが跳んで時間の経過が伝わる」、On = 0 が「姿勢が連続に変わる通常の動きになる」。
// 近似の明記: 人物の造形ではなく、固定構図の中で姿勢位相だけを量子化する最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 姿勢だけが跳んで時間の経過が伝わる / 0 = 姿勢が連続に変わる通常の動きになる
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
    float pose = lerp(ph, floor(ph * 4.0) / 4.0 + 0.125, on);
    float lean = sin(pose * TAU) * 0.16;
    float armAng = -0.5 + pose * 1.8;
    float3 col = lerp(float3(0.72, 0.70, 0.66), float3(0.84, 0.82, 0.78), uv.y);
    col = lerp(col, float3(0.45, 0.40, 0.36), step(uv.y, 0.18));
    col = lerp(col, float3(0.60, 0.66, 0.72), smoothstep(0.01, -0.01, abs(p.x - 0.48) - 0.20) * step(0.45, uv.y) * step(uv.y, 0.88));
    float2 hip = float2(lean * 0.4, -0.10);
    float2 shoulder = hip + float2(lean, 0.34);
    float body = segd(p, hip, shoulder);
    col = lerp(col, float3(0.24, 0.32, 0.52), smoothstep(0.085, 0.075, body));
    float2 hand = shoulder + float2(sin(armAng) * 0.30, -cos(armAng) * 0.30);
    col = lerp(col, float3(0.24, 0.32, 0.52), smoothstep(0.045, 0.038, segd(p, shoulder, hand)));
    col = lerp(col, float3(0.96, 0.80, 0.66), smoothstep(0.105, 0.095, length(p - (shoulder + float2(lean * 0.5, 0.16)))));
    col = lerp(col, float3(0.20, 0.22, 0.28), smoothstep(0.055, 0.047, segd(p, hip, hip + float2(-0.10 + pose * 0.12, -0.34))));
    col = lerp(col, float3(0.20, 0.22, 0.28), smoothstep(0.055, 0.047, segd(p, hip, hip + float2(0.14 - pose * 0.10, -0.34))));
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
