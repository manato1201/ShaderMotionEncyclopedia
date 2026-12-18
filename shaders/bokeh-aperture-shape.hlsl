// ボケの絞り形状(HLSL / Shader Model 6.0)
// ぼけた光点の形は絞りの開口形状そのもの。六角形の距離場で光点を
// 描き、絞りを開くほど大きく丸に近づける。
// On = 1 が技法側、0 が比較側(円形のボケ)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Blades;  // 絞り羽根の枚数 (既定 6)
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
  float3 col = lerp(float3(0.04, 0.05, 0.12), float3(0.10, 0.13, 0.28), uv.y);
  float openK = 0.5 + 0.5 * sin(ph * TAU);
  float radius = lerp(0.045, 0.105, openK);
  float value = 0.0;
  for (int k = 0; k < 42; k++) {
    float h1 = frac(sin(float(k) * 127.1) * 43758.5453);
    float h2 = frac(sin(float(k) * 311.7) * 12543.123);
    float2 center = float2(0.06 + h1 * 0.88, 0.12 + h2 * 0.72);
    float2 dp = float2((uv.x - center.x) * 1.55, uv.y - center.y);
    float dist = length(dp);
    float ang = atan2(dp.y, dp.x);
    float sector = TAU / Blades;
    float polyR = radius * cos(sector * 0.5) / max(cos(ang - floor(ang / sector) * sector - sector * 0.5), 0.35);
    float shapeR = On > 0.5 ? lerp(polyR, radius, openK * 0.55) : radius;
    float mask = smoothstep(shapeR, shapeR - 0.012, dist);
    float3 lightCol = lerp(float3(1.0, 0.75, 0.40), float3(0.55, 0.80, 1.0), h2);
    col += lightCol * mask * 0.55;
    value = max(value, mask);
  }
  col = col / (1.0 + col * 0.35);
    return float4(col, 1.0);
}
