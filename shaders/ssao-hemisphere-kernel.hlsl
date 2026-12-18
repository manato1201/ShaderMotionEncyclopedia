// 窪みに陰が集まる(SSAO)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 深度場へ半球カーネル32サンプルを散らし、遮蔽の割合で窪みと接地面を暗くする。デモ本体は陰ブロブによる近似。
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

float sceneDepth(float2 q) {
  float bowl = smoothstep(0.30, 0.10, length((q - float2(0.62, 0.55)) * float2(1.4, 1.0)));
  float bust = smoothstep(0.34, 0.12, length((q - float2(0.34, 0.52)) * float2(1.5, 0.9)));
  float table = smoothstep(0.34, 0.30, q.y);
  return max(max(bowl * 0.8, bust), table * 0.45);
}
float3 shade(float2 uv, float ph, float on) {
  float sway = sin(ph * TAU) * 0.01;
  float2 q = uv + float2(sway, 0.0);
  float depth = sceneDepth(q);
  float3 base = lerp(float3(0.62, 0.64, 0.68), float3(0.86, 0.84, 0.80), depth);
  base = lerp(base, float3(0.55, 0.42, 0.30), smoothstep(0.34, 0.30, q.y));
  float occlusion = 0.0;
  for (int i = 0; i < 32; i++) {
    float fi = float(i);
    float ang = hash21(float2(fi, 7.0)) * TAU;
    float rad = (0.25 + 0.75 * hash21(float2(fi, 13.0))) * 0.09;
    float2 off = float2(cos(ang), abs(sin(ang)) * 0.7) * rad;
    float sampleDepth = sceneDepth(q + off);
    float rangeCheck = smoothstep(0.35, 0.0, abs(depth - sampleDepth));
    occlusion += (sampleDepth > depth + 0.03 ? 1.0 : 0.0) * rangeCheck;
  }
  occlusion = occlusion / 32.0;
  float ao = lerp(1.0, clamp(1.0 - occlusion * 1.15, 0.22, 1.0), on);
  return base * ao;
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
