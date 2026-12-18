// ボロノイ破砕(石像が割れる)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 種点に最も近い領域で切り分けるボロノイセルを破片とし、衝撃で飛び散らせる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「セルごとに割れて破片が飛び散る」、On = 0 が「割れずに一体のままになる」。
// 近似の明記: 立体の切断ではなく、断面(2D)のボロノイセルで破片の切り分けを示す最小形。種点は事前に置いた例。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = セルごとに割れて破片が飛び散る / 0 = 割れずに一体のままになる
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
float2 seedPoint(int i) {
  float fi = float(i);
  float a = fi * 2.39996;
  float r = 0.10 + 0.34 * sqrt(fi / 17.0);
  return float2(cos(a) * r * 0.78, sin(a) * r);
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float impact = smoothstep(0.35, 0.75, tri);
    float2 q = p;
    float f1 = 10.0;
    float f2 = 10.0;
    float id = 0.0;
    float2 seedNear = float2(0.0, 0.0);
    for (int i = 0; i < 18; i++) {
      float2 seed = seedPoint(i);
      float2 displaced = seed + normalize(seed - float2(0.1, 0.05) + float2(0.01, 0.0)) * impact * 0.22 * on;
      float d = length(q - displaced);
      if (d < f1) { f2 = f1; f1 = d; id = float(i); seedNear = displaced; }
      else if (d < f2) { f2 = d; }
    }
    float crack = smoothstep(0.030, 0.006, f2 - f1);
    float statue = smoothstep(0.02, -0.02, length(p * float2(1.35, 1.0)) - 0.46 + impact * 0.10 * on);
    float3 stone = lerp(float3(0.52, 0.50, 0.48), float3(0.72, 0.70, 0.66), hash21(float2(id, 6.0)));
    stone *= 0.8 + 0.35 * clamp(1.0 - f1 * 2.2, 0.0, 1.0);
    float3 col = lerp(float3(0.42, 0.55, 0.72), float3(0.76, 0.84, 0.92), uv.y);
    col = lerp(col, stone, statue);
    col = lerp(col, float3(0.12, 0.11, 0.10), crack * statue * lerp(0.25, 1.0, impact * on + 0.2));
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
