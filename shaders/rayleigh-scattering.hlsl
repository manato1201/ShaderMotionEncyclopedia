// 青空と夕日（レイリー散乱）(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 散乱係数が波長の4乗に反比例することから、太陽高度で空と夕日の色を決める。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「昼は青空、夕方は青を失って赤くなる」、On = 0 が「波長によらない一様な減衰で色が移らない」。
// 近似の明記: 大気の散乱積分ではなく、β∝1/λ^4 と透過率 exp(-β×エアマス) の関係だけを取り出す最小形。expのベクトル演算は成分ごと。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 昼は青空、夕方は青を失って赤くなる / 0 = 波長によらない一様な減衰で色が移らない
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
    float elev = lerp(0.72, -0.12, tri);
    float airMass = 1.0 / max(elev + 0.18, 0.06);
    float3 beta = float3(pow(550.0 / 650.0, 4.0), 1.0, pow(550.0 / 450.0, 4.0)) * 0.55;
    float am = airMass * lerp(0.55, 1.0, on);
    float3 transmittance = float3(exp(-beta.x * am), exp(-beta.y * am), exp(-beta.z * am));
    float flatT = exp(-0.55 * airMass);
    float3 transFlat = float3(flatT, flatT, flatT);
    float3 trans = lerp(transFlat, transmittance, on);
    float3 skyScatter = float3((1.0 - trans.x) * 0.55, (1.0 - trans.y) * 0.68, (1.0 - trans.z) * 1.0);
    float horizon = smoothstep(0.42, 0.30, uv.y);
    float3 sky = lerp(skyScatter * 0.85, trans * float3(1.0, 0.92, 0.80), pow(horizon, 2.0) * 0.7);
    float2 sun = float2(0.35, lerp(0.34, -0.06, tri));
    sky += trans * float3(1.2, 1.05, 0.85) * exp(-length(p - sun) * 7.0);
    float3 sea = sky * float3(0.45, 0.55, 0.70) * (0.85 + 0.15 * sin(p.x * 40.0 + ph * TAU * 2.0));
    float3 col = lerp(sea, sky, step(0.30, uv.y));
    return clamp3(col);
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
