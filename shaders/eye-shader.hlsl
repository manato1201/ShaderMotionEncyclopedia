// 目のシェーダー(HLSL / Shader Model 6.0)
// GLSL 版と同じ描き分け: 角度で虹彩、半径で瞳孔、球面で角膜の反射。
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
    float    Dilation;
    float    Wetness;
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
    float3 d = normalize(i.world - float3(0.0, 1.62, 0.0));
    float3 gaze = float3(0.0, 0.0, 1.0);
    float ang = acos(clamp(dot(d, gaze), -1.0, 1.0));
    float r = ang / 0.43;
    float3 tang = normalize(cross(float3(0.0, 1.0, 0.0), gaze));
    float3 bitan = cross(gaze, tang);
    float theta = atan2(dot(d, bitan), dot(d, tang));
    float veins = pow(VNoise(float2(theta * 9.0, r * 3.0)), 3.0) * smoothstep(1.05, 1.9, r);
    float3 sclera = float3(0.82, 0.80, 0.76);
    sclera = lerp(sclera, float3(0.72, 0.42, 0.38), veins * 0.5);
    float fiber = VNoise(float2(theta * 26.0, r * 2.2));
    float fiber2 = VNoise(float2(theta * 60.0, r * 5.0));
    float3 irisCol = lerp(float3(0.16, 0.07, 0.02), float3(0.42, 0.22, 0.07), fiber);
    irisCol = lerp(irisCol, float3(0.62, 0.42, 0.16), pow(fiber2, 2.0) * 0.7);
    irisCol *= 1.0 - 0.65 * smoothstep(0.90, 1.0, r);
    float pupilR = 0.16 * Dilation;
    float pupil = 1.0 - smoothstep(pupilR - 0.015, pupilR + 0.015, r);
    irisCol = lerp(irisCol, float3(0.008, 0.008, 0.01), pupil);
    float irisMask = 1.0 - smoothstep(0.985, 1.02, r);
    float3 albedo = lerp(sclera, irisCol, irisMask);
    float3 col = Shade(albedo, n);
    float3 viewDir = normalize(CameraPos - i.world);
    float3 halfVec = normalize(viewDir + LightDir);
    float spec = pow(max(dot(n, halfVec), 0.0), 240.0);
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
    col += (float3(1.0, 0.98, 0.94) * spec * 2.4 + float3(0.4, 0.48, 0.58) * fres * 0.30) * Wetness * On;
    float3 flatIris = lerp(float3(0.30, 0.17, 0.07), float3(0.01, 0.01, 0.01), 1.0 - smoothstep(0.15, 0.17, r));
    float3 flatCol = Shade(lerp(sclera, flatIris, irisMask), n);
    col = lerp(flatCol, col, On);
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
