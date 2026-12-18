// 枝分かれする樹木(空間占拠)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 誘引点へ枝先が伸びて枝分かれする成長の見た目を、枝の区画を順に現して近似する。誘引点260個のシミュレーション本体はデモ側。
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
  float2 p = (uv - float2(0.5, 0.08)) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.55, 0.68, 0.82), float3(0.84, 0.90, 0.95), uv.y);
  float3 col = lerp(bg, float3(0.36, 0.52, 0.30), smoothstep(0.02, 0.0, p.y));
  float grow = smoothstep(0.03, 0.80, ph) * (1.0 - smoothstep(0.94, 1.0, ph));
  float trunk = sdSeg(p, float2(0.0, 0.0), float2(0.0, 0.34)) - 0.035;
  col = lerp(col, float3(0.36, 0.25, 0.16), smoothstep(0.006, -0.006, trunk));
  float branches = 1.0;
  float leaves = 0.0;
  for (int i = 0; i < 28; i++) {
    float fi = float(i);
    float h1 = hash21(float2(fi, 11.0));
    float h2 = hash21(float2(fi, 23.0));
    float level = floor(fi / 7.0);
    float2 start = float2((h1 - 0.5) * 0.16 * level, 0.30 + level * 0.13);
    float2 end = start + float2((h2 - 0.5) * 0.55, 0.16 + h1 * 0.10);
    float reveal = smoothstep(fi / 28.0, fi / 28.0 + 0.08, grow);
    float seg = sdSeg(p, start, lerp(start, end, reveal)) - (0.020 - level * 0.004);
    branches = min(branches, seg + (1.0 - reveal) * 10.0);
    leaves = max(leaves, smoothstep(0.11, 0.03, length(p - end)) * reveal);
  }
  float sparse = sdSeg(p, float2(0.0, 0.30), float2(-0.30, 0.62)) - 0.022;
  sparse = min(sparse, sdSeg(p, float2(0.0, 0.34), float2(0.32, 0.66)) - 0.022);
  float branchD = lerp(sparse, branches, on);
  col = lerp(col, float3(0.30, 0.48, 0.24), leaves * 0.75 * on);
  col = lerp(col, float3(0.36, 0.25, 0.16), smoothstep(0.006, -0.006, branchD));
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
