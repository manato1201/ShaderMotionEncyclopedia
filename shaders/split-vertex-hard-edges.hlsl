// 鋭い稜線の陰影(硬いエッジ)(HLSL / Shader Model 6.0)
// 八面体の距離場を描き、面法線(稜線で不連続)と滑らかな法線を比べる。
// 頂点複製で法線を分けることが硬いエッジの芯。
// On = 1 が技法側、0 が比較側(全体が滑らかで柔らかく見える)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Radius;  // 八面体の半径 (既定 1.05)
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
  float rot = ph * TAU;
  float3 ro = float3(sin(rot) * 3.4, 1.0, cos(rot) * 3.4);
  float3 fwd = normalize(float3(0.0, 0.1, 0.0) - ro);
  float3 right = normalize(cross(fwd, float3(0.0, 1.0, 0.0)));
  float3 upv = cross(right, fwd);
  float3 rd = normalize(fwd * 1.35 + right * (uv.x - 0.5) * 1.7 + upv * (uv.y - 0.5) * 1.05);
  float tHit = 0.0;
  float hit = 0.0;
  for (int k = 0; k < 90; k++) {
    float3 q = ro + rd * tHit;
    float d = (abs(q.x) + abs(q.y - 0.1) + abs(q.z) - Radius) * 0.57735027;
    if (d < 0.0015) { hit = 1.0; break; }
    tHit += max(d * 0.9, 0.004);
    if (tHit > 10.0) break;
  }
  float3 col = lerp(float3(0.10, 0.12, 0.18), float3(0.40, 0.50, 0.65), uv.y);
  float value = 0.0;
  if (hit > 0.5) {
    float3 q = ro + rd * tHit;
    float3 faceN = normalize(float3(sign(q.x), sign(q.y - 0.1), sign(q.z)));
    float3 smoothN = normalize(float3(q.x, q.y - 0.1, q.z));
    float3 nrm = On > 0.5 ? faceN : smoothN;
    float3 lightDir = normalize(float3(-0.45, 0.8, 0.55));
    float ndl = max(dot(nrm, lightDir), 0.0);
    float3 hv = normalize(lightDir - rd);
    float spec = pow(max(dot(nrm, hv), 0.0), 60.0);
    col = float3(0.30, 0.55, 0.85) * (0.22 + 0.85 * ndl) + float3(1.0, 1.0, 1.0) * spec * 0.8;
    value = ndl;
  }
    return float4(col, 1.0);
}
