// レーザービーム(HLSL / Shader Model 6.0)
// 細い円柱の表面に、法線と視線の角度から芯の白さと縁の色を与え、加算で光の線にする。
// 明滅の時間係数は整数周期なので 4 秒で頭と尻が一致する。uOn = 0 では消える。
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
    float Intensity;
    float3 BeamColor;
    float _pad_BeamColor;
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

float4 PSMain(VSOut i) : SV_Target {
  // 円柱の表面: 法線と視線の角度で芯と縁を決める。真横を向いた面ほど芯が白い
  float3 N = normalize(i.normalW);
  float3 V = normalize(CameraPos - i.posW);
  float facing = abs(dot(N, V));
  float ph = Time / Loop;
  float flicker = 0.88 + 0.12 * sin(ph * 50.2655) + 0.05 * sin(ph * 87.9646 + 1.3);
  float core = pow(facing, 2.0);
  float3 col = lerp(BeamColor, float3(1.0, 1.0, 1.0), core) * Intensity * flicker;
  float alpha = On * clamp(0.25 + 0.75 * core, 0.0, 1.0);
  if (alpha < 0.003) clip(-1.0);
  return float4(col, alpha);
}

