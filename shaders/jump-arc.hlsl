// ジャンプの放物線を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// Time から滞空の進み具合 u(0..1)を求め、頂点を h = Height·4u(1-u) だけ持ち上げる。
// 縦速度は頂点(u=0.5)で 0、跳び上がりと着地で最大になる。休止の区間は高さ 0。
// デモと同じ値: Loop 4・AirStart 0.8・AirTime 2.0・Height 1.8。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer JumpArc : register(b0)
{
    float4x4 WorldViewProj;
    float4x4 World;
    float    Time;      // 秒
    float    Loop;      // ループの長さ(秒)
    float    AirStart;  // 滞空の開始(秒)
    float    AirTime;   // 滞空の長さ(秒)
    float    Height;    // 頂点の高さ
    float3   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos      : SV_Position;
    float3 normalW  : TEXCOORD0;
    float  height01 : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    float x = fmod(Time, Loop);
    float u = saturate((x - AirStart) / AirTime);
    float airborne = step(AirStart, x) * step(x, AirStart + AirTime);
    float h = Height * 4.0 * u * (1.0 - u) * airborne;

    float3 pos = v.pos;
    pos.y += h;

    VSOut o;
    o.pos = mul(WorldViewProj, float4(pos, 1.0));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.height01 = Height > 0.0 ? h / Height : 0.0;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = lerp(float3(0.85, 0.82, 0.78), float3(1.0, 0.69, 0.34), i.height01);
    float3 col = base * (0.2 + 0.8 * ndl);
    return float4(col, 1.0);
}
