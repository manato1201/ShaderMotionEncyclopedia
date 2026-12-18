// 歩行の足裏ローリング(踵から爪先へ)(HLSL / Shader Model 6.0)
// 接地した足の支点が踵→足裏→爪先へ移り、ベルト速度で足が運ばれる。
// off は足首回転だけで爪先が滑る。
// On = 1 が技法側、0 が比較側(足首だけで回して爪先が滑る)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float BeltSpeed;  // ベルト速度 (既定 1.1)
    float Count;  // 既定 48
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float gait = frac(ph * 2.0);
  float stanceK = gait < 0.6 ? gait / 0.6 : 0.0;
  float swingK = gait >= 0.6 ? (gait - 0.6) / 0.4 : 0.0;
  float footX = 0.0;
  float pitch = 0.0;
  float lift = 0.0;
  if (gait < 0.6) {
    footX = lerp(0.55, -0.55, stanceK);
    pitch = On > 0.5 ? lerp(0.42, -0.63, stanceK) : sin(stanceK * 3.14159265) * 0.35;
  } else {
    footX = lerp(-0.55, 0.55, swingK);
    lift = sin(swingK * 3.14159265) * 0.30;
    pitch = lerp(-0.63, 0.42, swingK) * (On > 0.5 ? 1.0 : 0.4);
  }
  float beltShift = frac(ph * BeltSpeed * 0.5);
  float3 pos = float3(0.0, 0.0, 0.0);
  float isBelt = 0.0;
  float isPivot = 0.0;
  if (u > 0.80) {
    float s = (u - 0.80) / 0.20;
    float bx = frac(s + beltShift) * 3.4 - 1.7;
    pos = float3(bx, 0.16, 0.38);
    isBelt = 1.0;
  } else if (u > 0.74) {
    pos = float3(footX + (stanceK - 0.5) * 0.72, 0.20, 0.0);
    isPivot = 1.0;
  } else if (u < 0.42) {
    float s = u / 0.42;
    float2 local = float2((s - 0.5) * 0.72, 0.06);
    pos = float3(footX + local.x * cos(pitch) - local.y * sin(pitch),
               0.18 + lift + local.x * sin(pitch) + local.y * cos(pitch), 0.0);
  } else {
    float s = (u - 0.42) / 0.32;
    float2 ankle = float2(footX - 0.18 * cos(pitch), 0.30 + lift);
    pos = float3(ankle.x + sin(s * 0.45) * 0.35, ankle.y + s * 1.0, 0.0);
  }
  float3 center = pos;
  float shade = u;
  float pscale = isPivot > 0.5 ? 1.7 : 1.0;
  float3 col = isPivot > 0.5 ? float3(0.95, 0.76, 0.30) : (isBelt > 0.5 ? float3(0.30, 0.32, 0.38) : (u < 0.42 ? float3(0.70, 0.23, 0.18) : float3(0.25, 0.45, 0.70)));
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
