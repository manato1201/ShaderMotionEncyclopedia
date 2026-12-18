// クロマキー合成と緑の色被り除去(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: グリーンバックの人物から緑の強さでマットを作り、スピル除去(gをrとbの平均以下に抑える)あり/なしで天気図へ合成する。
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
  float2 p = (uv - float2(0.5, 0.46)) * float2(1.6, 1.0);
  float bob = sin(ph * TAU * 2.0) * 0.012;
  float head = length(p - float2(0.0, 0.24 + bob)) - 0.13;
  float body = sdBox2(p - float2(0.0, -0.16 + bob), float2(0.20, 0.30)) - 0.08;
  float fg = smoothstep(0.012, -0.012, min(head, body));
  float3 keyCol = float3(0.08, 0.78, 0.22);
  float3 person = lerp(float3(0.93, 0.92, 0.90), float3(0.96, 0.76, 0.62), smoothstep(0.05, 0.16, p.y));
  float spill = (1.0 - fg) * 0.55 + fg * 0.35;
  float3 fgCol = person + float3(0.0, spill * 0.45, 0.0);
  float gCap = (fgCol.x + fgCol.z) * 0.5;
  fgCol.y = lerp(fgCol.y, min(fgCol.y, gCap), on);
  float3 shot = lerp(keyCol, fgCol, fg);
  float key = clamp((shot.y - max(shot.x, shot.z)) * 2.2, 0.0, 1.0);
  float alpha = 1.0 - key;
  float3 bg = lerp(float3(0.10, 0.32, 0.58), float3(0.35, 0.62, 0.85), uv.y);
  float contour = smoothstep(0.06, 0.0, abs(frac(uv.x * 3.0 + uv.y * 2.0 + 0.35 * sin(uv.y * 9.0)) - 0.5) - 0.44);
  bg += float3(0.25, 0.35, 0.30) * contour;
  float3 outCol = lerp(bg, shot, alpha);
  float fringe = smoothstep(0.05, 0.0, abs(min(head, body))) * (1.0 - on);
  return outCol + float3(0.0, fringe * 0.5, 0.0);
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
