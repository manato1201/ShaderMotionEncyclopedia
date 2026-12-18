// 次のカードが覗くUI(横スクロールの予告)(HLSL / Shader Model 6.0)
// カード幅と覗き幅(13%)からレイアウトを計算し、送り量に応じて
// カード列を平行移動する。off は全幅カードで次が見えない。
// On = 1 が技法側、0 が比較側(次が見えず送れるか分からない)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Peek;  // 覗き幅(カード幅比) (既定 0.13)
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
  float cardW = On > 0.5 ? 1.0 / (1.0 + Peek) : 1.0;
  float gap = 0.035;
  float scroll = floor(ph * 5.0) + smoothstep(0.55, 0.95, frac(ph * 5.0));
  float x = uv.x + scroll * (cardW + gap);
  float idx = floor(x / (cardW + gap));
  float localX = frac(x / (cardW + gap));
  float inCard = smoothstep(0.0, 0.02, localX) * (1.0 - smoothstep(0.98, 1.0, localX));
  float inY = smoothstep(0.16, 0.19, uv.y) * (1.0 - smoothstep(0.81, 0.84, uv.y));
  float hash = frac(sin(idx * 127.1) * 43758.5453);
  float3 cardCol = lerp(float3(0.20, 0.45, 0.75), float3(0.90, 0.55, 0.25), hash);
  cardCol = lerp(cardCol, float3(0.95, 0.95, 0.97), (1.0 - smoothstep(0.60, 0.62, uv.y)) * 0.9);
  float photo = smoothstep(0.10, 0.12, localX) * (1.0 - smoothstep(0.88, 0.90, localX)) * smoothstep(0.66, 0.68, uv.y) * (1.0 - smoothstep(0.78, 0.80, uv.y));
  cardCol = lerp(cardCol, lerp(float3(0.35, 0.65, 0.85), float3(0.95, 0.75, 0.45), localX), photo);
  float3 col = float3(0.10, 0.11, 0.15);
  col = lerp(col, cardCol, inCard * inY);
  float dots = 0.0;
  for (int k = 0; k < 5; k++) {
    float d = length(float2((uv.x - (0.38 + float(k) * 0.06)) * 1.6, uv.y - 0.08));
    float isActive = abs(float(k) - (scroll - floor(scroll / 5.0) * 5.0)) < 0.5 ? 1.0 : 0.0;
    dots = max(dots, (1.0 - smoothstep(0.010, 0.018, d)) * (0.35 + 0.65 * isActive));
  }
  col = lerp(col, float3(0.95, 0.85, 0.60), dots);
  float value = inCard * inY;
    return float4(col, 1.0);
}
