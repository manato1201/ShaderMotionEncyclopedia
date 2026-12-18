// 肘が逆に曲がらない関節制限(HLSL / Shader Model 6.0)
// 2ボーンIKの肘角度に下限0°を課し、不足分を肩の回転で補う。
// off は制限なしで肘が逆向きに折れる。
// On = 1 が技法側、0 が比較側(肘が逆に折れる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float LimitDeg;  // 肘の角度の下限(度) (既定 0)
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
  float2 shoulder = float2(-0.95, 1.35);
  float reach = 0.65 + (1.0 - abs(1.0 - 2.0 * ph)) * 1.15;
  float2 target = float2(-0.95 + reach, 1.35 + sin(ph * TAU) * 0.30);
  float l1 = 0.72;
  float l2 = 0.68;
  float2 toT = target - shoulder;
  float d = clamp(length(toT), 0.2, l1 + l2 - 0.001);
  float2 dir = toT / max(length(toT), 0.00001);
  float cosElbow = clamp((l1 * l1 + l2 * l2 - d * d) / (2.0 * l1 * l2), -1.0, 1.0);
  float elbowInterior = acos(cosElbow);
  float bend = 3.14159265 - elbowInterior;
  float bendSigned = On > 0.5 ? max(bend, LimitDeg * 0.01745329) : -bend * 0.85;
  float cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0);
  float angA = acos(cosA);
  float baseAng = atan2(dir.y, dir.x);
  float shoulderComp = On > 0.5 ? 0.0 : angA * 1.6;
  float2 elbow = shoulder + float2(cos(baseAng - angA + shoulderComp), sin(baseAng - angA + shoulderComp)) * l1;
  float foreAng = baseAng - angA + shoulderComp + bendSigned;
  float2 hand = elbow + float2(cos(foreAng), sin(foreAng)) * l2;
  if (On > 0.5) hand = shoulder + dir * d;
  float2 pos = float2(0.0, 0.0);
  float isTarget = 0.0;
  if (u > 0.94) { pos = target; isTarget = 1.0; }
  else if (u < 0.47) pos = lerp(shoulder, elbow, u / 0.47);
  else pos = lerp(elbow, hand, (u - 0.47) / 0.47);
  float3 center = float3(pos.x, pos.y, 0.0);
  float shade = u;
  float pscale = isTarget > 0.5 ? 1.6 : 1.0;
  float3 col = isTarget > 0.5 ? float3(0.95, 0.65, 0.25) : lerp(float3(0.25, 0.45, 0.75), float3(0.88, 0.66, 0.50), u);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
