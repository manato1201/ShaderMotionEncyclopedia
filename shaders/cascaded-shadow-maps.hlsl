// カスケードシャドウ(近い影は細かく、遠い影は粗く)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 並木道の影の座標を距離帯(カスケード)ごとの解像度へ量子化し、手前だけ細かい影になる様子を比べる。デモ本体は512²描画と手前の描き直しによる近似。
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

float treeShadow(float2 q) {
  float s = 0.0;
  for (int i = 0; i < 7; i++) {
    float z = 0.12 + float(i) * 0.13;
    float sc = 1.0 - float(i) * 0.07;
    float2 c1 = float2(0.30 - 0.16 * z + 0.05, z);
    float2 c2 = float2(0.70 + 0.16 * z + 0.05, z + 0.04);
    float r = 0.055 * sc;
    s = max(s, smoothstep(r, r * 0.55, length((q - c1) * float2(1.0, 1.9))));
    s = max(s, smoothstep(r, r * 0.55, length((q - c2) * float2(1.0, 1.9))));
  }
  return s;
}
float3 shade(float2 uv, float ph, float on) {
  float sway = sin(ph * TAU) * 0.004;
  float2 q = uv + float2(sway, 0.0);
  float depth = 1.0 - uv.y;
  float band = floor(clamp(depth * 4.0, 0.0, 3.99));
  float resOn = 220.0 / (1.0 + band * 1.6);
  float res = lerp(36.0, resOn, on);
  float2 qq = (floor(q * res) + 0.5) / res;
  float sh = treeShadow(qq);
  float3 ground = lerp(float3(0.45, 0.58, 0.36), float3(0.55, 0.66, 0.42), uv.y);
  float road = smoothstep(0.10, 0.085, abs(uv.x - 0.5) * (0.35 + uv.y));
  ground = lerp(ground, float3(0.78, 0.70, 0.53), road);
  return ground * (1.0 - sh * 0.55);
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
