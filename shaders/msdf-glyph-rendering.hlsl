// MSDF文字(拡大しても角が鋭い)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 輪郭までの距離を3チャンネルに分け、中央値(median)で復元して角の鋭さを保つ。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「拡大しても角と払いが鋭いままになる」、On = 0 が「通常の距離場では角が丸まり輪郭がぼける」。
// 近似の明記: 文字は線分の集まりで模式化し、3群の距離をRGBチャンネルに見立てる。復元の中央値式 max(min(r,g),min(max(r,g),b)) は実物と同じ。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 拡大しても角と払いが鋭いままになる / 0 = 通常の距離場では角が丸まり輪郭がぼける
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
float glyphDist(float2 q, float group) {
  float d = 10.0;
  if (group < 0.5) {
    d = min(d, segd(q, float2(-0.34, 0.30), float2(0.34, 0.30)) - 0.045);
    d = min(d, segd(q, float2(0.0, 0.38), float2(0.0, -0.36)) - 0.045);
  } else if (group < 1.5) {
    d = min(d, segd(q, float2(0.0, 0.16), float2(-0.36, -0.30)) - 0.045);
    d = min(d, segd(q, float2(-0.20, 0.02), float2(0.22, 0.02)) - 0.040);
  } else {
    d = min(d, segd(q, float2(0.0, 0.16), float2(0.36, -0.32)) - 0.045);
    d = min(d, segd(q, float2(-0.12, 0.40), float2(0.14, 0.40)) - 0.040);
  }
  return d;
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float zoom = lerp(1.0, 1.95, tri);
    float2 q = p / zoom + float2(0.0, 0.02);
    float d1 = glyphDist(q, 0.0);
    float d2 = glyphDist(q, 1.0);
    float d3 = glyphDist(q, 2.0);
    float med = max(min(d1, d2), min(max(d1, d2), d3));
    float single = min(d1, min(d2, d3));
    float dist = lerp(single, med, on);
    float aa = 0.012 / zoom + 0.004;
    float alpha = smoothstep(aa, -aa, dist);
    float3 col = lerp(float3(0.93, 0.91, 0.86), float3(0.10, 0.10, 0.13), alpha);
    col = lerp(col, float3(0.85, 0.30, 0.25), smoothstep(0.006, 0.002, abs(dist)) * 0.55);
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
