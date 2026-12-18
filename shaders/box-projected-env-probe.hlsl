// 室内に合う環境反射(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 反射方向を部屋の箱(AABB)まで伸ばして交点を求め、その位置で環境色を引くボックス投影。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「映り込みの位置が部屋の壁に合う」、On = 0 が「方向だけの無限遠環境で壁の位置が合わない」。
// 近似の明記: 環境マップのテクスチャ引きではなく、箱の交点の面ごとに壁色を返す最小形。反射方向の再計算(箱投影の芯)はそのまま実装する。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 映り込みの位置が部屋の壁に合う / 0 = 方向だけの無限遠環境で壁の位置が合わない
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
float3 roomColor(float3 hit, float3 boxMin, float3 boxMax) {
  float3 c = float3(0.72, 0.66, 0.53);
  if (hit.x < boxMin.x + 0.01) c = float3(0.25, 0.44, 0.42);
  if (hit.x > boxMax.x - 0.01) c = float3(0.79, 0.64, 0.29);
  if (hit.z > boxMax.z - 0.01) c = float3(0.48, 0.29, 0.26);
  if (hit.y < boxMin.y + 0.01) c = float3(0.43, 0.34, 0.21);
  if (hit.y > boxMax.y - 0.01) c = float3(0.91, 0.89, 0.82);
  float win = step(abs(hit.y - 0.1), 1.1) * step(abs(hit.z + 0.6), 0.95) * step(hit.x, boxMin.x + 0.01);
  c = lerp(c, float3(1.0, 0.95, 0.85), win);
  return c;
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float2 sp = p / 0.42;
    float r2 = dot(sp, sp);
    float3 col = lerp(float3(0.16, 0.14, 0.12), float3(0.30, 0.27, 0.22), uv.y);
    if (r2 < 1.0) {
      float3 n = float3(sp.x, sp.y, sqrt(1.0 - r2));
      float3 viewDir = float3(0.0, 0.0, -1.0);
      float3 refl = viewDir - 2.0 * dot(viewDir, n) * n;
      float3 probePos = float3(lerp(-1.35, 1.35, tri), 0.0, 0.0);
      float3 boxMin = float3(-4.5, -1.9, -3.2);
      float3 boxMax = float3(4.5, 1.9, 4.6);
      float3 inv = float3(1.0 / refl.x, 1.0 / refl.y, 1.0 / refl.z);
      float3 t0 = (boxMin - probePos) * inv;
      float3 t1 = (boxMax - probePos) * inv;
      float3 tFar3 = float3(max(t0.x, t1.x), max(t0.y, t1.y), max(t0.z, t1.z));
      float tFar = min(tFar3.x, min(tFar3.y, tFar3.z));
      float3 hit = probePos + refl * tFar;
      float3 roomCol = roomColor(hit, boxMin, boxMax);
      float3 farCol = lerp(float3(0.25, 0.22, 0.20), float3(0.75, 0.72, 0.66), clamp(refl.y * 0.5 + 0.5, 0.0, 1.0));
      farCol += float3(0.9, 0.85, 0.7) * pow(clamp(dot(refl, normalize(float3(-0.6, 0.35, 0.7))), 0.0, 1.0), 24.0);
      col = lerp(farCol, roomCol, on) * (0.35 + 0.65 * n.z);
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
