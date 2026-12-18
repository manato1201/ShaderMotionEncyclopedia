// 遮蔽の裏で入れ替える出現(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 幅3.6mのバスが主役を完全に隠す瞬間に車とボートを入れ替える。offは見えている場所で替わる。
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
  float2 p = (uv - float2(0.5, 0.30)) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.35, 0.48, 0.62), float3(0.68, 0.78, 0.88), uv.y);
  float road = smoothstep(0.02, 0.0, p.y + 0.06);
  float3 col = lerp(bg, float3(0.25, 0.26, 0.30), road);
  float tri = ph < 0.5 ? ph * 2.0 : 2.0 - ph * 2.0;
  float busX = lerp(-1.9, 1.9, tri);
  float swapAt = lerp(0.22, 0.5, on);
  float isBoat = tri > swapAt ? 1.0 : 0.0;
  float carBody = sdBox2(p - float2(0.0, 0.16), float2(0.52, 0.14)) - 0.05;
  float carTop = sdBox2(p - float2(-0.05, 0.36), float2(0.28, 0.11)) - 0.04;
  float car = min(carBody, carTop);
  float hull = sdBox2(p - float2(0.0, 0.12), float2(0.55, 0.12)) - 0.04;
  float sail = sdSeg(p, float2(0.02, 0.24), float2(0.02, 0.78)) - 0.02;
  float sailTri = sdSeg(p, float2(0.05, 0.72), float2(0.42, 0.28)) - 0.10;
  float boat = min(hull, min(sail, sailTri));
  col = lerp(col, float3(0.78, 0.20, 0.16), smoothstep(0.008, -0.008, car) * (1.0 - isBoat));
  col = lerp(col, float3(0.18, 0.44, 0.68), smoothstep(0.008, -0.008, boat) * isBoat);
  float bus = sdBox2(p - float2(busX, 0.34), float2(0.90, 0.38)) - 0.04;
  col = lerp(col, float3(0.92, 0.63, 0.22), smoothstep(0.008, -0.008, bus));
  float windows = sdBox2(p - float2(busX, 0.52), float2(0.84, 0.13));
  col = lerp(col, float3(0.75, 0.88, 0.95), smoothstep(0.006, -0.006, windows));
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
