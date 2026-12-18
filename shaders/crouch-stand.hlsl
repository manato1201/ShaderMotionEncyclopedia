// しゃがみと起き上がりを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: SV_InstanceID の関節 15 個を置き、膝は 2 ボーン IK で解く。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float2   _pad;
};

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float joint : TEXCOORD1; };

float CrouchAmount(float t)
{
    float x = fmod(t, Loop);
    if (x < 1.0) return 0.0;
    if (x < 2.2) { float u = (x - 1.0) / 1.2; return u * u * (3.0 - 2.0 * u); }
    if (x < 3.4) return 1.0;
    if (x < 4.6) { float u = (x - 3.4) / 1.2; return 1.0 - u * u * (3.0 - 2.0 * u); }
    return 0.0;
}

float3 SolveKnee(float3 hip, float3 ankle)
{
    float L1 = 0.46;
    float L2 = 0.46;
    float2 dxy = hip.xy - ankle.xy;
    float len = max(length(dxy), 1e-4);
    float d = clamp(len, 0.1, L1 + L2 - 1e-4);
    float a1 = (L1 * L1 - L2 * L2 + d * d) / (2.0 * d);
    float h = sqrt(max(L1 * L1 - a1 * a1, 0.0));
    float2 u = dxy / len;
    return float3(ankle.xy + u * a1 + float2(u.y, -u.x) * h, hip.z);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float c = CrouchAmount(Time);
    float3 hip = float3(lerp(0.0, -0.18, c), lerp(0.92, 0.52, c), 0.0);
    float lean = lerp(0.05, 0.58, c);
    float3 chest = hip + float3(sin(lean), cos(lean), 0.0) * 0.55;
    float3 head = chest + float3(sin(lean * 0.7), cos(lean * 0.7), 0.0) * 0.34;
    float3 ankleL = float3(0.02, 0.09, 0.15);
    float3 ankleR = float3(0.02, 0.09, -0.15);
    float3 kneeL = SolveKnee(hip + float3(0.0, 0.0, 0.13), ankleL);
    float3 kneeR = SolveKnee(hip + float3(0.0, 0.0, -0.13), ankleR);
    float3 shL = chest + float3(0.0, 0.0, 0.24);
    float3 shR = chest + float3(0.0, 0.0, -0.24);
    float3 wrL = shL + float3(lerp(0.04, 0.46, c), lerp(-0.62, -0.52, c), 0.05);
    float3 wrR = shR + float3(lerp(0.04, 0.46, c), lerp(-0.62, -0.52, c), -0.05);
    float3 joints[15];
    joints[0] = hip; joints[1] = chest; joints[2] = head;
    joints[3] = hip + float3(0.0, 0.0, 0.13); joints[4] = kneeL; joints[5] = ankleL;
    joints[6] = hip + float3(0.0, 0.0, -0.13); joints[7] = kneeR; joints[8] = ankleR;
    joints[9] = shL; joints[10] = lerp(shL, wrL, 0.5) + float3(-0.06, -0.05, 0.07); joints[11] = wrL;
    joints[12] = shR; joints[13] = lerp(shR, wrR, 0.5) + float3(-0.06, -0.05, -0.07); joints[14] = wrR;
    float3 center = joints[min(v.inst, 14u)];
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    o.joint = float(v.inst) / 14.0;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = lerp(float3(0.20, 0.45, 0.75), float3(1.0, 0.62, 0.25), i.joint);
    return float4(base * (0.25 + 0.85 * ndl), 1.0);
}
