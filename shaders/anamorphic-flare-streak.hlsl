// アナモルフィックフレアの横筋(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 強い光点から水平方向へだけ長く伸びる筋を、横に緩く縦に鋭い指数減衰で作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「街灯から青い横筋が画面を横切る」、On = 0 が「丸いグローだけになる」。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 街灯から青い横筋が画面を横切る / 0 = 丸いグローだけになる
    float    FogNear;
    float    FogFar;
    float    _pad0;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float3   FogColor;
    float    _pad5;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  depth : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;
    return o;
}

static const float TAU = 6.28318530718;
float hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
             lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
float3 clamp3(float3 c) {
  return float3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float3 col = lerp(float3(0.015, 0.02, 0.045), float3(0.05, 0.06, 0.10), uv.y);
    col += float3(0.10, 0.09, 0.08) * step(uv.y, 0.30);
    float flicker = 0.85 + 0.15 * sin(ph * TAU * 2.0);
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float2 c = float2(-0.55 + fi * 0.52, 0.10 - fi * 0.13 + 0.03 * sin(ph * TAU + fi * 2.1));
      float2 d = p - c;
      float core = exp(-length(d) * 16.0);
      float streak = exp(-abs(d.y) * 90.0) * exp(-abs(d.x) * 1.35);
      float streak2 = exp(-abs(d.y) * 26.0) * exp(-abs(d.x) * 2.6);
      col += float3(1.0, 0.82, 0.55) * core * 1.6 * flicker;
      col += float3(0.35, 0.62, 1.0) * (streak * 1.5 + streak2 * 0.35) * flicker * on;
    }
    return col;
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
