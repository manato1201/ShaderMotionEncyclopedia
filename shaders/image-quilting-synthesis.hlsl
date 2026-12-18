// 継ぎ目のない質感生成(イメージキルティング)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 石の断片5x3枚を並べ、継ぎ目を誤差の小さい波打つ経路へ寄せる近似。offは同じ模様の繰り返し。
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

float3 stone(float2 q, float seed) {
  float n = fbm2(q * 5.0 + seed * 17.0);
  float cell = voroEdge(q * 3.0 + seed * 9.0);
  float3 col = lerp(float3(0.42, 0.39, 0.35), float3(0.68, 0.63, 0.55), n);
  return col * (0.55 + 0.45 * smoothstep(0.0, 0.16, cell));
}
float3 shade(float2 uv, float ph, float on) {
  float2 grid = float2(5.0, 3.0);
  float2 cellUv = uv * grid;
  float2 cellId = floor(cellUv);
  float2 local = frac(cellUv);
  float wobble = (noise2(float2(cellId.y * 3.0, uv.y * 9.0)) - 0.5) * 0.35;
  float seamShift = wobble * smoothstep(0.5, 0.0, abs(local.x - 0.5)) * on;
  float2 q = local + float2(seamShift, sin(ph * TAU) * 0.01);
  float seed = lerp(0.0, hash21(cellId) * 8.0, on);
  float3 col = stone(q, seed);
  float seam = smoothstep(0.012, 0.0, min(min(local.x, 1.0 - local.x), min(local.y, 1.0 - local.y)));
  return col * (1.0 - seam * lerp(0.45, 0.12, on));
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
