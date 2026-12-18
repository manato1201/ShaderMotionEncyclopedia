// 凹凸に吸着するシート(シュリンクラップ投影)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: チェック柄のシートを地形の高さ+隙間0.045へ投影して吸着させる。offは平らなシートが丘に食い込む。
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

float terrain(float x) {
  return 0.34 * exp(-pow(x + 0.42, 2.0) / 0.16) + 0.22 * exp(-pow(x - 0.38, 2.0) / 0.10) + 0.06;
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - float2(0.5, 0.30)) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.55, 0.68, 0.82), float3(0.82, 0.88, 0.94), uv.y);
  float groundH = terrain(p.x);
  float3 col = lerp(bg, float3(0.38, 0.52, 0.32), smoothstep(0.01, -0.01, p.y - groundH + 0.30));
  float lower = smoothstep(0.08, 0.42, ph) * (1.0 - smoothstep(0.78, 0.98, ph));
  float lift = lerp(0.55, 0.0, lower);
  float sheetOn = groundH - 0.30 + 0.045 + lift;
  float sheetOff = 0.16 + lift * 0.55;
  float sheetY = lerp(sheetOff, sheetOn, on);
  float sheet = smoothstep(0.035, 0.0, abs(p.y - sheetY)) * smoothstep(0.78, 0.74, abs(p.x));
  float checker = frac(floor((p.x + 0.8) * 9.0) * 0.5 + floor((p.y + 0.3) * 9.0) * 0.5) * 2.0;
  float3 sheetCol = lerp(float3(0.92, 0.90, 0.86), float3(0.85, 0.35, 0.30), clamp(checker, 0.0, 1.0));
  return lerp(col, sheetCol, sheet);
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
