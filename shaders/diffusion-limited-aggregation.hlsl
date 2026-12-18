// 樹枝状に育つ霜の結晶(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 枝先ほど伸びる霜の樹枝の見た目を、角度方向のノイズで枝分かれさせて育てる近似。粒子850個の格子シミュレーション本体はデモ側。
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
  float3 bg = lerp(float3(0.08, 0.14, 0.24), float3(0.20, 0.32, 0.46), uv.y);
  float grow = smoothstep(0.05, 0.75, ph) * (1.0 - smoothstep(0.92, 1.0, ph));
  float r = length(p);
  float a = atan2(p.y, p.x);
  float branch = noise2(float2(a * 2.2, r * 5.0 - grow * 1.5));
  float branch2 = noise2(float2(a * 5.5 + 7.0, r * 11.0));
  float reach = 0.46 * grow * (0.45 + 0.75 * branch);
  float frost = smoothstep(reach, reach - 0.05, r) * smoothstep(0.42, 0.72, branch * 0.65 + branch2 * 0.45);
  float scatter = smoothstep(0.985, 0.985 + 0.001, hash21(floor(uv * float2(160.0, 100.0)) + floor(ph * 4.0)));
  float amt = lerp(scatter * 0.8, frost, on);
  float3 col = lerp(bg, float3(0.88, 0.94, 1.0), clamp(amt, 0.0, 1.0));
  return col + float3(0.10, 0.16, 0.22) * frost * on;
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
