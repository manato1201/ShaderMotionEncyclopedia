// 薄膜の虹色(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 視線の角度で色相を回し、縁ほど反射を強める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;
    float3   LightDir;
    float    On;
    float3   LightColor;
    float    _pad0;
    float3   SkyColor;
    float    _pad1;
    float3   GroundColor;
    float    _pad2;
    float    Thickness;
    float    Strength;
};

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; };
struct VSOut {
    float4 pos : SV_Position;
    float3 objPos : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 posW : TEXCOORD2;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 p = v.pos;
    float3 n = v.normal;

    float4 world = mul(World, float4(p, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, n));
    o.posW = world.xyz;
    return o;
}

float Hash13(float3 p)
{
    p = frac(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return frac((p.x + p.y) * p.z);
}
float ValueNoise(float3 p)
{
    float3 i = floor(p); float3 f = frac(p);
    float3 u = f * f * (3.0 - 2.0 * f);
    float a = lerp(Hash13(i), Hash13(i + float3(1,0,0)), u.x);
    float b = lerp(Hash13(i + float3(0,1,0)), Hash13(i + float3(1,1,0)), u.x);
    float c = lerp(Hash13(i + float3(0,0,1)), Hash13(i + float3(1,0,1)), u.x);
    float d = lerp(Hash13(i + float3(0,1,1)), Hash13(i + float3(1,1,1)), u.x);
    return lerp(lerp(a,b,u.y), lerp(c,d,u.y), u.z);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float ndv = saturate(dot(N, V));
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float film = (1.0 - ndv) * Thickness + ValueNoise(i.objPos * 3.0) * 0.35 + Time / 6.0;
    float3 rainbow = 0.55 + 0.45 * cos(6.2831853 * (film + float3(0.0, 0.33, 0.67)));
    float fres = pow(1.0 - ndv, 2.0);
    float3 filmCol = lerp(float3(0.16, 0.18, 0.22), rainbow, clamp(0.35 + fres, 0.0, 1.0));
    float3 albedo = lerp(float3(0.45, 0.55, 0.62), filmCol, On * Strength);
    float spec = pow(saturate(dot(N, H)), 90.0) * 0.6 * ndl;
    float3 col = albedo * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec
               + rainbow * fres * 0.35 * On;
    return float4(col, 1.0);
}
