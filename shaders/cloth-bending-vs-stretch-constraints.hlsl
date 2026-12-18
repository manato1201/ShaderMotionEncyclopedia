// 垂れる布の曲げ拘束(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 曲げ拘束が折れ目の曲率を抑える様子を、襞の波長と振幅・陰影の滑らかさで表す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「曲げ拘束で折れ目がなめらかになり自然に垂れる」、On = 0 が「曲げ拘束なしで鋭い折れ目が立つ」。
// 近似の明記: 布シミュレーションの拘束解法ではなく、曲げ拘束の有無で変わる襞の波長・振幅・曲率の見た目を解析的に表す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 曲げ拘束で折れ目がなめらかになり自然に垂れる / 0 = 曲げ拘束なしで鋭い折れ目が立つ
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
    float sway = 0.05 * sin(ph * TAU);
    float x = p.x + sway * (0.5 - uv.y);
    float waveOn = sin(x * 9.0 + 0.6 * sin(uv.y * 3.0));
    float waveOff = sin(x * 17.0) * 0.7 + 0.45 * sin(x * 31.0 + 1.7);
    float fold = lerp(waveOff, waveOn, on);
    float deriv = lerp(17.0 * cos(x * 17.0) + 14.0 * cos(x * 31.0 + 1.7), 9.0 * cos(x * 9.0 + 0.6 * sin(uv.y * 3.0)), on);
    float amp = lerp(0.24, 0.17, on);
    float shade = clamp(0.55 + deriv * amp * 0.16, 0.05, 1.15);
    float hem = 0.10 + fold * amp * 0.35;
    float cloth = step(hem, uv.y) * step(abs(p.x), 0.72);
    float3 col = lerp(float3(0.13, 0.12, 0.14), float3(0.24, 0.20, 0.18), uv.y);
    float3 clothCol = float3(0.62, 0.30, 0.34) * shade;
    clothCol *= 0.85 + 0.15 * sin(uv.y * 60.0);
    col = lerp(col, clothCol, cloth);
    col = lerp(col, float3(0.35, 0.28, 0.20), smoothstep(0.012, 0.006, abs(uv.y - 0.94)));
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
