// 鎖の揺れ(輪ごとの遅れ)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 輪ごとの角度 θ(k) = A·cos(ωt − 遅れ·k) を積み上げると、うねる鎖になる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Amp;
    float Lag;
    float Step;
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
    float w = 6.2831853 / Loop;
    float2 p = float2(0.0, 0.0);
    for (int k = 0; k < 14; k++)
    {
        if ((float)k > i) break;
        float theta = Amp * cos(w * t - Lag * (float)k);
        p += Step * float2(sin(theta), -cos(theta));
    }
    return float3(p.x, 2.35 + p.y, 0.0);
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
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(0.6, 0.55, 1.0), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
