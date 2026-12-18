// よろけ回復(足首・股関節・踏み出し)(HLSL / Shader Model 6.0)
// 押す強さ3段階で対処を切り替える姿勢計算。足首は足首回りの傾き、
// 股関節は体幹の逆傾きと腕振り、踏み出しは支持基底を移す足の移動で表す。
// On = 1 が技法側、0 が比較側(いつも足首だけで受けて倒れる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Push;  // 押しの強さの倍率 (既定 1)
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
  float2 p = float2(uv.x * 2.0 - 1.0, uv.y * 1.7 - 0.12);
  float level = floor(ph * 3.0);
  float lt = frac(ph * 3.0);
  float push = Push * exp(-lt * 3.5) * sin(min(lt * 3.0, 1.0) * 3.14159265);
  float strategy = On > 0.5 ? level : 0.0;
  float lean = push * (0.16 + level * 0.20);
  if (strategy > 0.5 && strategy < 1.5) lean = push * 0.30;
  if (strategy > 1.5) lean = push * 0.22;
  float2 ankle = float2(-0.08, 0.07);
  float stepK = strategy > 1.5 ? smoothstep(0.08, 0.42, lt) : 0.0;
  float2 hip = ankle + float2(sin(lean), cos(lean)) * 0.82;
  hip.x += 0.30 * stepK;
  float trunk = lean;
  if (strategy > 0.5 && strategy < 1.5) trunk = lean - push * 0.62;
  float2 shoulder = hip + float2(sin(trunk), cos(trunk)) * 0.72;
  float2 head = shoulder + float2(sin(trunk), cos(trunk)) * 0.30;
  float armSwing = strategy > 0.5 && strategy < 1.5 ? push * 1.5 : push * 0.35;
  float2 elbowL = shoulder + float2(sin(trunk + 0.5 + armSwing), -cos(trunk + 0.5 + armSwing)) * 0.34;
  float2 handL = elbowL + float2(sin(trunk + 0.9 + armSwing * 1.3), -cos(trunk + 0.9 + armSwing * 1.3)) * 0.30;
  float2 elbowR = shoulder + float2(sin(trunk - 0.5 - armSwing), -cos(trunk - 0.5 - armSwing)) * 0.34;
  float2 handR = elbowR + float2(sin(trunk - 0.9 - armSwing * 1.3), -cos(trunk - 0.9 - armSwing * 1.3)) * 0.30;
  float2 stepFoot = float2(ankle.x + 0.42 * stepK, 0.07 + sin(stepK * 3.14159265) * 0.16);
  float2 kneeA = lerp(ankle, hip, 0.52) + float2(0.03, 0.0);
  float2 kneeB = lerp(stepFoot, hip, 0.52) + float2(0.05, 0.0);
  float2 segA[10]; float2 segB[10];
  segA[0] = ankle; segB[0] = kneeA;
  segA[1] = kneeA; segB[1] = hip;
  segA[2] = stepFoot; segB[2] = kneeB;
  segA[3] = kneeB; segB[3] = hip;
  segA[4] = hip; segB[4] = shoulder;
  segA[5] = shoulder; segB[5] = head;
  segA[6] = shoulder; segB[6] = elbowL;
  segA[7] = elbowL; segB[7] = handL;
  segA[8] = shoulder; segB[8] = elbowR;
  segA[9] = elbowR; segB[9] = handR;
  float dBody = 10.0;
  for (int k = 0; k < 10; k++) {
    float2 pa = p - segA[k];
    float2 ba = segB[k] - segA[k];
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
    dBody = min(dBody, length(pa - ba * h));
  }
  float dHead = abs(length(p - (head + float2(sin(trunk), cos(trunk)) * 0.13)) - 0.13);
  float dGround = abs(p.y);
  float baseL = ankle.x - 0.14;
  float baseR = ankle.x + 0.16 + 0.42 * stepK;
  float dBase = length(float2(max(max(baseL - p.x, p.x - baseR), 0.0), p.y + 0.045));
  float3 col = lerp(float3(0.10, 0.13, 0.20), float3(0.55, 0.68, 0.82), uv.y);
  col = lerp(col, float3(0.25, 0.22, 0.18), (1.0 - smoothstep(0.004, 0.012, dGround)));
  col = lerp(col, float3(0.20, 0.75, 0.55), (1.0 - smoothstep(0.012, 0.030, dBase)) * 0.85);
  float3 suit = level < 0.5 ? float3(0.20, 0.55, 0.85) : (level < 1.5 ? float3(0.90, 0.60, 0.20) : float3(0.85, 0.30, 0.35));
  col = lerp(col, suit, (1.0 - smoothstep(0.030, 0.045, dBody)));
  col = lerp(col, float3(0.96, 0.80, 0.64), (1.0 - smoothstep(0.008, 0.020, dHead)));
  float value = push;
    return float4(col, 1.0);
}
