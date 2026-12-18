// レンズ歪み補正(樽型に曲がった直線を戻す)(HLSL / Shader Model 6.0)
// 半径の3次式 r(1+k1 r^2) の歪みモデル。on は固定点反復で逆写像を
// 解いて標本座標を引き直し、直線を戻す。
// On = 1 が技法側、0 が比較側(直線が樽型に曲がっている)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float K1;  // 歪み係数k1 (既定 -0.32)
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
  float2 p = (uv - 0.5) * 2.0;
  p.x *= 1.45;
  float r2 = dot(p, p);
  float2 q = p * (1.0 + K1 * r2);
  if (On > 0.5) {
    q = p;
    for (int k = 0; k < 5; k++) {
      q = p / max(1.0 + K1 * dot(q, q), 0.25);
    }
  }
  float2 g = float2(q.x / 1.45 * 0.5 + 0.5 + 0.04 * sin(ph * TAU), q.y * 0.5 + 0.5);
  float2 cell = abs(frac(g * float2(9.0, 7.0)) - 0.5);
  float lineMask = smoothstep(0.46, 0.50, max(cell.x, cell.y));
  float win = (frac(g.x * 9.0) > 0.25 && frac(g.x * 9.0) < 0.75 && frac(g.y * 7.0) > 0.25 && frac(g.y * 7.0) < 0.75) ? 1.0 : 0.0;
  float3 col = lerp(float3(0.55, 0.68, 0.85), float3(0.30, 0.42, 0.60), g.y);
  col = lerp(col, float3(0.82, 0.78, 0.70), (1.0 - smoothstep(-0.02, 0.02, abs(g.y - 0.52) - 0.48)));
  col = lerp(col, float3(0.25, 0.38, 0.55), win * 0.85);
  col = lerp(col, float3(0.16, 0.14, 0.12), lineMask);
  float frame = (1.0 - smoothstep(0.004, 0.012, abs(max(abs(uv.x - 0.5), abs(uv.y - 0.5)) - 0.485)));
  col = lerp(col, float3(0.08, 0.08, 0.10), frame);
  float value = clamp(r2 * 0.5, 0.0, 1.0);
    return float4(col, 1.0);
}
