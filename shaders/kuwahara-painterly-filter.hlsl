// 絵画調フィルタ(桑原)(HLSL / Shader Model 6.0)
// 桑原フィルタそのもの:4象限それぞれの平均と分散を標本から計算し、
// 分散最小の象限の平均色を選ぶ。輪郭を跨がないので境目が残る。
// On = 1 が技法側、0 が比較側(細部まで写実的な風景)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Radius;  // 象限の半径(UV) (既定 0.04)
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
  float rad = lerp(0.0006, Radius, On);
  float3 bestMean = float3(0.0, 0.0, 0.0);
  float bestVar = 1e9;
  for (int quad = 0; quad < 4; quad++) {
    float2 qc = float2((quad == 1 || quad == 3) ? 1.0 : -1.0, quad >= 2 ? 1.0 : -1.0);
    float3 mean = float3(0.0, 0.0, 0.0);
    float meanSq = 0.0;
    for (int sy = 0; sy < 3; sy++) {
      for (int sx = 0; sx < 3; sx++) {
        float2 q = uv + (qc * 0.5 + float2(float(sx) - 1.0, float(sy) - 1.0) * 0.5) * rad * float2(1.0, 1.45);
        float ridge = 0.58 + 0.13 * sin(q.x * 8.0 + 1.1) + 0.05 * sin(q.x * 21.0);
        float3 scene = lerp(float3(0.98, 0.80, 0.55), float3(0.45, 0.65, 0.90), clamp(q.y, 0.0, 1.0));
        if (q.y < ridge) scene = lerp(float3(0.20, 0.42, 0.28), float3(0.45, 0.62, 0.38), q.y);
        if (q.y < ridge - 0.16) scene = lerp(float3(0.16, 0.34, 0.24), float3(0.55, 0.72, 0.35), q.y * 1.6);
        float sunD = length(float2((q.x - 0.74) * 1.5, q.y - 0.80));
        if (sunD < 0.09) scene = float3(1.0, 0.88, 0.55);
        float detail = 0.06 * sin(q.x * 160.0 + sin(q.y * 130.0) * 3.0) * sin(q.y * 150.0);
        scene += float3(detail, detail, detail);
        mean += scene;
        float lum = dot(scene, float3(0.299, 0.587, 0.114));
        meanSq += lum * lum;
      }
    }
    mean /= 9.0;
    float meanLum = dot(mean, float3(0.299, 0.587, 0.114));
    float variance = meanSq / 9.0 - meanLum * meanLum;
    if (variance < bestVar) { bestVar = variance; bestMean = mean; }
  }
  float3 col = bestMean;
  float value = clamp(bestVar * 40.0, 0.0, 1.0);
    return float4(col, 1.0);
}
