// 水底の光の網(コースティクス)(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: ノイズの勾配が小さいほど大きくなる値で明るい筋を作る。光の計算は簡略化している。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Scale;
    float Gain;
    float On;
    float3 BaseColor;
    float Loop;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    o.pos = mul(ViewProj, mul(World, float4(v.pos, 1.0)));
    o.uv = v.uv;
    return o;
}

float Hash(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}

float ValueNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    float a = lerp(Hash(i), Hash(i + float2(1, 0)), u.x);
    float b = lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), u.x);
    return lerp(a, b, u.y);
}

float Caustic(float2 p, float t)
{
    float n1 = ValueNoise(p + float2(t * 0.35, t * 0.21));
    float n2 = ValueNoise(p * 1.7 - float2(t * 0.27, t * 0.31));
    float e = 0.08;
    float gx = ValueNoise(p + float2(e, 0.0) + float2(t * 0.35, t * 0.21)) - n1;
    float gy = ValueNoise(p + float2(0.0, e) + float2(t * 0.35, t * 0.21)) - n1;
    float grad = length(float2(gx, gy)) / e;
    float web = pow(saturate(1.0 - grad * 0.8), 10.0);
    return web * (0.55 + 0.45 * n2);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = BaseColor * 0.55;
    float tt = fmod(Time, Loop);
    float web = lerp(Caustic(i.uv * Scale, tt), Caustic(i.uv * Scale, tt - Loop), tt / Loop);
    col += float3(1.0, 0.98, 0.92) * web * Gain * On;
    return float4(col, 1.0);
}
