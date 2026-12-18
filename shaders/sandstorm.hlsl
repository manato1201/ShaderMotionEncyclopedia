// 砂嵐(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: SV_InstanceID から砂の筋の位置を決め、Mode 1 では fbm の砂の壁を描く。
// On = 0 ではどちらも消える。風速 3.5 × ループ 8 秒 = 幅 14 の 2 倍でループが一致する。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float    On;
    float    Wind;
    float    Density;
    float    Mode;
    float    FogNear;
    float    FogFar;
    float3   LightDir;
    float    _padL;
    float3   LightColor;
    float    _padC;
    float3   SkyColor;
    float    _padS;
    float3   GroundColor;
    float    _padG;
    float3   FogColor;
    float    _padF;
};

static const float TAU = 6.28318530718;

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float VNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1.0, 0.0)), u.x),
                lerp(Hash21(i + float2(0.0, 1.0)), Hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float Fbm(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++)
    {
        v += a * VNoise(p);
        p = p * 2.03 + float2(11.7, 5.3);
        a *= 0.5;
    }
    return v;
}

struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float seed : TEXCOORD1; float depth : TEXCOORD2; };

float Hash11(float n) { return frac(sin(n * 127.1) * 43758.5453); }

VSOut VSMain(VSIn v)
{
    VSOut o;
    float phase = Time / Loop * TAU;
    float3 pos = v.pos;
    o.seed = 0.5;
    if (Mode < 0.5)
    {
        float i = float(v.inst);
        float s1 = Hash11(i * 1.37);
        float s2 = Hash11(i * 2.91 + 13.0);
        float s3 = Hash11(i * 4.53 + 27.0);
        o.seed = s2;
        float x = -7.0 + fmod(s1 * 14.0 + Time * Wind, 14.0);
        float y = 0.08 + s2 * 3.1 + 0.16 * sin(phase * 2.0 + s1 * TAU);
        float z = -3.2 + s3 * 5.4;
        pos = float3(x, y, z) + v.pos * float3((0.5 + s3) * On, 1.0, 1.0);
        pos.y += v.pos.x * 0.10 * sin(phase * 3.0 + s2 * TAU);
    }
    float4 world = mul(World, float4(pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float gust = 0.55 + 0.45 * sin(phase * 2.0);
    float3 sand = lerp(float3(0.30, 0.21, 0.11), float3(0.48, 0.35, 0.20), i.seed);
    float alpha;
    if (Mode < 0.5)
    {
        alpha = On * (0.35 + 0.65 * Density) * (0.6 + 0.4 * gust);
        alpha *= smoothstep(0.0, 0.75, i.uv.x) * smoothstep(1.0, 0.88, i.uv.x); // 尾は細く消える
    }
    else
    {
        float2 off = float2(cos(phase), sin(phase)) * 0.55;
        float n = Fbm(i.uv * float2(3.2, 1.6) + off + float2(4.7, 1.3));
        float body = smoothstep(0.32, 0.78, n);
        float vfade = smoothstep(0.0, 0.25, i.uv.y) * smoothstep(1.0, 0.55, i.uv.y);
        alpha = On * Density * body * vfade * (0.45 + 0.55 * gust) * 0.55;
        sand = lerp(sand, float3(0.42, 0.31, 0.18), n);
    }
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(sand, FogColor, fog), alpha);
}
