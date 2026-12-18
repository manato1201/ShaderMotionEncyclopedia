// まばたきと視線の跳躍(HLSL / Shader Model 6.0)
// 注視対象4点への視線移動を0.09秒の跳躍として計算し、まばたきの閉じを
// その中心に重ねる。off は滑らかな追従と区間中央のまばたき。
// On = 1 が技法側、0 が比較側(視線が滑らかに流れ、まばたきは別時刻)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Saccade;  // 跳躍にかかる秒数 (既定 0.09)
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
  float2 p = float2(uv.x * 2.0 - 1.0, (uv.y - 0.5) * 1.35);
  float seg = floor(ph * 4.0);
  float lt = frac(ph * 4.0);
  float tgt[4]; tgt[0] = -0.45; tgt[1] = -0.15; tgt[2] = 0.20; tgt[3] = 0.50;
  int si = int(seg);
  int pi = si == 0 ? 3 : si - 1;
  float kJump = smoothstep(0.0, Saccade, lt);
  float kSmooth = smoothstep(0.0, 0.7, lt);
  float irisX = lerp(tgt[pi], tgt[si], On > 0.5 ? kJump : kSmooth);
  float blinkCenter = On > 0.5 ? Saccade * 0.5 : 0.5;
  float lid = exp(-pow((lt - blinkCenter) / 0.055, 2.0));
  float dEye = length(float2(p.x / 0.82, p.y / 0.46)) - 1.0;
  float3 col = lerp(float3(0.85, 0.62, 0.48), float3(0.92, 0.72, 0.58), uv.y);
  col = lerp(col, float3(0.97, 0.95, 0.91), (1.0 - smoothstep(-0.03, 0.03, dEye)));
  float dIris = length(p - float2(irisX, 0.0)) - 0.21;
  col = lerp(col, float3(0.35, 0.22, 0.12), (1.0 - smoothstep(-0.015, 0.015, dIris)));
  float dPupil = length(p - float2(irisX, 0.0)) - 0.09;
  col = lerp(col, float3(0.05, 0.04, 0.03), (1.0 - smoothstep(-0.010, 0.010, dPupil)));
  col += float3(0.5, 0.5, 0.5) * (1.0 - smoothstep(0.0, 0.035, length(p - float2(irisX + 0.07, 0.08))));
  float lidY = lerp(0.62, -0.52, lid);
  float lidMask = smoothstep(lidY - 0.03, lidY + 0.03, p.y) * (1.0 - smoothstep(-0.05, 0.10, dEye));
  col = lerp(col, float3(0.88, 0.66, 0.52), lidMask);
  col = lerp(col, float3(0.45, 0.30, 0.20), (1.0 - smoothstep(0.0, 0.025, abs(p.y - lidY))) * (1.0 - smoothstep(-0.05, 0.10, dEye)) * 0.7);
  float value = lid;
    return float4(col, 1.0);
}
