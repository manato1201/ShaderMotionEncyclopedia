// 中心だけ時間が遅い(時間膨張)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 場所ごとの時間倍率を位相の歪みとして掛け、中心だけ動きと時計を遅らせる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「球の内側だけボールと時計がゆっくり進む」、On = 0 が「どこでも同じ速さで進む」。
// 近似の明記: 倍率を積分するとループ両端で位相が跳ぶため、最小形では位相を歪める形(微分が局所倍率になる近似)で表し、中心で倍率約0.16になる。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 球の内側だけボールと時計がゆっくり進む / 0 = どこでも同じ速さで進む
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
    float2 center = float2(0.0, 0.02);
    float field = exp(-pow(length(p - center) / 0.42, 2.0));
    float rate = lerp(1.0, 1.0 - 0.84 * field, on);
    float3 col = lerp(float3(0.07, 0.08, 0.13), float3(0.14, 0.16, 0.24), uv.y);
    float warped = ph - 0.134 * sin(ph * TAU) * (1.0 - rate);
    float ballAng = warped * TAU * 2.0;
    float2 ball = center + float2(cos(ballAng) * 0.62, sin(ballAng) * 0.30);
    float ballField = exp(-pow(length(ball - center) / 0.42, 2.0));
    col += float3(0.35, 0.75, 1.0) * exp(-abs(length(p - center) - 0.42) * 30.0) * 0.7 * on;
    col = lerp(col, float3(0.95, 0.62, 0.28), smoothstep(0.075, 0.066, length(p - ball)));
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float2 clockC = float2(-0.62 + fi * 0.62, -0.34);
      float f2 = exp(-pow(length(clockC - center) / 0.42, 2.0));
      float w2 = ph - 0.134 * sin(ph * TAU) * 0.84 * f2 * on;
      float2 hand = clockC + float2(sin(w2 * TAU * 2.0), cos(w2 * TAU * 2.0)) * 0.085;
      col = lerp(col, float3(0.92, 0.92, 0.90), smoothstep(0.105, 0.098, length(p - clockC)));
      col = lerp(col, float3(0.12, 0.12, 0.14), smoothstep(0.012, 0.007, segd(p, clockC, hand)));
    }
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
