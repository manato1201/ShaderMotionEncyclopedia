// ワイヤーフレーム表示(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。重心座標は TEXCOORD1 の頂点属性で受ける。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer ObjParams : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3 CamPos;
    float TimeSec;
    float Amount;
    float EffectOn;
    float Extra;
    float _pad0;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float3 bary   : TEXCOORD0;
};
struct VSOut
{
    float4 pos     : SV_Position;
    float3 posW    : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 bary    : TEXCOORD2;
};

VSOut VSMain(VSIn i)
{
    VSOut o;
    float4 w = mul(World, float4(i.pos, 1.0));
    o.posW = w.xyz;
    o.normalW = normalize(mul((float3x3)World, i.normal));
    o.bary = i.bary;
    o.pos = mul(ViewProj, w);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 lightDir = normalize(float3(-0.4, 0.75, 0.5));
    float ndl = max(dot(N, lightDir), 0.0);
    float3 baseCol = float3(0.15, 0.55, 0.6);
    float3 col = baseCol * (0.25 + 0.9 * ndl);
    if (EffectOn > 0.5)
    {
        float3 d = fwidth(i.bary);
        float3 a3 = smoothstep(float3(0.0, 0.0, 0.0), d * 1.1, i.bary);
        float edge = 1.0 - min(min(a3.x, a3.y), a3.z);
        col = lerp(col, float3(1.0, 0.85, 0.4), edge * clamp(Amount, 0.0, 1.0));
    }
    return float4(col, 1.0);
}
