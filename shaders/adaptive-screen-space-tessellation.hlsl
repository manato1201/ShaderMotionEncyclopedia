// 地形の適応テッセレーション（近い所・急な所だけ細かく）(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 画面上の大きさと斜面の急さから分割段数を決め、近い所・急な所だけ格子を細かくする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「近い所・急な所だけ細かく割れる」、On = 0 が「全面が同じ粗さで稜線が角ばる」。
// 近似の明記: 実際のテッセレーション段ではなく、分割段数の決定式と、その密度のワイヤーフレーム表示による最小再現。log2は段数の量子化に使う。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 近い所・急な所だけ細かく割れる / 0 = 全面が同じ粗さで稜線が角ばる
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
    float hgt = 0.55 * exp(-pow((p.x + 0.35) * 1.6, 2.0)) + 0.38 * exp(-pow((p.x - 0.55) * 2.4, 2.0));
    float slope = abs(-1.76 * (p.x + 0.35) * exp(-pow((p.x + 0.35) * 1.6, 2.0))
                      -1.82 * (p.x - 0.55) * exp(-pow((p.x - 0.55) * 2.4, 2.0)));
    float screenSize = lerp(0.35, 1.6, uv.y);
    float factor = screenSize * (0.35 + slope * 1.8);
    float level = clamp(floor(log2(max(factor, 0.001))) + 2.0, 0.0, 3.0);
    float density = lerp(6.0, 6.0 * exp2(level), on);
    float2 g = float2(p.x * density, (p.y + hgt * 0.55) * density * 0.62);
    float2 f = abs(frac(g) - 0.5);
    float wire = smoothstep(0.46, 0.5, max(f.x, f.y));
    float diag = smoothstep(0.47, 0.5, abs(frac(g.x + g.y) - 0.5));
    float land = smoothstep(0.02, -0.02, p.y + 0.28 - hgt * 0.55);
    float3 base = lerp(float3(0.62, 0.74, 0.86), float3(0.30, 0.42, 0.28), land);
    base = lerp(base, float3(0.45, 0.36, 0.26), land * clamp(slope, 0.0, 1.0));
    float3 col = lerp(base, float3(0.08, 0.10, 0.12), max(wire, diag * 0.7) * land);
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
