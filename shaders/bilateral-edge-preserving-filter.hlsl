// エッジを残すぼかし(バイラテラルフィルタ)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 粒の粗い風景を9x9近傍で平均し、空間重みに色差重み(許容0.16)を掛けるかどうかで輪郭の滲みを比べる。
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

float3 scene(float2 p) {
  float ridge = 0.62 - 0.28 * abs(p.x - 0.45) - 0.10 * noise2(p * 6.0);
  float3 col = lerp(float3(0.62, 0.76, 0.90), float3(0.85, 0.90, 0.95), p.y);
  col = lerp(col, float3(0.25, 0.38, 0.42), smoothstep(ridge + 0.01, ridge - 0.01, p.y));
  col = lerp(col, float3(0.16, 0.34, 0.22), smoothstep(0.30, 0.28, p.y + 0.08 * noise2(p * 14.0)));
  col = lerp(col, float3(0.95, 0.96, 0.98), smoothstep(0.66, 0.68, p.y) * smoothstep(0.78, 0.72, p.y));
  float grain = hash21(floor(p * float2(320.0, 200.0))) - 0.5;
  return col + grain * 0.22;
}
float3 shade(float2 uv, float ph, float on) {
  float radius = 2.2 + 1.6 * (0.5 - 0.5 * cos(ph * TAU));
  float2 texel = float2(1.0 / 320.0, 1.0 / 200.0) * radius;
  float3 center = scene(uv);
  float3 sum = float3(0.0, 0.0, 0.0); float wsum = 0.0;
  for (int j = -4; j <= 4; j++) {
    for (int i = -4; i <= 4; i++) {
      float2 off = float2(float(i), float(j));
      float3 c = scene(uv + off * texel);
      float ws = exp(-dot(off, off) / 8.0);
      float3 dc = c - center;
      float wr = exp(-dot(dc, dc) / (2.0 * 0.16 * 0.16));
      float w = ws * lerp(1.0, wr, on);
      sum += c * w; wsum += w;
    }
  }
  return sum / max(wsum, 0.0001);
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
