// 速度を保つマッチ遷移(HLSL / Shader Model 6.0)
// 放物線の位置・速度をカットの前後で連続させる。背景だけが替わる。
// off はカットで水平速度を反転・増幅する。
// On = 1 が技法側、0 が比較側(カットで速度が跳んで切れる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float SpeedX;  // 水平速度 (既定 3.1)
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn In)
{
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(In.pos, 1.0)));
    Out.uv = In.uv;
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    float2 uv = In.uv;
    float ph = frac(Time / Loop);
  float tSec = ph * 4.0;
  float night = tSec >= 2.0 ? 1.0 : 0.0;
  float3 col = lerp(lerp(float3(0.55, 0.78, 0.92), float3(0.85, 0.92, 0.98), uv.y),
                 lerp(float3(0.05, 0.07, 0.16), float3(0.12, 0.16, 0.32), uv.y), night);
  float ground = (1.0 - smoothstep(0.19, 0.20, uv.y));
  col = lerp(col, lerp(float3(0.35, 0.60, 0.35), float3(0.16, 0.17, 0.22), night), ground);
  float value = 0.0;
  for (int k = 8; k >= 0; k--) {
    float bt = tSec - float(k) * 0.09;
    float lt = bt - floor(bt / 4.0) * 4.0;
    float segT = frac(lt);
    float by = 0.24 + 0.52 * 4.0 * segT * (1.0 - segT);
    float bx = 0.08 + SpeedX * 0.068 * lt;
    if (On < 0.5 && lt >= 2.0) {
      float after = lt - 2.0;
      bx = 0.08 + SpeedX * 0.068 * 2.0 - SpeedX * 0.05 * after;
      float seg2 = frac(2.0 + after * 1.6);
      by = 0.24 + 0.52 * 4.0 * seg2 * (1.0 - seg2);
    }
    float d = length(float2((uv.x - bx) * 1.55, uv.y - by)) - (k == 0 ? 0.055 : 0.040);
    float mask = (1.0 - smoothstep(-0.012, 0.012, d));
    float3 ballCol = k == 0 ? float3(0.88, 0.32, 0.26) : float3(0.95, 0.62, 0.35);
    col = lerp(col, ballCol, mask * (k == 0 ? 1.0 : 0.45));
    if (k == 0) value = mask;
  }
    return float4(col, 1.0);
}
