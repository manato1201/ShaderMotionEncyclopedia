// ゴッドレイ(木漏れ日の光の筋)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 太陽方向へ画面空間で放射状に標本を集め、遮蔽物で途切れる光の筋を作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「木々の隙間を通った光だけが筋になって届く」、On = 0 が「遮蔽なしの均一なグローになる」。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 木々の隙間を通った光だけが筋になって届く / 0 = 遮蔽なしの均一なグローになる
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
float occlusion(float2 q) {
  float m = 0.0;
  m = max(m, smoothstep(0.05, 0.03, abs(q.x + 0.12 + 0.05 * sin(q.y * 5.0)) - 0.035));
  m = max(m, smoothstep(0.05, 0.03, abs(q.x - 0.28 + 0.04 * sin(q.y * 4.0 + 2.0)) - 0.045));
  m = max(m, smoothstep(0.05, 0.03, abs(q.x - 0.62) - 0.03));
  m = max(m, smoothstep(0.10, 0.04, length(q - float2(0.05, 0.38)) - 0.16));
  m = max(m, smoothstep(0.10, 0.04, length(q - float2(-0.75, 0.30)) - 0.20));
  return m;
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float2 sun = float2(-0.45, 0.34);
    float acc = 0.0;
    float decay = 1.0;
    for (int i = 1; i <= 24; i++) {
      float t = float(i) / 24.0;
      float2 q = lerp(p, sun, t * 0.92);
      float occ = occlusion(q);
      acc += (1.0 - occ * on) * decay;
      decay *= 0.94;
    }
    acc /= 24.0;
    float3 col = lerp(float3(0.05, 0.09, 0.07), float3(0.16, 0.24, 0.18), uv.y);
    float shafts = pow(acc, 2.6) * exp(-length(p - sun) * 1.1);
    col += float3(1.0, 0.86, 0.55) * shafts * 1.6;
    col += float3(1.0, 0.92, 0.70) * exp(-length(p - sun) * 9.0) * 1.4;
    float trees = occlusion(p);
    col = lerp(col, float3(0.04, 0.07, 0.05), trees * 0.92);
    float dust = step(0.985, hash21(floor(p * 90.0) + floor(ph * 8.0)));
    col += float3(1.0, 0.9, 0.6) * dust * shafts * 2.0;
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
