// 着地の衝撃吸収(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 高さ1.56の台から落ち、膝を最大118°まで曲げて沈み込む吸収と、脚を伸ばした硬い着地を比べる。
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
  float2 p = (uv - float2(0.52, 0.14)) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.16, 0.20, 0.28), float3(0.36, 0.44, 0.56), uv.y);
  float platform = sdBox2(p - float2(-0.55, 0.62), float2(0.34, 0.62));
  float3 col = lerp(bg, float3(0.55, 0.45, 0.32), smoothstep(0.006, -0.006, platform));
  float u = frac(ph * 2.0);
  float footY; float crouch;
  if (u < 0.38) {
    float k = u / 0.38;
    footY = lerp(1.24, 0.0, k * k);
    crouch = 0.0;
  } else if (u < 0.72) {
    float k = (u - 0.38) / 0.34;
    footY = 0.0;
    float absorb = sin(k * 3.14159);
    crouch = lerp(absorb * 0.12, absorb, on);
  } else {
    float k = (u - 0.72) / 0.28;
    footY = lerp(0.0, 1.24, k) + sin(k * 3.14159) * 0.35;
    crouch = (1.0 - k) * 0.3 * on;
  }
  float kneeDeg = crouch * 118.0;
  float2 foot = float2(0.05, footY);
  float2 hip = foot + float2(-crouch * 0.22, 0.78 - crouch * 0.34);
  float2 knee = (hip + foot) * 0.5 + float2(0.08 + crouch * 0.30, 0.0);
  float legs = min(sdSeg(p, hip, knee), sdSeg(p, knee, foot)) - 0.055;
  float2 shoulder = hip + float2(crouch * 0.18, 0.44);
  float torso = sdSeg(p, hip, shoulder) - 0.105;
  float arms = sdSeg(p, shoulder, shoulder + float2(0.30, -0.10 + crouch * 0.25)) - 0.045;
  col = lerp(col, float3(0.20, 0.24, 0.34), smoothstep(0.008, -0.008, legs));
  col = lerp(col, float3(0.85, 0.45, 0.25), smoothstep(0.008, -0.008, min(torso, arms)));
  col = lerp(col, float3(0.92, 0.72, 0.55), smoothstep(0.006, -0.006, length(p - (shoulder + float2(0.03, 0.20))) - 0.11));
  return col;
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
