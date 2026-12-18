// リトポロジー(四角形エッジフロー)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 頭の輪郭の中で、流れのない三角形の網と起伏に沿う四角形ループの境目を進める。
// On = 0 が比較の off。時間は位相 ph = frac(Time / Loop) で進む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain
cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float _pad0;
};

static const float TAU = 6.28318530718;
float hash21(float2 p) { p = frac(p * float2(123.34, 345.45)); p += dot(p, p + 34.345); return frac(p.x * p.y); }
float noise2(float2 p) { float2 i = floor(p); float2 f = frac(p); float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x), lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y); }
float fbm2(float2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; } return v; }
float voroEdge(float2 p) { float2 ip = floor(p); float2 fp = frac(p); float f1 = 8.0; float f2 = 8.0;
  for (int j = -1; j <= 1; j++) { for (int i = -1; i <= 1; i++) { float2 g = float2(float(i), float(j));
    float2 o = float2(hash21(ip + g), hash21(ip + g + float2(19.19, 7.7))); float2 r = g + o - fp; float d = dot(r, r);
    if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; } } }
  return sqrt(f2) - sqrt(f1); }
float sdSeg(float2 p, float2 a, float2 b) { float2 pa = p - a; float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0); return length(pa - ba * h); }
float sdBox2(float2 p, float2 b) { float2 d = abs(p) - b; return length(max(d, float2(0.0, 0.0))) + min(max(d.x, d.y), 0.0); }

float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.16, 0.18, 0.24), float3(0.32, 0.36, 0.44), uv.y);
  float head = length(p * float2(1.18, 0.95)) - 0.40;
  float3 skin = float3(0.78, 0.68, 0.60);
  float3 col = lerp(bg, skin, smoothstep(0.01, -0.01, head));
  float boundary = lerp(-0.55, 0.55, frac(ph * 1.0)) ;
  float useQuad = smoothstep(boundary - 0.02, boundary + 0.02, p.x) * on;
  float2 tri = float2(p.x + p.y * 0.7, p.y - p.x * 0.4) * 16.0;
  float triLine = smoothstep(0.06, 0.0, min(abs(frac(tri.x) - 0.5), abs(frac(tri.y) - 0.5)) - 0.40);
  float r = length(p * float2(1.18, 0.95));
  float a = atan2(p.y, p.x);
  float ringLine = smoothstep(0.05, 0.0, abs(frac(r * 13.0) - 0.5) - 0.42);
  float spokeLine = smoothstep(0.05, 0.0, abs(frac(a / TAU * 24.0) - 0.5) - 0.42);
  float quadLine = max(ringLine, spokeLine);
  float lineAmt = lerp(triLine, quadLine, useQuad);
  float inside = smoothstep(0.0, -0.02, head);
  return lerp(col, float3(0.10, 0.14, 0.22), lineAmt * inside * 0.85);
}
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn v)
{
    VSOut o;
    o.pos = mul(ViewProj, mul(World, float4(v.pos, 1.0)));
    o.uv = v.uv;
    return o;
}
float4 PSMain(VSOut v) : SV_Target
{
    float ph = frac(Time / Loop);
    return float4(shade(v.uv, ph, On), 1.0);
}
