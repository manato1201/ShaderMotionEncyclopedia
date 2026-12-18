// 慣性スクロールとスナップ(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 初速4.6・摩擦1.9/sの指数減衰で滑り、止まる直前に刻み1.72の中心へ吸着させる。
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
  float3 bg = lerp(float3(0.12, 0.15, 0.22), float3(0.24, 0.29, 0.40), uv.y);
  float t = frac(ph * 2.0) * 4.0;
  float pitch = 1.72;
  float raw = (4.6 / 1.9) * (1.0 - exp(-1.9 * t));
  float target = floor(raw / pitch + 0.5) * pitch;
  float snapU = smoothstep(1.6, 2.6, t) * on;
  float offset = lerp(raw, target, snapU);
  float fade = smoothstep(4.0, 3.6, t);
  float2 p = (uv - 0.5) * float2(1.6, 1.0);
  float idx = floor((p.x + offset) / pitch);
  float localX = frac((p.x + offset) / pitch) - 0.5;
  float card = smoothstep(0.01, -0.01, sdBox2(float2(localX * pitch, p.y), float2(0.68, 0.34)) - 0.04);
  float3 cardCol = lerp(float3(0.30, 0.55, 0.80), float3(0.90, 0.55, 0.35), hash21(float2(idx, 5.0)));
  float3 col = lerp(bg, cardCol, card * fade);
  float frame = smoothstep(0.008, 0.0, abs(sdBox2(p, float2(0.68, 0.34)) - 0.04));
  return lerp(col, float3(0.95, 0.85, 0.40), frame * 0.7);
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
