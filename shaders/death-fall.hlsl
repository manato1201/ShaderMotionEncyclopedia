// 倒れるモーションを頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// 倒れ具合 value(0=直立、1=倒れた)で主役の箱を足元中心に前へ倒す。落下は二乗で加速する。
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

float ValueAt(float ph)
{
    float tt = ph * 6.0;
    if (tt < 1.0) return 0.0;
    if (tt < 1.9) { float u = (tt - 1.0) / 0.9; return u * u; }
    if (tt < 4.2)
    {
        float u = tt - 1.9;
        float bounce = 0.102 * exp(-2.6 * u) * sin(u * 13.0);
        return 1.0 - max(bounce, 0.0);
    }
    if (tt < 5.4) { float u = (tt - 4.2) / 1.2; return 1.0 - u * u * (3.0 - 2.0 * u); }
    return 0.0;
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 pos = v.pos;
    float mask = (abs(v.pos.x) < 0.31 && v.pos.y > 0.0 && v.pos.y < 1.61 && abs(v.pos.z) < 0.31) ? 1.0 : 0.0;
    float ph = fmod(Time, Loop) / Loop;
    float value = ValueAt(ph);
    if (mask > 0.5)
    {
        float ang = 1.5359 * value;
        float2 q = float2(pos.z, pos.y);
        float c = cos(ang);
        float s = sin(ang);
        q = float2(q.x * c - q.y * s, q.x * s + q.y * c);
        pos.z = q.x;
        pos.y = q.y;
    }
    o.pos = mul(WorldViewProj, float4(pos, 1.0));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.mask = mask;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = lerp(float3(0.55, 0.57, 0.60), float3(1.0, 0.69, 0.34), i.mask);
    return float4(base * (0.2 + 0.8 * ndl), 1.0);
}
