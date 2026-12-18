// スフィアトレーシング(SDFレイマーチング)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 距離場の値だけ一歩進むスフィアトレーシングでSDF形状を描く。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「距離場の値だけ進み滑らかな表面になる」、On = 0 が「一定刻みで進み表面に段差と穴が出る」。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 距離場の値だけ進み滑らかな表面になる / 0 = 一定刻みで進み表面に段差と穴が出る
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
float smin3(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return lerp(b, a, h) - k * h * (1.0 - h);
}
float sceneSdf3(float3 q, float ph) {
  float ang = ph * TAU;
  float c = cos(ang);
  float s = sin(ang);
  float3 r = float3(c * q.x - s * q.z, q.y, s * q.x + c * q.z);
  float sphere = length(r - float3(-0.45, 0.05, 0.0)) - 0.55;
  float2 tq = float2(length(float2(r.x - 0.45, r.z)) - 0.42, r.y + 0.05);
  float torus = length(tq) - 0.20;
  float3 bd = abs(r - float3(0.05, -0.55, 0.1)) - float3(0.55, 0.28, 0.40);
  float box = length(float3(max(bd.x, 0.0), max(bd.y, 0.0), max(bd.z, 0.0)))
    + min(max(bd.x, max(bd.y, bd.z)), 0.0);
  return smin3(smin3(sphere, torus, 0.35), box, 0.30);
}
float3 sdfNormal(float3 q, float ph) {
  float e = 0.004;
  float dx = sceneSdf3(q + float3(e, 0.0, 0.0), ph) - sceneSdf3(q - float3(e, 0.0, 0.0), ph);
  float dy = sceneSdf3(q + float3(0.0, e, 0.0), ph) - sceneSdf3(q - float3(0.0, e, 0.0), ph);
  float dz = sceneSdf3(q + float3(0.0, 0.0, e), ph) - sceneSdf3(q - float3(0.0, 0.0, e), ph);
  return normalize(float3(dx, dy, dz));
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float3 ro = float3(0.0, 0.15, 4.3);
    float3 rd = normalize(float3(p.x * 0.85, p.y * 0.85, -1.4));
    float t = 0.0;
    float hit = 0.0;
    float3 pos = ro;
    for (int i = 0; i < 64; i++) {
      pos = ro + rd * t;
      float d = sceneSdf3(pos, ph);
      if (d < 0.002) { hit = 1.0; break; }
      if (t > 7.0) break;
      t += lerp(0.055, max(d, 0.002), on);
    }
    float3 col = lerp(float3(0.10, 0.12, 0.18), float3(0.24, 0.28, 0.38), uv.y);
    if (hit > 0.5) {
      float3 n = sdfNormal(pos, ph);
      float diff = clamp(dot(n, normalize(float3(-0.5, 0.8, 0.6))), 0.0, 1.0);
      float fres = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
      col = float3(0.72, 0.45, 0.30) * (0.25 + 0.85 * diff) + float3(0.45, 0.60, 0.85) * fres * 0.6;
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
