// スライム(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧だけ除く)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float4x4 World;
    float    Time;
    float    LoopSec;
    float    On;       // 1 = 効果あり / 0 = なし
    float    Amount;   // 柔らかさ
    float3   ColorA;
    float    _pad0;
    float3   ColorB;
    float    _pad1;
    float3   LightDir;
    float    _pad2;
    float3   CameraPos;
    float    _pad3;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float2 uv      : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 local   : TEXCOORD2;
    float3 posW    : TEXCOORD3;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 pos = v.pos;
    float3 nrm = v.normal;
    float ph = frac(Time / LoopSec * 2.0);
    float squash = sin(ph * 6.2831853) * 0.18 * Amount * On;
    pos.y *= 1.0 - squash;
    float widen = 1.0 + squash * 0.55;
    pos.x *= widen;
    pos.z *= widen;
    pos.y += abs(sin(ph * 3.14159265)) * 0.22 * On;
    float4 world = mul(World, float4(pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.uv = v.uv;
    o.normalW = normalize(mul((float3x3)World, nrm));
    o.local = v.pos;
    o.posW = world.xyz;
    return o;
}

float Hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float VNoise(float2 p)
{
    float2 i = floor(p), f = frac(p);
    f = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), f.x),
                lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), f.x), f.y);
}
float Fbm(float2 p)
{
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 5; i++) { s += a * VNoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return s;
}

float4 PSMain(VSOut i) : SV_Target
{
    float t = Time;
    float on = On;
    float2 uv = i.uv;
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float4 result = float4(0.0, 0.0, 0.0, 1.0);
    float3 L = normalize(LightDir);
    float ndl = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
    float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.5);
    float bubbles = Fbm(i.local.xy * 6.0 + float2(0.0, -t / LoopSec * 2.0));
    float bubbleDots = smoothstep(0.68, 0.78, VNoise(i.local.xy * 14.0 + i.local.z * 5.0));
    float3 body = lerp(ColorB, ColorA, ndl * 0.75 + bubbles * 0.35);
    body += float3(0.75, 1.0, 0.85) * bubbleDots * 0.35 * on;
    float3 spec = float3(1.4, 1.35, 1.3) * pow(clamp(dot(reflect(-L, N), V), 0.0, 1.0), 60.0) * 0.9;
    float3 col = body * (0.45 + 0.55 * ndl) + spec;
    col += lerp(ColorA, float3(0.85, 1.0, 0.9), 0.5) * fres * 0.85 * on;
    float alpha = lerp(1.0, 0.82, on);
    float3 hard = lerp(float3(0.30, 0.34, 0.30), float3(0.45, 0.50, 0.45), ndl);
    col = lerp(hard * (0.4 + 0.6 * ndl) + spec * 0.3, col, on);
    result = float4(col, alpha);
    return result;
}
