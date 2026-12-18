// 接地固定(フットロック)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 接地中の足をベルト速度0.73m/s・歩幅0.85mで後退させ、滑る場合と比べる。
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
  float2 p = (uv - float2(0.5, 0.28)) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.14, 0.17, 0.22), float3(0.30, 0.36, 0.44), uv.y);
  float belt = smoothstep(0.02, 0.0, abs(p.y + 0.10) - 0.05);
  float stripe = smoothstep(0.45, 0.5, abs(frac((p.x + ph * 0.73 * 4.0) / 0.425) - 0.5));
  float3 col = lerp(bg, float3(0.20, 0.21, 0.24) + stripe * 0.25, belt);
  float cyc = frac(ph * 2.0);
  float footX; float footY;
  if (cyc < 0.58) {
    float k = cyc / 0.58;
    float locked = lerp(0.425, -0.425, k);
    float sliding = lerp(0.425, -0.425, k * k * 0.55 + k * 0.2);
    footX = lerp(sliding, locked, on); footY = -0.05;
  } else {
    float k = (cyc - 0.58) / 0.42;
    float fromX = lerp(lerp(0.425, -0.425, 0.75), -0.425, on);
    footX = lerp(fromX, 0.425, k * k * (3.0 - 2.0 * k));
    footY = -0.05 + sin(k * 3.14159) * 0.24;
  }
  float2 hip = float2(0.0, 0.62);
  float2 foot = float2(footX, footY);
  float2 knee = (hip + foot) * 0.5 + float2(0.10, 0.02);
  float leg = min(sdSeg(p, hip, knee), sdSeg(p, knee, foot)) - 0.045;
  col = lerp(col, float3(0.20, 0.23, 0.32), smoothstep(0.008, -0.008, leg));
  float shoe = sdBox2(p - foot - float2(0.05, -0.01), float2(0.11, 0.035)) - 0.02;
  col = lerp(col, float3(0.92, 0.90, 0.85), smoothstep(0.006, -0.006, shoe));
  float torso = sdSeg(p, hip, hip + float2(0.03, 0.42)) - 0.11;
  col = lerp(col, float3(0.24, 0.48, 0.54), smoothstep(0.008, -0.008, torso));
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
