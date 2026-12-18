// 三分割構図(交点に主役を置く)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 主役を三分割の交点に置き地平線を下1/3に合わせる構図。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「灯台が左1/3の交点に立ち空と海が広がる」、On = 0 が「主役も地平線も中央で窮屈になる」。
// 近似の明記: 構図を示す模式図。交点と地平線の位置関係が芯。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 灯台が左1/3の交点に立ち空と海が広がる / 0 = 主役も地平線も中央で窮屈になる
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
    float horizon = lerp(0.50, 1.0 / 3.0, on);
    float towerX = lerp(0.0, -0.30, on);
    float3 sky = lerp(float3(0.98, 0.72, 0.45), float3(0.45, 0.65, 0.90), clamp((uv.y - horizon) * 1.6, 0.0, 1.0));
    float3 sea = lerp(float3(0.16, 0.38, 0.58), float3(0.35, 0.58, 0.78), uv.y / max(horizon, 0.01));
    sea *= 0.92 + 0.08 * sin(p.x * 34.0 + p.y * 60.0 - ph * TAU * 2.0);
    float3 col = lerp(sea, sky, step(horizon, uv.y));
    float tower = smoothstep(0.008, -0.008, abs(p.x - towerX) - lerp(0.045, 0.030, clamp((uv.y - horizon) * 2.2, 0.0, 1.0)))
      * step(horizon, uv.y) * step(uv.y, horizon + 0.34);
    float stripe = step(0.5, frac((uv.y - horizon) * 9.0));
    col = lerp(col, lerp(float3(0.92, 0.90, 0.86), float3(0.80, 0.28, 0.24), stripe), tower);
    float2 lamp = float2(towerX, (horizon + 0.36 - 0.5));
    col += float3(1.0, 0.88, 0.55) * exp(-length(p - lamp) * 12.0) * (0.5 + 0.5 * sin(ph * TAU * 2.0));
    float guide = smoothstep(0.0035, 0.001, abs(uv.x - 1.0 / 3.0)) + smoothstep(0.0035, 0.001, abs(uv.x - 2.0 / 3.0))
      + smoothstep(0.0035, 0.001, abs(uv.y - 1.0 / 3.0)) + smoothstep(0.0035, 0.001, abs(uv.y - 2.0 / 3.0));
    col = lerp(col, float3(1.0, 1.0, 1.0), clamp(guide, 0.0, 1.0) * 0.28 * on);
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
