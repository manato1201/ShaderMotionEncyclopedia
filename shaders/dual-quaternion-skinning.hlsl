// ねじれた腕の太さを保つ(DQスキニング)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 2ボーンの重みブレンドで、回転として補間するDQと行列平均(LBS)の断面の潰れを比べる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「DQではねじっても断面の太さが保たれる」、On = 0 が「LBSでは関節部がキャンディ包みのように潰れる」。
// 近似の明記: 頂点ごとのDQブレンドそのものではなく、重み w とねじれ角からLBSの断面縮小率 sqrt(1-2w(1-w)(1-cosθ)) を解析的に求める最小形。DQ側は回転補間なので半径が保たれる。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = DQではねじっても断面の太さが保たれる / 0 = LBSでは関節部がキャンディ包みのように潰れる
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
    float twist = radians(160.0) * tri;
    float w = smoothstep(-0.25, 0.25, p.x);
    float lbsScale = sqrt(max(1.0 - 2.0 * w * (1.0 - w) * (1.0 - cos(twist)), 0.02));
    float radius = 0.20 * lerp(lbsScale, 1.0, on);
    float arm = smoothstep(0.01, -0.01, abs(p.y) - radius) * step(abs(p.x), 0.80);
    float ang = twist * w;
    float stripe = 0.5 + 0.5 * sin((p.y / max(radius, 0.02)) * 3.0 + ang * 2.0 + p.x * 4.0);
    float3 col = lerp(float3(0.12, 0.13, 0.17), float3(0.22, 0.24, 0.30), uv.y);
    float3 sleeve = lerp(float3(0.25, 0.45, 0.70), float3(0.85, 0.55, 0.30), stripe);
    col = lerp(col, sleeve, arm);
    col = lerp(col, float3(0.95, 0.90, 0.80), smoothstep(0.006, 0.002, abs(p.x)) * arm);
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
