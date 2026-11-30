// 日の弧と影の回りをシェーダーで(HLSL / Shader Model 6.0)
// 時間から太陽の向き d = (cos φ, sin φ·cos λ, −sin φ·sin λ) を求めて照らす。
// ShadowPass = 1 で同じ形をもう一度描くと、点を光の向きに沿って床(y = 0)へ押しつぶした影になる(P' = P − d · P.y / d.y)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer SunArcShadow : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // 1 ループの秒数
    float    Tilt;          // 弧の傾き λ(度)
    float    From;          // 角度 φ の始まり(度)
    float    To;            // 角度 φ の終わり(度)
    float    ShadowPass;    // 1 = 床への影として描く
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
};

float3 SunDirection(float t)
{
    float phi = radians(lerp(From, To, fmod(t, Loop) / Loop));
    float l = radians(Tilt);
    return float3(cos(phi), sin(phi) * cos(l), -sin(phi) * sin(l));
}

VSOut VSMain(VSIn v)
{
    float3 d = SunDirection(Time);
    float4 world = mul(World, float4(v.pos, 1.0));
    if (ShadowPass > 0.5)
    {
        world.xyz -= d * (world.y / max(d.y, 0.05));
        world.y = 0.002;
    }
    VSOut o;
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 d = SunDirection(Time);
    float up = smoothstep(0.0, 0.12, d.y);
    if (ShadowPass > 0.5)
        return float4(0, 0, 0, 0.55 * up);
    float3 sunCol = lerp(float3(1.0, 0.63, 0.38), float3(1.0, 0.95, 0.9), smoothstep(0.05, 0.5, d.y));
    float ndl = saturate(dot(normalize(i.normalW), d));
    float3 col = float3(0.89, 0.87, 0.84) * (float3(0.22, 0.25, 0.3) + sunCol * ndl * up);
    return float4(col, 1.0);
}
