// スプライン沿いの配置(HLSL / Shader Model 6.0)
// GLSL 版と同じリボン計算: uv.x=横、uv.y=弧長。轍と縁フェードを描く。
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
    float    Rut;
    float    EdgeFade;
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
    float across = i.uv.x;
    float along = i.uv.y;
    float3 dirt = lerp(float3(0.24, 0.17, 0.10), float3(0.34, 0.26, 0.16), Fbm(float2(across * 3.0, along * 0.8)));
    dirt *= 0.82 + 0.36 * Hash21(floor(float2(across * 26.0, along * 14.0)));
    float rutL = exp(-pow((across - 0.30) / 0.075, 2.0));
    float rutR = exp(-pow((across - 0.70) / 0.075, 2.0));
    dirt *= 1.0 - Rut * 0.38 * max(rutL, rutR);
    float centerGrass = exp(-pow((across - 0.5) / 0.13, 2.0)) * (0.4 + 0.6 * VNoise(float2(along * 2.2, across * 4.0)));
    dirt = lerp(dirt, float3(0.07, 0.17, 0.045), centerGrass * 0.55);
    float edge = smoothstep(0.0, EdgeFade, across) * (1.0 - smoothstep(1.0 - EdgeFade, 1.0, across));
    float3 col = Shade(dirt, n);
    float alpha = edge;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
