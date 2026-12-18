// ステップ関数のマスク(HLSL / Shader Model 6.0)
// 地形の高さをステップ関数で段々に切り分け、等高線のような帯と境目の線を描く。
// uOn = 0 では高さの色がなめらかなグラデーションになる。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3 CameraPos;
    float _padCam;
    float Time;
    float Loop;
    float On;
    float Steps;
    float Edge;
    float3 LightDir;
    float _pad_LightDir;
    float3 LightColor;
    float _pad_LightColor;
    float3 SkyColor;
    float _pad_SkyColor;
    float3 GroundColor;
    float _pad_GroundColor;
    float3 FogColor;
    float _pad_FogColor;
    float FogNear;
    float FogFar;
};

struct VSIn
{
    float3 pos : POSITION;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 local : TEXCOORD0;
    float2 uv : TEXCOORD1;
    float3 localPos : TEXCOORD2;
    float3 normalW : TEXCOORD3;
    float3 posW : TEXCOORD4;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.local = v.pos.xy;
    o.uv = v.uv;
    o.localPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float hash21(float2 p) {
  float3 p3 = frac(float3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return frac((p3.x + p3.y) * p3.z);
}
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + float2(1.0, 0.0));
  float c = hash21(i + float2(0.0, 1.0));
  float d = hash21(i + float2(1.0, 1.0));
  return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
float3 applyFog(float3 col, float depth) {
  float f = clamp((depth - FogNear) / (FogFar - FogNear), 0.0, 1.0);
  return lerp(col, FogColor, f);
}

float3 ramp(float h) {
  // 高さ 0..1 の色: 砂 → 草 → 森 → 岩 → 雪
  float3 c = lerp(float3(0.88, 0.74, 0.42), float3(0.30, 0.66, 0.28), smoothstep(0.08, 0.3, h));
  c = lerp(c, float3(0.07, 0.34, 0.20), smoothstep(0.38, 0.58, h));
  c = lerp(c, float3(0.42, 0.36, 0.34), smoothstep(0.62, 0.8, h));
  c = lerp(c, float3(0.97, 0.98, 1.0), smoothstep(0.84, 0.95, h));
  return c;
}
float4 PSMain(VSOut i) : SV_Target {
  float h = clamp(i.localPos.y / 1.05, 0.0, 1.0);
  // ステップ化: 高さを段々に切り分ける。On = 0 では連続のまま
  float stepped = floor(h * Steps) / max(Steps - 1.0, 1.0);
  float hh = lerp(h, clamp(stepped, 0.0, 1.0), On);
  float3 col = ramp(hh);
  // 帯の境目の線
  float band = frac(h * Steps);
  float edgeLine = (1.0 - smoothstep(0.0, 0.14, min(band, 1.0 - band))) * Edge * On;
  col = lerp(col, float3(0.08, 0.10, 0.08), clamp(edgeLine, 0.0, 1.0) * 0.85);
  float3 N = normalize(i.normalW);
  float ndl = max(dot(N, normalize(LightDir)), 0.0);
  col *= 0.38 + 0.85 * ndl;
  col = applyFog(col, distance(CameraPos, i.posW));
  return float4(col, 1.0);
}

