// 手続き的歩行の足配置(HLSL / Shader Model 6.0)
// 足の置き場所を石段の高さ関数に合わせて決め、接地中は足を固定して
// 体が進む。off は平地の高さで置く。
// On = 1 が技法側、0 が比較側(平地の高さで足が浮く・めり込む)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float StepHeight;  // 石段1段の高さ (既定 0.16)
    float Count;  // 既定 64
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float bodyX = -1.55 + ph * 3.1;
  float bodyStep = clamp(floor((bodyX + 2.2) / 0.62), 0.0, 8.0);
  float hipY = bodyStep * StepHeight + 1.02 + abs(sin(ph * TAU * 4.0)) * 0.045;
  float3 pos = float3(0.0, 0.0, 0.0);
  float isStep = 0.0;
  if (u > 0.86) {
    float s = floor((u - 0.86) / 0.14 * 8.999);
    pos = float3(-2.2 + (s + 0.5) * 0.62, s * StepHeight + 0.03, 0.45);
    isStep = 1.0;
  } else {
    float leg = u < 0.43 ? 0.0 : 1.0;
    float along = leg < 0.5 ? u / 0.43 : (u - 0.43) / 0.43;
    float legPhase = frac(ph * 4.0 + leg * 0.5);
    float stride = 1.24;
    float2 foot = float2(0.0, 0.0);
    if (legPhase < 0.55) {
      float k = legPhase / 0.55;
      float fx = bodyX + stride * (0.5 - k);
      float fh = clamp(floor((fx + 2.2) / 0.62), 0.0, 8.0) * StepHeight;
      foot = float2(fx, On > 0.5 ? fh : 0.35);
    } else {
      float k = (legPhase - 0.55) / 0.45;
      float xFrom = bodyX - stride * 0.5;
      float xTo = bodyX + stride * 0.5 + stride * 0.55;
      float fx = lerp(xFrom, xTo, k);
      float hFrom = clamp(floor((xFrom + 2.2) / 0.62), 0.0, 8.0) * StepHeight;
      float hTo = clamp(floor((xTo + 2.2) / 0.62), 0.0, 8.0) * StepHeight;
      float fy = On > 0.5 ? lerp(hFrom, hTo, k) + sin(k * 3.14159265) * 0.22 : 0.35 + sin(k * 3.14159265) * 0.22;
      foot = float2(fx, fy);
    }
    float2 hip = float2(bodyX, hipY);
    float2 knee = lerp(hip, foot, 0.5) + float2(0.14, 0.05);
    float2 p2 = along < 0.5 ? lerp(hip, knee, along * 2.0) : lerp(knee, foot, along * 2.0 - 1.0);
    pos = float3(p2.x, p2.y, leg < 0.5 ? 0.16 : -0.16);
  }
  float3 center = pos;
  float shade = u;
  float pscale = isStep > 0.5 ? 1.3 : 1.0;
  float3 col = isStep > 0.5 ? float3(0.42, 0.38, 0.34) : (u < 0.43 ? float3(0.18, 0.29, 0.42) : float3(0.32, 0.47, 0.62));
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
