// モーションキャプチャのマーカー位置を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: SV_InstanceID の関節 15 点。演技は膝上げと腕振り(2 周期/ループ)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float2   _pad;
};

static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float joint : TEXCOORD1; };

VSOut VSMain(VSIn v)
{
    VSOut o;

  float a = fmod(Time, Loop) / Loop * TAU * 2.0;
  float bob = abs(sin(a)) * 0.07;
  float3 hip = float3(0.0, 0.94 + bob, 0.0);
  float3 chest = float3(sin(a) * 0.05, 1.46 + bob, 0.0);
  float3 head = float3(sin(a) * 0.07, 1.78 + bob, 0.0);
  float liftL = pow(max(sin(a), 0.0), 1.5);
  float liftR = pow(max(-sin(a), 0.0), 1.5);
  float3 joints[15];
  joints[0] = hip; joints[1] = chest; joints[2] = head;
  joints[3] = hip + float3(0.0, 0.0, 0.13);
  joints[4] = float3(0.10 + liftL * 0.38, 0.52 + liftL * 0.34 + bob * 0.4, 0.16);
  joints[5] = float3(0.02 + liftL * 0.30, 0.09 + liftL * 0.42, 0.17);
  joints[6] = hip + float3(0.0, 0.0, -0.13);
  joints[7] = float3(0.10 + liftR * 0.38, 0.52 + liftR * 0.34 + bob * 0.4, -0.16);
  joints[8] = float3(0.02 + liftR * 0.30, 0.09 + liftR * 0.42, -0.17);
  float swL = -sin(a);
  float swR = sin(a);
  joints[9] = chest + float3(0.0, 0.0, 0.24);
  joints[10] = joints[9] + float3(swL * 0.30, -0.28 + abs(swL) * 0.10, 0.10);
  joints[11] = joints[10] + float3(swL * 0.34, -0.22 + abs(swL) * 0.22, 0.06);
  joints[12] = chest + float3(0.0, 0.0, -0.24);
  joints[13] = joints[12] + float3(swR * 0.30, -0.28 + abs(swR) * 0.10, -0.10);
  joints[14] = joints[13] + float3(swR * 0.34, -0.22 + abs(swR) * 0.22, -0.06);

    o.pos = mul(ViewProj, float4(joints[min(v.inst, 14u)] + v.pos, 1.0));
    o.normalW = v.normal;
    o.joint = float(v.inst) / 14.0;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = lerp(float3(0.95, 0.95, 0.95), float3(0.30, 0.90, 0.85), i.joint);
    return float4(base * (0.35 + 0.75 * ndl), 1.0);
}
