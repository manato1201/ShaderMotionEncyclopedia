// 摩擦で止まる(滑走距離)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 減速度 a = μ·g は一定。位置は x = v0·τ − ½·a·τ²、止まる距離は v0²/(2a)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Speed;
    float Mu;
    float Gravity;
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
    if (i < 0.5)
    {
        float a = Mu * Gravity;
        float tau = clamp(min(x - 0.5, 1.6), 0.0, Speed / a);
        float px = Speed * tau - 0.5 * a * tau * tau;
        float back = smoothstep(3.2, 4.4, x);
        return float3(-1.55 + px * (1.0 - back), 0.45, 0.0);
    }
    return float3(-1.55 + (i - 1.0) * 0.9, 0.16, 0.0);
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
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(1.0, 0.69, 0.34), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
