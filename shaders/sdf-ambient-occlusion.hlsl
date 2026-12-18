// 隅や窪みが暗くなる環境遮蔽(AO)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 距離場を法線方向に数点標本し、近くの遮蔽物ほど環境光を弱めるAO近似。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「隅や接地部が暗くなり存在感が出る」、On = 0 が「遮蔽なしで接地部が浮いて見える」。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 隅や接地部が暗くなり存在感が出る / 0 = 遮蔽なしで接地部が浮いて見える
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
float sceneSdf(float2 q) {
  float d = length(q - float2(-0.28, -0.08)) - 0.20;
  d = min(d, length(q - float2(0.30, -0.16)) - 0.12);
  float2 b = abs(q - float2(0.58, -0.12)) - float2(0.14, 0.16);
  d = min(d, max(b.x, b.y));
  return d;
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float d = sceneSdf(p);
    float ao = 1.0;
    float2 n = float2(0.0, 1.0);
    for (int i = 1; i <= 5; i++) {
      float fi = float(i);
      float dist = fi * 0.055;
      float sd = sceneSdf(p + n * dist);
      ao -= clamp((dist - sd) / dist, 0.0, 1.0) * 0.16;
    }
    ao = clamp(ao, 0.15, 1.0);
    float3 col = lerp(float3(0.55, 0.62, 0.72), float3(0.82, 0.88, 0.94), uv.y);
    float ground = step(p.y, -0.28);
    float3 surf = lerp(float3(0.66, 0.62, 0.56), float3(0.78, 0.74, 0.68), uv.x);
    col = lerp(col, surf * lerp(1.0, ao, on), ground);
    float obj = smoothstep(0.008, -0.008, d);
    col = lerp(col, float3(0.72, 0.42, 0.30) * (0.7 + 0.3 * uv.y), obj * step(-0.28, p.y));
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
