// 衝突の跳ね返り(インパルス)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 接触の瞬間に法線方向の相対速度からインパルスを求め、速度だけを書き換える。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「当たった瞬間に速度が入れ替わりめり込まない」、On = 0 が「めり込みながら押し合う解き方になる」。
// 近似の明記: 等質量2球の1次元衝突に限る最小形。インパルス j=-(1+e)(v1-v2)/2 で速度を更新する式はそのまま使う。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 当たった瞬間に速度が入れ替わりめり込まない / 0 = めり込みながら押し合う解き方になる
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
    float e = 0.92;
    float t = frac(ph);
    float x1 = 0.0;
    float x2 = 0.0;
    float v1 = 1.15;
    float v2 = -0.55;
    float start1 = -0.62;
    float start2 = 0.42;
    float contactT = ((start2 - start1) - 0.24) / (v1 - v2);
    if (t < contactT) {
      x1 = start1 + v1 * t;
      x2 = start2 + v2 * t;
    } else {
      float cx1 = start1 + v1 * contactT;
      float cx2 = start2 + v2 * contactT;
      float j = -(1.0 + e) * (v1 - v2) * 0.5;
      float nv1 = v1 + j;
      float nv2 = v2 - j;
      x1 = cx1 + nv1 * (t - contactT);
      x2 = cx2 + nv2 * (t - contactT);
    }
    float spring1 = start1 + v1 * t + 0.30 * smoothstep(contactT, contactT + 0.25, t);
    float spring2 = start2 + v2 * t - 0.18 * smoothstep(contactT, contactT + 0.25, t);
    x1 = lerp(spring1, x1, on);
    x2 = lerp(spring2, x2, on);
    float3 col = lerp(float3(0.10, 0.28, 0.20), float3(0.16, 0.42, 0.30), uv.y);
    col = lerp(col, float3(0.95, 0.90, 0.82), smoothstep(0.12, 0.11, length(p - float2(x1, 0.0))));
    col = lerp(col, float3(0.85, 0.25, 0.22), smoothstep(0.12, 0.11, length(p - float2(x2, 0.0))));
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
