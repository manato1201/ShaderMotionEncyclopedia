// 葉の透過光と AO(HLSL / Shader Model 6.0)
// GLSL 版と同じ透過+AO: 視線と光の向き、厚み、葉脈、根元の AO。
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
    float    Translucency;
    float    AO;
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
    float across = abs(i.uv.x - 0.5) * 2.0;
    float3 albedo = lerp(float3(0.03, 0.12, 0.03), float3(0.09, 0.24, 0.05), i.uv.y);
    float vein = exp(-pow(across / 0.06, 2.0));
    float sideVeins = pow(0.5 + 0.5 * sin((i.uv.y * 14.0 - across * 3.0) * 3.14159), 6.0) * (1.0 - across);
    albedo *= 1.0 - 0.25 * vein - 0.12 * sideVeins;
    float3 col = Shade(albedo, n);
    float3 viewDir = normalize(CameraPos - i.world);
    float back = pow(max(dot(viewDir, -LightDir), 0.0), 4.0);
    float thickness = 0.35 + 0.65 * (1.0 - across);
    float3 transCol = lerp(float3(0.35, 0.75, 0.12), float3(0.75, 0.85, 0.25), i.uv.y);
    float trans = back * (1.15 - thickness) * Translucency;
    trans *= 1.0 - 0.55 * vein - 0.3 * sideVeins;
    col += transCol * trans * LightColor * 0.55 * On;
    float aoF = (1.0 - AO * 0.55 * (1.0 - smoothstep(0.0, 0.45, i.uv.y)))
              * (1.0 - AO * 0.30 * exp(-pow(across / 0.22, 2.0)));
    col *= lerp(1.0, aoF, On);
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
