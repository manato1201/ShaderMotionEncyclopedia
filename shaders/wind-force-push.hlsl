// 風の力と抵抗(終端速度)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 線形抵抗では v = (F/c)·(1 − e^(−t/τ))、τ = m/c。速さは終端速度へ近づく。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Force;
    float Mass;
    float Drag;
};

struct VSIn
{
    float3 pos : POSITION;
    float3 normal : NORMAL;
    uint id : SV_InstanceID;
};

struct VSOut
{
    float4 pos : SV_Position;
    float3 normal : TEXCOORD0;
    float frac : TEXCOORD1;
};

float3 CenterOf(float i, float t)
{
    float x = fmod(t, Loop);
    float tau = clamp(min(x - 0.5, 2.0), 0.0, 2.0);
    float vTerm = Force / Drag;
    float tc = Mass / Drag;
    float e = 1.0 - exp(-tau / tc);
    float px = vTerm * (tau - tc * e);
    float back = smoothstep(3.2, 4.4, x);
    if (i < 0.5)
    {
        return float3(-1.75 + px * (1.0 - back), 0.55, 0.0);
    }
    float phase = frac((i - 1.0) * 0.37 + 0.6 * x - 0.18 * px * (1.0 - back));
    float lane = fmod(i - 1.0, 4.0);
    return float3(-2.3 + phase * 4.6, 0.45 + lane * 0.3, -0.4);
}

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float3 center = CenterOf(i, Time);
    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.frac = i / max(Count - 1.0, 1.0);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(0.25, 0.85, 0.78), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
