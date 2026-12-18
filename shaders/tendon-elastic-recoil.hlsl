// 腱の反跳ジャンプ(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 深く沈み込んで腱に力を蓄え短い接地から高く跳ねる動きと、浅い沈み込みで低く跳ぶ動きを比べる。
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
  float2 p = (uv - float2(0.46, 0.16)) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.18, 0.22, 0.30), float3(0.38, 0.46, 0.58), uv.y);
  float3 col = lerp(bg, float3(0.45, 0.42, 0.38), smoothstep(0.01, -0.01, p.y));
  float pole = smoothstep(0.008, 0.0, abs(p.x + 0.55) - 0.008);
  float ticks = smoothstep(0.04, 0.0, abs(frac(p.y * 5.0) - 0.5) - 0.44) * smoothstep(0.10, 0.06, abs(p.x + 0.50));
  col = lerp(col, float3(0.85, 0.82, 0.75), max(pole, ticks));
  float u = frac(ph * 2.0);
  float crouchDepth = lerp(0.10, 0.34, on);
  float jumpH = lerp(0.16, 0.52, on);
  float hipY; float crouch;
  if (u < 0.35) {
    float k = u / 0.35;
    crouch = sin(k * 3.14159 * 0.5);
    hipY = 0.62 - crouchDepth * crouch;
  } else if (u < 0.50) {
    float k = (u - 0.35) / 0.15;
    crouch = 1.0 - k;
    hipY = 0.62 - crouchDepth + (crouchDepth + jumpH) * k * k;
  } else if (u < 0.85) {
    float k = (u - 0.50) / 0.35;
    crouch = 0.0;
    hipY = 0.62 + jumpH * (1.0 - pow(2.0 * k - 1.0, 2.0));
  } else {
    float k = (u - 0.85) / 0.15;
    crouch = k * 0.6;
    hipY = 0.62 - crouchDepth * crouch * 0.5;
  }
  float2 hip = float2(0.0, hipY);
  float2 foot = float2(0.02, max(hipY - 0.62, 0.0));
  float2 knee = (hip + foot) * 0.5 + float2(0.06 + crouch * 0.22, 0.0);
  float legs = min(sdSeg(p, hip, knee), sdSeg(p, knee, foot)) - 0.05;
  float2 shoulder = hip + float2(crouch * 0.10, 0.40);
  float torso = sdSeg(p, hip, shoulder) - 0.10;
  float arms = sdSeg(p, shoulder, shoulder + float2(0.26, lerp(-0.25, 0.30, clamp((hipY - 0.5), 0.0, 1.0)))) - 0.042;
  col = lerp(col, float3(0.22, 0.28, 0.42), smoothstep(0.008, -0.008, legs));
  col = lerp(col, float3(0.88, 0.50, 0.25), smoothstep(0.008, -0.008, min(torso, arms)));
  col = lerp(col, float3(0.92, 0.72, 0.55), smoothstep(0.006, -0.006, length(p - (shoulder + float2(0.02, 0.18))) - 0.105));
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
