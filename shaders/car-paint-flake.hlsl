// 車の塗装フレーク(HLSL / Shader Model 6.0)
// GLSL 版と同じ塗装: フレークの小さな鏡+クリアコートの反射。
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
    float    Flake;
    float    Clearcoat;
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


float Hash31(float3 p)
{
    p = frac(p * 0.3183099 + float3(0.1, 0.17, 0.13));
    p *= 17.0;
    return frac(p.x * p.y * p.z * (p.x + p.y + p.z));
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
    float3 viewDir = normalize(CameraPos - i.world);
    float3 halfVec = normalize(viewDir + LightDir);
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
    float3 base = lerp(float3(0.008, 0.075, 0.10), float3(0.02, 0.16, 0.20), fres);
    float3 col = Shade(base, n);
    float3 cell = floor(i.world * 165.0);
    float rnd = Hash31(cell);
    float3 flakeN = normalize(n + (float3(Hash31(cell + 1.7), Hash31(cell + 4.3), Hash31(cell + 8.9)) - 0.5) * 1.15);
    float glint = pow(max(dot(flakeN, halfVec), 0.0), 90.0) * step(0.72, rnd);
    col += float3(0.85, 0.95, 1.0) * glint * Flake * 2.6 * On;
    float spec = pow(max(dot(n, halfVec), 0.0), 220.0);
    float3 refl = reflect(-viewDir, n);
    float band = smoothstep(0.25, 0.55, refl.y) * (1.0 - smoothstep(0.72, 0.95, refl.y));
    col += (float3(1.0, 1.0, 1.0) * spec * 2.2 + float3(0.75, 0.85, 0.95) * band * 0.38
          + float3(0.5, 0.62, 0.75) * fres * 0.45) * Clearcoat * On;
    float3 flatCol = Shade(float3(0.02, 0.11, 0.14), n);
    col = lerp(flatCol, col, On);
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
