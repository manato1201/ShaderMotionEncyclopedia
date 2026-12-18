// 方向ブラー(HLSL / Shader Model 6.0)
// 決めた方向に沿って 17 点を三角の重みで平均し、流れる筋を作る。
// 受け取る絵は線形の HDR(舞台の描画先)。uOn = 0 ではぼかしなし。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3 CameraPos;
    float _padCam;
    float2 Res;
    float LengthPx;
    float Angle;
    float Amount;
    float On;
};

Texture2D tScene : register(t0);
SamplerState SceneSampler : register(s0);

struct VSIn
{
    float3 pos : POSITION;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv : TEXCOORD0;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.uv = v.uv;
    return o;
}


float4 PSMain(VSOut i) : SV_Target {
  float3 c = tScene.Sample(SceneSampler, i.uv).rgb;
  if (On > 0.5) {
    float2 dir = float2(cos(Angle), sin(Angle));
    float2 stepUv = dir * (LengthPx / Res.x) / 16.0;
    float3 sum = float3(0.0, 0.0, 0.0);
    float wsum = 0.0;
    for (int k = -8; k <= 8; k++) {
      float fi = float(k);
      float w = 1.0 - abs(fi) / 9.0; // 中心ほど重い三角の重み
      sum += tScene.Sample(SceneSampler, i.uv + stepUv * fi).rgb * w;
      wsum += w;
    }
    c = lerp(c, sum / max(wsum, 0.001), Amount);
  }
  return float4(c, 1.0);
}

