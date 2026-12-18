// 溶け合うセル模様(スムーズボロノイ)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: セルの距離で重み exp(-kF) を作り、色を滑らかに混ぜるスムーズボロノイ。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「境界が丸みを帯びて溶け合う」、On = 0 が「鋭い境界のセル模様になる」。
// 近似の明記: 距離場の滑らかな最小値そのものではなく、距離による重み付け平均で境界を溶かす近似。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 境界が丸みを帯びて溶け合う / 0 = 鋭い境界のセル模様になる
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
    float2 gp = p * 3.2 + float2(0.0, ph * 0.5);
    float2 cell = floor(gp);
    float best = 10.0;
    float3 hardCol = float3(0.0, 0.0, 0.0);
    float3 sumCol = float3(0.0, 0.0, 0.0);
    float sumW = 0.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        float2 c = cell + float2(float(i), float(j));
        float2 seed = c + float2(hash21(c), hash21(c + 23.0));
        float d = length(gp - seed);
        float3 tint = lerp(float3(0.30, 0.55, 0.75), float3(0.92, 0.68, 0.38), hash21(c + 5.0));
        float w = exp(-7.0 * d);
        sumCol += tint * w;
        sumW += w;
        if (d < best) { best = d; hardCol = tint; }
      }
    }
    float3 col = lerp(hardCol, sumCol / sumW, on);
    col *= 0.82 + 0.18 * uv.y;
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
