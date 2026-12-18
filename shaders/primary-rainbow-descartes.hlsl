// 虹(主虹42°・副虹51°)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 反太陽点を中心に半径角42°の主虹(外が赤・内が紫)と51°の副虹(色順が逆)を描く。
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

float3 spectrum(float x) {
  float3 c = lerp(float3(0.50, 0.25, 0.85), float3(0.20, 0.45, 0.95), smoothstep(0.0, 0.3, x));
  c = lerp(c, float3(0.20, 0.85, 0.45), smoothstep(0.3, 0.55, x));
  c = lerp(c, float3(0.98, 0.85, 0.20), smoothstep(0.55, 0.8, x));
  c = lerp(c, float3(0.95, 0.25, 0.18), smoothstep(0.8, 1.0, x));
  return c;
}
float3 shade(float2 uv, float ph, float on) {
  float3 sky = lerp(float3(0.42, 0.55, 0.68), float3(0.72, 0.80, 0.88), uv.y);
  float2 center = float2(0.5, 0.02);
  float2 p = (uv - center) * float2(1.6, 1.0);
  float ang = length(p) * 90.0;
  float fade = 0.75 + 0.25 * sin(ph * TAU);
  float3 col = sky;
  float primary = smoothstep(38.5, 40.0, ang) * smoothstep(45.5, 44.0, ang);
  col = lerp(col, spectrum(clamp((ang - 40.0) / 4.0, 0.0, 1.0)), primary * 0.85 * fade * on);
  float secondary = smoothstep(48.5, 50.0, ang) * smoothstep(54.5, 53.0, ang);
  col = lerp(col, spectrum(clamp(1.0 - (ang - 50.0) / 4.0, 0.0, 1.0)), secondary * 0.40 * fade * on);
  float scatter = smoothstep(0.97, 0.97 + 0.001, hash21(floor(uv * float2(90.0, 56.0)) + floor(ph * 5.0)));
  col = lerp(col, spectrum(hash21(floor(uv * float2(90.0, 56.0)))), scatter * (1.0 - on) * 0.8);
  float ground = smoothstep(0.10, 0.08, uv.y);
  return lerp(col, float3(0.30, 0.42, 0.30), ground);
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
