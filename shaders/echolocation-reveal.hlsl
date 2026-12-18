// エコロケーション(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。Extra = 波面の半径、CamPos は視点。音源は原点上の高さ 1.6 とする。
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

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CamPos - i.posW);
    float3 lightDir = normalize(float3(-0.4, 0.75, 0.5));
    float ndl = max(dot(N, lightDir), 0.0);
    float3 baseCol = float3(0.55, 0.58, 0.62);
    float3 lit = baseCol * (0.25 + 0.85 * ndl);
    if (EffectOn < 0.5)
    {
        return float4(lit, 1.0);
    }
    float3 source = float3(0.0, 1.6, 0.0);
    float phase = frac(TimeSec / 6.0 * 2.0);
    float waveR = phase * 6.0 * max(Extra, 0.01);
    float dist = length(i.posW - source);
    float passed = waveR - dist;
    float front = exp(-pow(passed / 0.16, 2.0));
    float trail = passed > 0.0 ? exp(-passed * 1.9) : 0.0;
    float fres = pow(1.0 - abs(dot(N, V)), 2.0);
    float glow = (front * 2.2 + trail * 0.4) * (0.45 + 0.55 * ndl + 0.7 * fres);
    float3 col = float3(0.004, 0.006, 0.012) + lit * 0.03
        + float3(0.35, 0.75, 1.0) * glow * Amount;
    return float4(col, 1.0);
}
