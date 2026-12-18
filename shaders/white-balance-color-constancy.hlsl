// ホワイトバランス(白を白く)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 画面の平均色から光源色を推定し、チャンネルゲインで白を白に戻す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「照明が変わっても白いシャツと紙が白く記録される」、On = 0 が「光源の色がかぶる」。
// 近似の明記: 光源推定はグレーワールド仮説(平均色=灰色)の最小形。実際のカメラの推定はより複雑。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 照明が変わっても白いシャツと紙が白く記録される / 0 = 光源の色がかぶる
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
    float warm = tri;
    float3 illuminant = lerp(float3(0.82, 0.90, 1.05), float3(1.10, 0.82, 0.55), warm);
    float3 albedo = float3(0.92, 0.92, 0.90);
    if (uv.x > 0.34 && uv.x < 0.66 && uv.y > 0.28 && uv.y < 0.74) albedo = float3(0.72, 0.28, 0.24);
    if (uv.x >= 0.66 && uv.y > 0.28 && uv.y < 0.74) albedo = float3(0.28, 0.52, 0.72);
    if (uv.y <= 0.28) albedo = float3(0.48, 0.38, 0.28);
    float3 lit = albedo * illuminant;
    float3 grayWorld = illuminant * float3(0.62, 0.60, 0.58);
    float meanGray = (grayWorld.x + grayWorld.y + grayWorld.z) / 3.0;
    float3 gain = float3(meanGray / max(grayWorld.x, 0.01), meanGray / max(grayWorld.y, 0.01), meanGray / max(grayWorld.z, 0.01));
    float3 col = lit * lerp(float3(1.0, 1.0, 1.0), gain, on);
    return clamp3(col);
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
