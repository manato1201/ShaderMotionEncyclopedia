// 経路スプライン(Catmull-Rom)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 通過点と前後の点から決まる接線でCatmull-Rom補間し、曲線までの距離で描く。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「通過点をすべて通る滑らかな曲線になる」、On = 0 が「点を直線で結ぶ折れ線になる」。
// 近似の明記: 曲線までの距離は40点の標本で近似する。補間式そのものは一様Catmull-Romの標準形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 通過点をすべて通る滑らかな曲線になる / 0 = 点を直線で結ぶ折れ線になる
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
float2 ctrl(int i) {
  if (i <= 0) return float2(-0.78, -0.28);
  if (i == 1) return float2(-0.42, 0.24);
  if (i == 2) return float2(0.02, -0.18);
  if (i == 3) return float2(0.44, 0.30);
  return float2(0.80, -0.05);
}
float2 splinePoint(float t) {
  float seg = clamp(t, 0.0, 0.9999) * 4.0;
  int i = int(floor(seg));
  float u = frac(seg);
  float2 p0 = ctrl(i > 0 ? i - 1 : 0);
  float2 p1 = ctrl(i);
  float2 p2 = ctrl(i + 1);
  float2 p3 = ctrl(i + 2 < 4 ? i + 2 : 4);
  float u2 = u * u;
  float u3 = u2 * u;
  return 0.5 * ((2.0 * p1) + (-p0 + p2) * u
    + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * u2
    + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * u3);
}
float2 linePoint(float t) {
  float seg = clamp(t, 0.0, 0.9999) * 4.0;
  int i = int(floor(seg));
  return lerp(ctrl(i), ctrl(i + 1), frac(seg));
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float dCurve = 10.0;
    float dLine = 10.0;
    for (int i = 0; i < 40; i++) {
      float t = float(i) / 39.0;
      float2 q = splinePoint(t);
      dCurve = min(dCurve, length(p - q));
    }
    for (int iLp = 0; iLp < 4; iLp++) {
      dLine = min(dLine, segd(p, ctrl(iLp), ctrl(iLp + 1)));
    }
    float d = lerp(dLine, dCurve, on);
    float3 col = lerp(float3(0.10, 0.16, 0.12), float3(0.35, 0.48, 0.36), uv.y);
    col = lerp(col, float3(0.98, 0.80, 0.35), smoothstep(0.016, 0.008, d));
    float u = frac(ph);
    float2 head = lerp(linePoint(u), splinePoint(u), on);
    col += float3(1.0, 0.55, 0.25) * exp(-length(p - head) * 18.0);
    for (int iLq = 0; iLq < 5; iLq++) {
      col = lerp(col, float3(0.95, 0.95, 0.92), smoothstep(0.030, 0.024, length(p - ctrl(iLq))));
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
