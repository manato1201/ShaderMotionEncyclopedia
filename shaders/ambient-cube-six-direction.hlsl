// 六方向の環境光(アンビエントキューブ)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 法線の成分の二乗を重みに±X・±Y・±Z六色を混ぜるアンビエントキューブを、回る球面の法線で評価する。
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
  float3 bg = lerp(float3(0.36, 0.30, 0.24), float3(0.62, 0.68, 0.74), uv.y);
  float r2 = dot(p, p) / 0.16;
  if (r2 > 1.0) return bg;
  float3 n = float3(p.x / 0.4, p.y / 0.4, sqrt(max(1.0 - r2, 0.0)));
  float a = ph * TAU; float ca = cos(a); float sa = sin(a);
  n = float3(ca * n.x + sa * n.z, n.y, -sa * n.x + ca * n.z);
  float3 w = n * n;
  float3 six = float3(0.37, 0.62, 0.85) * max(n.x, 0.0) * w.x
           + float3(0.88, 0.54, 0.30) * max(-n.x, 0.0) * w.x
           + float3(0.74, 0.85, 0.96) * max(n.y, 0.0) * w.y
           + float3(0.48, 0.32, 0.21) * max(-n.y, 0.0) * w.y
           + float3(0.95, 0.85, 0.66) * max(n.z, 0.0) * w.z
           + float3(0.24, 0.31, 0.43) * max(-n.z, 0.0) * w.z;
  six = six / max(w.x + w.y + w.z, 0.0001);
  float3 hemi = lerp(float3(0.48, 0.32, 0.21), float3(0.74, 0.85, 0.96), n.y * 0.5 + 0.5);
  float3 amb = lerp(hemi, six, on);
  float dif = max(dot(normalize(float3(p.x / 0.4, p.y / 0.4, sqrt(max(1.0 - r2, 0.0)))), normalize(float3(-0.45, 0.8, 0.55))), 0.0);
  return float3(0.91, 0.89, 0.85) * (amb * 1.18 + float3(1.0, 0.96, 0.9) * dif * 0.32);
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
