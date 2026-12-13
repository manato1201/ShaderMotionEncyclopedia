// 布の光沢(逆フレネル)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: pow(1 - N・V) で縁を淡く光らせる。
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
    float    SheenPower;
    float    SheenAmount;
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
    float ndv = saturate(dot(N, V));
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float wrap = clamp((dot(N, LightDir) + 0.5) / 1.5, 0.0, 1.0);
    float3 cloth = float3(0.32, 0.10, 0.22);
    float sheen = pow(1.0 - ndv, SheenPower) * SheenAmount * On;
    float grain = 0.9 + 0.2 * ValueNoise(i.objPos * 60.0 + float3(sin(Time * 6.2831853 / 6.0), 0.0, cos(Time * 6.2831853 / 6.0)) * 0.15);
    float3 sheenCol = float3(0.85, 0.55, 0.70) * grain;
    float3 col = cloth * (ambient + LightColor * wrap) / 3.14159265
               + sheenCol * sheen * (0.35 + 0.65 * wrap) * LightColor / 3.14159265;
    return float4(col, 1.0);
}
