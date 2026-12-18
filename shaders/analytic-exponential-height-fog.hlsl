// 高度霧(谷に溜まる霧)(HLSL / Shader Model 6.0)
// 密度が高度で指数減衰する霧の光学的厚さを視線に沿って解析積分する。
// 谷は濃く山頂は晴れる。off は距離だけの一様霧。
// On = 1 が技法側、0 が比較側(一様な霧で山頂まで霞む)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float ScaleHeight;  // 霧のスケールハイト (既定 0.62)
    float Density;  // 地表付近の霧密度 (既定 0.55)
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
  float camY = 1.45;
  float3 col = lerp(float3(0.98, 0.85, 0.62), float3(0.45, 0.68, 0.90), uv.y);
  for (int layer = 0; layer < 4; layer++) {
    float dist = 14.0 - float(layer) * 3.2;
    float baseY = 0.10 + float(layer) * 0.05;
    float ridge = baseY + 0.42 * exp(-pow((uv.x - 0.22 - float(layer) * 0.19) * 2.6, 2.0))
                + 0.34 * exp(-pow((uv.x - 0.78 + float(layer) * 0.07) * 3.1, 2.0));
    float mask = (1.0 - smoothstep(-0.008, 0.008, uv.y - ridge));
    float surfY = ridge * 4.2;
    float dy = surfY - camY;
    float tau = 0.0;
    if (On > 0.5) {
      if (abs(dy) < 0.001) {
        tau = Density * exp(-camY / ScaleHeight) * dist;
      } else {
        tau = Density * exp(-camY / ScaleHeight) * (ScaleHeight / dy) * (1.0 - exp(-dy / ScaleHeight)) * dist / max(dist, 0.001) * dist * 0.14;
      }
    } else {
      tau = Density * dist * 0.11;
    }
    float fogF = 1.0 - exp(-max(tau, 0.0));
    float3 rock = lerp(float3(0.20, 0.32, 0.30), float3(0.42, 0.52, 0.55), float(layer) * 0.22);
    float3 fogCol = float3(0.92, 0.94, 0.96);
    float3 layerCol = lerp(rock, fogCol, clamp(fogF, 0.0, 1.0));
    col = lerp(col, layerCol, mask);
    if (layer == 3) {
      float lamp = (1.0 - smoothstep(0.008, 0.020, length(float2((uv.x - 0.62) * 1.6, uv.y - 0.78))));
      col += float3(1.0, 0.80, 0.45) * lamp * (0.75 + 0.25 * sin(ph * TAU));
    }
  }
  float value = exp(-uv.y * 4.2 / ScaleHeight);
    return float4(col, 1.0);
}
