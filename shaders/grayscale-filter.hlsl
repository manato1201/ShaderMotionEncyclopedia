// グレースケール(HLSL / Shader Model 6.0)
// 描いた絵の色から Rec.709 の輝度係数で明るさだけを取り出し、色味を捨てる。
// 受け取る絵は線形の HDR(舞台の描画先)。uOn = 0 ではカラーのまま。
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
    float Amount;
    float Contrast;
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
  // Rec.709 の輝度係数で明るさだけを取り出す
  float luma = dot(c, float3(0.2126, 0.7152, 0.0722));
  float3 gray = float3(luma, luma, luma);
  gray = (gray - 0.5) * Contrast + 0.5;
  float3 col = lerp(c, gray, Amount * On);
  return float4(col, 1.0);
}

