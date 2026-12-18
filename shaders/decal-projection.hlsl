// デカール投影(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 投影 UV の内側だけ絵を貼り、縁と法線で薄くする。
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
    float    Opacity;
    float    Fade;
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
    float2 duv = i.uv;
    float edge = smoothstep(0.0, Fade, duv.x) * (1.0 - smoothstep(1.0 - Fade, 1.0, duv.x))
               * smoothstep(0.0, Fade, duv.y) * (1.0 - smoothstep(1.0 - Fade, 1.0, duv.y));
    float2 c = duv - 0.5;
    float r = length(c) * 2.0;
    float ring = 1.0 - smoothstep(0.04, 0.10, abs(r - 0.62));
    float star = 1.0 - smoothstep(0.36, 0.42, r + 0.16 * sin(atan2(c.y, c.x) * 5.0));
    float splat = smoothstep(0.75, 0.95, Fbm(duv * 14.0)) * (1.0 - smoothstep(0.7, 1.15, r));
    float3 texCol = float3(0.91, 0.33, 0.24);
    texCol = lerp(texCol, float3(0.15, 0.63, 0.67), saturate(ring));
    texCol = lerp(texCol, float3(0.94, 0.70, 0.17), saturate(star));
    float texA = saturate(ring + star + splat);
    float facing = saturate(dot(n, float3(0.0, 0.0, 1.0)));
    float alpha = texA * edge * smoothstep(0.04, 0.42, facing) * Opacity * On;
    if (alpha < 0.004) discard;
    float3 col = Shade(texCol, n);
    alpha = alpha;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
