// 二重振り子(関節がもう一つある)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 二つの腕の角度は二つのモードのコサインの重ね合わせ。先端の残像は時刻をずらして同じ式で求める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Arm;
    float Amp1;
    float Amp2;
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

float2 TipAt(float t)
{
    float w1 = 6.2831853 * 5.0 / Loop;
    float w2 = 6.2831853 * 12.0 / Loop;
    float a1 = Amp1 * cos(w1 * t) + Amp2 * cos(w2 * t);
    float a2 = Amp1 * cos(w1 * t) - 0.40 * cos(w2 * t);
    float2 joint = Arm * float2(sin(a1), -cos(a1));
    return joint + Arm * float2(sin(a2), -cos(a2));
}

float3 CenterOf(float i, float t)
{
    float2 tip = TipAt(t - i * 0.07);
    return float3(tip.x, 2.3 + tip.y, 0.0);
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
