// 差集合で彫り込む(CSG)(HLSL / Shader Model 6.0)
// 箱の距離場から円筒と球の距離場を max(d, -tool) で引く差集合を
// レイマーチングで描く。off は引かず、道具の体積を色で示すだけ。
// On = 1 が技法側、0 が比較側(道具が通り過ぎるだけ)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float ToolRadius;  // 円筒の道具の半径 (既定 0.34)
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
  float3 ro = float3(sin(ph * TAU) * 0.55, 0.65, 3.5);
  float3 rd = normalize(float3((uv.x - 0.5) * 1.7, (uv.y - 0.5) * 1.05 - 0.12, -1.3));
  float3 sphC = float3(lerp(-1.7, 0.55, smoothstep(0.05, 0.55, ph)) + smoothstep(0.8, 1.0, ph) * 1.2, 0.42, 0.25);
  float tHit = 0.0;
  float hit = 0.0;
  float toolIn = 0.0;
  for (int k = 0; k < 80; k++) {
    float3 q = ro + rd * tHit;
    float3 bq = abs(q) - float3(0.88, 0.66, 0.66);
    float dBox = length(max(bq, float3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
    float dCyl = length(float2(q.y, q.z) - float2(0.05, 0.0)) - ToolRadius;
    float dSph = length(q - sphC) - 0.42;
    float d = dBox;
    if (On > 0.5) d = max(d, max(-dCyl, -dSph));
    if (d < 0.0015) { hit = 1.0; toolIn = (dCyl < 0.0 || dSph < 0.0) ? 1.0 : 0.0; break; }
    tHit += max(d * 0.85, 0.004);
    if (tHit > 9.0) break;
  }
  float3 col = lerp(float3(0.12, 0.15, 0.22), float3(0.45, 0.58, 0.72), uv.y);
  float value = 0.0;
  if (hit > 0.5) {
    float3 q = ro + rd * tHit;
    float3 grad = float3(0.0, 0.0, 0.0);
    for (int a = 0; a < 3; a++) {
      float3 e = float3(a == 0 ? 0.002 : 0.0, a == 1 ? 0.002 : 0.0, a == 2 ? 0.002 : 0.0);
      float3 qp = q + e;
      float3 bq = abs(qp) - float3(0.88, 0.66, 0.66);
      float dBox = length(max(bq, float3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
      float dCyl = length(float2(qp.y, qp.z) - float2(0.05, 0.0)) - ToolRadius;
      float dSph = length(qp - sphC) - 0.42;
      float d = dBox;
      if (On > 0.5) d = max(d, max(-dCyl, -dSph));
      if (a == 0) grad.x = d;
      if (a == 1) grad.y = d;
      if (a == 2) grad.z = d;
    }
    float3 nrm = normalize(grad + float3(0.0001, 0.0001, 0.0001));
    float ndl = max(dot(nrm, normalize(float3(-0.45, 0.8, 0.55))), 0.0);
    float3 stone = float3(0.62, 0.58, 0.52) * (0.92 + 0.08 * sin(q.x * 22.0 + q.y * 17.0));
    col = stone * (0.28 + 0.85 * ndl);
    if (On < 0.5 && toolIn > 0.5) col = lerp(col, float3(0.90, 0.45, 0.20), 0.55);
    value = clamp(1.0 - tHit / 7.0, 0.0, 1.0);
  }
    return float4(col, 1.0);
}
