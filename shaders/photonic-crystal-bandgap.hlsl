// 構造色(角度で色が変わる蝶の羽)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 薄膜干渉の位相2nd·cosθ/λから色を作り、羽ばたきで入射角が変わると色相が移る。offは色素の一定色。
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
  float3 c = lerp(float3(0.45, 0.20, 0.85), float3(0.15, 0.45, 0.95), smoothstep(0.0, 0.35, x));
  c = lerp(c, float3(0.15, 0.85, 0.55), smoothstep(0.35, 0.65, x));
  c = lerp(c, float3(0.98, 0.80, 0.25), smoothstep(0.65, 1.0, x));
  return c;
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.10, 0.16, 0.14), float3(0.24, 0.36, 0.28), uv.y);
  float flap = sin(ph * TAU * 2.0);
  float wingSpread = 0.72 + 0.28 * flap;
  float2 q = float2(abs(p.x) / wingSpread, p.y);
  float wing = length((q - float2(0.34, 0.10)) * float2(1.0, 1.45)) - 0.34;
  float wing2 = length((q - float2(0.30, -0.28)) * float2(1.0, 1.35)) - 0.27;
  float d = min(wing, wing2);
  float thickness = lerp(220.0, 520.0, clamp(q.x * 1.4, 0.0, 1.0));
  float cosTheta = clamp(0.55 + 0.45 * flap, 0.05, 1.0);
  float phase = frac(2.0 * 1.6 * thickness * cosTheta / 550.0);
  float3 structural = spectrum(phase) * (0.75 + 0.25 * noise2(uv * 30.0));
  float3 pigment = float3(0.30, 0.35, 0.85);
  float3 wingCol = lerp(pigment, structural, on);
  float3 col = lerp(bg, wingCol, smoothstep(0.01, -0.01, d));
  float body = sdSeg(p, float2(0.0, -0.42), float2(0.0, 0.34)) - 0.045;
  return lerp(col, float3(0.12, 0.10, 0.12), smoothstep(0.006, -0.006, body));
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
