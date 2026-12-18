// ディザ半透明(スクリーンドア)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。SV_Position の画素座標でベイヤーしきい値を引く。
// Extra = 不透明度。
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
    float2 uv     : TEXCOORD0;
};
struct VSOut
{
    float4 pos     : SV_Position;
    float3 posW    : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float2 uv      : TEXCOORD2;
};

VSOut VSMain(VSIn i)
{
    VSOut o;
    float4 w = mul(World, float4(i.pos, 1.0));
    o.posW = w.xyz;
    o.normalW = normalize(mul((float3x3)World, i.normal));
    o.uv = i.uv;
    o.pos = mul(ViewProj, w);
    return o;
}

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float Luma(float3 c) { return dot(c, float3(0.2126, 0.7152, 0.0722)); }

float Bayer4(float2 p)
{
    float2 ip = fmod(p, 4.0);
    int idx = int(ip.x + ip.y * 4.0);
    float m[16] = { 0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0,
                    3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0 };
    return (m[idx] + 0.5) / 16.0;
}

float4 PSMain(VSOut i) : SV_Target
{
    float opacity = 0.5 - 0.32 * cos(TimeSec / 8.0 * 6.28318530718);
    if (EffectOn > 0.5)
    {
        float threshold = Bayer4(i.pos.xy);
        if (opacity * Amount * max(Extra, 0.01) / 0.45 < threshold) discard;
    }
    float3 N = normalize(i.normalW);
    float3 V = normalize(CamPos - i.posW);
    float3 lightDir = normalize(float3(-0.4, 0.75, 0.5));
    float ndl = max(dot(N, lightDir), 0.0);
    float3 baseCol = float3(0.85, 0.45, 0.3);
    float3 col = baseCol * (0.25 + 0.9 * ndl);
    return float4(col, 1.0);
}
