// 関節補正ブレンドシェイプ(肘と肩の膨らみ)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 肩と肘の補正量の合計に上限を設け、膨らみすぎを防ぐ。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「合計に上限があり自然な力こぶになる」、On = 0 が「単純加算で上腕が不自然に太くなる」。
// 近似の明記: 補正形状の頂点変位ではなく、重みの合計と上限 min(raw,1)×0.28 が膨らみ量を決める関係を腕の太さで示す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 合計に上限があり自然な力こぶになる / 0 = 単純加算で上腕が不自然に太くなる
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
    float shoulderW = 0.85 * tri;
    float elbowW = 0.80 * smoothstep(0.15, 0.85, tri);
    float raw = shoulderW + elbowW;
    float bulge = lerp(raw, min(raw, 1.0), on) * 0.28;
    float profile = exp(-pow((p.x + 0.05) * 2.4, 2.0));
    float radius = 0.13 + bulge * profile * 0.55;
    float arm = smoothstep(0.01, -0.01, abs(p.y - 0.05 * sin(p.x * 2.0)) - radius) * step(abs(p.x), 0.78);
    float3 col = lerp(float3(0.14, 0.15, 0.19), float3(0.26, 0.27, 0.33), uv.y);
    float3 skin = float3(0.94, 0.76, 0.60) * (0.75 + 0.35 * clamp(1.0 - abs(p.y) / max(radius, 0.02), 0.0, 1.0));
    col = lerp(col, skin, arm);
    float barW = clamp(raw, 0.0, 1.65) / 1.65;
    float bar = step(uv.y, 0.10) * step(0.05, uv.y) * step(uv.x, 0.08 + barW * 0.84);
    col = lerp(col, float3(0.95, 0.55, 0.30), bar);
    float capMark = smoothstep(0.004, 0.001, abs(uv.x - (0.08 + 0.84 / 1.65))) * step(uv.y, 0.13) * on;
    col = lerp(col, float3(0.95, 0.92, 0.85), capMark);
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
