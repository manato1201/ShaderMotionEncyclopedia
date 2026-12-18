// すりガラスのぼけた透過(HLSL / Shader Model 6.0)
// 微小面の傾き分布(WalterのGGX型)から屈折方向のばらつきを標本化し、
// 向こうの景色を平均してぼかす。粗さで広がりが変わる。
// On = 1 が技法側、0 が比較側(透明で向こうがはっきり見える)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Roughness;  // 粗さ(0.45〜0.85) (既定 0.65)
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
  float rough = lerp(0.45, 0.85, 1.0 - abs(1.0 - 2.0 * ph)) * (Roughness / 0.65);
  float3 accum = float3(0.0, 0.0, 0.0);
  for (int k = 0; k < 16; k++) {
    float xi1 = (float(k) + 0.5) / 16.0;
    float xi2 = frac(float(k) * 0.6180339887);
    float slope = rough * sqrt(xi1 / max(1.0 - xi1, 0.001));
    slope = min(slope, 2.2);
    float ang = xi2 * TAU;
    float2 offset = float2(cos(ang), sin(ang)) * slope * 0.045;
    if (On < 0.5) offset = float2(0.0, 0.0);
    float2 q = uv + offset;
    float3 scene = lerp(float3(0.45, 0.68, 0.92), float3(0.85, 0.92, 0.98), q.y);
    float ridge = 0.52 + 0.15 * sin(q.x * 7.0 + 1.0);
    if (q.y < ridge) scene = lerp(float3(0.22, 0.45, 0.30), float3(0.50, 0.68, 0.40), q.y);
    float sunD = length(float2((q.x - 0.72) * 1.5, q.y - 0.80));
    if (sunD < 0.085) scene = float3(1.0, 0.88, 0.55);
    float trunk = abs(q.x - 0.30) < 0.018 && q.y < 0.62 ? 1.0 : 0.0;
    if (trunk > 0.5) scene = float3(0.35, 0.24, 0.16);
    float crown = length(float2((q.x - 0.30) * 1.5, q.y - 0.68)) < 0.14 ? 1.0 : 0.0;
    if (crown > 0.5) scene = float3(0.18, 0.48, 0.26);
    accum += scene;
  }
  float3 col = accum / 16.0;
  float frame = (1.0 - smoothstep(0.006, 0.015, abs(max(abs(uv.x - 0.5), abs(uv.y - 0.5)) - 0.48)));
  col = lerp(col, float3(0.25, 0.22, 0.20), frame);
  float value = rough;
    return float4(col, 1.0);
}
