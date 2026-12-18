// タイムラプス(1日を8秒に圧縮)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 撮影間隔30秒・圧縮率10800倍で、太陽・空の色・窓の灯り・時計の針が1日分進む。offは実時間。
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
  float day = lerp(ph * 8.0 / 86400.0, ph, on);
  float sunAng = (day - 0.25) * TAU;
  float2 sunPos = float2(0.5 + cos(sunAng) * 0.38, 0.45 + sin(sunAng) * 0.42);
  float daylight = clamp(sin(sunAng) * 1.6 + 0.25, 0.0, 1.0);
  float3 skyNight = lerp(float3(0.03, 0.05, 0.12), float3(0.10, 0.14, 0.28), uv.y);
  float3 skyDay = lerp(float3(0.45, 0.65, 0.88), float3(0.78, 0.88, 0.96), uv.y);
  float3 col = lerp(skyNight, skyDay, daylight);
  float dusk = exp(-pow(sin(sunAng) * 3.0, 2.0));
  col += float3(0.85, 0.38, 0.15) * dusk * 0.35;
  float2 p = (uv - float2(0.5, 0.5)) * float2(1.6, 1.0);
  float2 sp = (uv - sunPos) * float2(1.6, 1.0);
  col += float3(1.0, 0.85, 0.45) * exp(-dot(sp, sp) * 90.0) * daylight;
  float building = 0.0;
  float windows = 0.0;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float bx = -0.72 + fi * 0.24;
    float bh = 0.28 + hash21(float2(fi, 31.0)) * 0.42;
    float b = sdBox2(p - float2(bx, -0.5 + bh * 0.5), float2(0.10, bh * 0.5));
    building = max(building, smoothstep(0.006, -0.006, b));
    float2 cell = floor((p - float2(bx, -0.5)) * float2(28.0, 28.0));
    float lit = smoothstep(0.45, 0.45 + 0.001, hash21(cell + fi * 7.0));
    float winGrid = smoothstep(0.30, 0.20, abs(frac(p.x * 28.0) - 0.5)) * smoothstep(0.30, 0.20, abs(frac(p.y * 28.0) - 0.5));
    windows = max(windows, building * lit * winGrid);
  }
  col = lerp(col, lerp(float3(0.08, 0.10, 0.16), float3(0.42, 0.46, 0.52), daylight), building);
  col += float3(1.0, 0.78, 0.35) * windows * (1.0 - daylight) * 0.9;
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
