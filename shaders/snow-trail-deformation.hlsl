// 雪の足跡と轍(変形)(HLSL / Shader Model 6.0)
// GLSL 版と同じ変形: 深さで沈め、凹みを青い影にする(跡は手続き)。
// On = 0 では比較用の「効果なし」になる。時間係数は整数周期でループが一致する。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;
    float    Loop;
    float    On;
    float    Depth;
    float    Sparkle;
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
float3 Shade(float3 albedo, float3 n)
{
    float ndl = max(dot(n, LightDir), 0.0);
    float3 amb = lerp(GroundColor, SkyColor, n.y * 0.5 + 0.5);
    return albedo * (LightColor * ndl * 0.52 + amb * 0.75);
}


struct VSIn { float3 pos : POSITION; float3 nrm : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 world : TEXCOORD1; float3 normal : TEXCOORD2; float depth : TEXCOORD3; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.world = world.xyz;
    o.normal = normalize(mul((float3x3)World, v.nrm));
    o.depth = clip.w;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float3 n = normalize(i.normal);
    float progress = frac(Time / Loop);
    float pathY = sin(i.uv.x * 6.28318 * 1.1) * 0.16;
    float groove = exp(-pow((i.uv.y - 0.52 - pathY - 0.03) / 0.012, 2.0))
                 + exp(-pow((i.uv.y - 0.52 - pathY + 0.03) / 0.012, 2.0));
    float appear = smoothstep(i.uv.x, i.uv.x + 0.035, progress) * (1.0 - smoothstep(0.9, 1.0, progress));
    float printAmt = saturate(groove) * appear * On;
    float3 snowCol = lerp(float3(0.72, 0.78, 0.88), float3(0.88, 0.91, 0.96), VNoise(float2(i.world.x * 1.4, i.world.z * 7.0)));
    snowCol = lerp(snowCol, float3(0.42, 0.52, 0.72), saturate(printAmt * 1.15) * 0.85);
    float3 col = Shade(snowCol, n);
    float3 viewDir = normalize(CameraPos - i.world);
    float glint = pow(Hash21(floor(i.world.xz * 90.0) + floor(viewDir.xz * 10.0)), 28.0);
    col += float3(1.0, 1.0, 1.0) * glint * Sparkle * (1.0 - printAmt) * 1.4 * Depth * 11.0;
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
