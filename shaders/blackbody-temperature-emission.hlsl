// 熱した金属の温度色(黒体放射)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 温度から黒体放射の色(プランク軌跡の近似)と T^4 に比例する明るさを決める。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「温度だけで色と明るさが決まり、白熱から赤熱へ移る」、On = 0 が「温度によらず一定の橙色に光る」。
// 近似の明記: プランク分布の積分ではなく、色温度からRGBへの経験的近似式を使う。明るさはシュテファン・ボルツマンの T^4 比例だけを取り出す。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 温度だけで色と明るさが決まり、白熱から赤熱へ移る / 0 = 温度によらず一定の橙色に光る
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
float3 kelvinColor(float temp) {
  float t = temp / 100.0;
  float r = t <= 66.0 ? 1.0 : clamp(1.2929 * pow(t - 60.0, -0.1332), 0.0, 1.0);
  float g = t <= 66.0 ? clamp((0.3901 * log(max(t, 1.0)) - 0.6318), 0.0, 1.0)
                      : clamp(1.1299 * pow(t - 60.0, -0.0755), 0.0, 1.0);
  float b = t >= 66.0 ? 1.0 : (t <= 19.0 ? 0.0 : clamp(0.5432 * log(max(t - 10.0, 1.0)) - 1.1962, 0.0, 1.0));
  return float3(r, g, b);
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float temp = lerp(900.0, 3200.0, clamp(uv.x * 0.75 + tri * 0.45 - 0.1, 0.0, 1.0));
    float3 bb = kelvinColor(temp);
    float intensity = pow(temp / 3200.0, 4.0);
    float bar = smoothstep(0.02, -0.02, abs(p.y) - 0.13);
    float3 col = float3(0.03, 0.03, 0.04) + float3(0.05, 0.04, 0.04) * uv.y;
    float3 emit = lerp(float3(0.85, 0.42, 0.12) * 0.55, bb * (0.06 + intensity * 1.5), on);
    col = lerp(col, emit, bar);
    col += emit * exp(-abs(p.y) * 5.0) * 0.35;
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
