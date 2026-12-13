// 姿勢で止める(ホールド)を頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。主役の箱だけを時間の式で動かす。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Motion : register(b0)
{
    float4x4 WorldViewProj;
    float4x4 World;
    float    Time;    // 秒
    float    Loop;    // ループの長さ(秒)
    float2   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  mask    : TEXCOORD1;
};


float poseAngle(float t) { float seg = floor(fmod(t, Loop) / 1.5); float local = fmod(t, Loop) - seg * 1.5; float a0 = seg < 0.5 ? -50.0 : seg < 1.5 ? 10.0 : seg < 2.5 ? 55.0 : -15.0; float a1 = seg < 0.5 ? 10.0 : seg < 1.5 ? 55.0 : seg < 2.5 ? -15.0 : -50.0; float u = local < 1.0 ? 0.0 : smoothstep(1.0, 1.5, local); return radians(lerp(a0, a1, u)); }

VSOut VSMain(VSIn v)
{
    float3 pos = v.pos;
    float mask = (abs(v.pos.x) < 0.31 && v.pos.y > 0.0 && v.pos.y < 1.61 && abs(v.pos.z) < 0.31) ? 1.0 : 0.0;
    float ang = -poseAngle(Time) * mask; float c = cos(ang); float s = sin(ang); pos.xy = float2(c * pos.x - s * pos.y, s * pos.x + c * pos.y);
    VSOut o;
    o.pos = mul(WorldViewProj, float4(pos, 1.0));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.mask = mask;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 baseCol = lerp(float3(0.55, 0.57, 0.60), float3(1.0, 0.69, 0.34), i.mask);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
