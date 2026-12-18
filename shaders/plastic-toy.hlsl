// プラスチック(HLSL / Shader Model 6.0)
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
    float    Amount;   // つやの強さ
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
    // 形はそのまま、見え方はピクセルで作る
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
    float ndl = clamp(dot(N, L), 0.0, 1.0);
    float wrap = clamp((dot(N, L) + 0.35) / 1.35, 0.0, 1.0);
    float3 H = normalize(L + V);
    float ndh = clamp(dot(N, H), 0.0, 1.0);
    float gloss = lerp(6.0, 90.0, on) * (0.5 + 0.5 * Amount);
    float spec = pow(ndh, gloss) * lerp(0.05, 0.85, on) * Amount;
    float coat = pow(ndh, 18.0) * 0.35 * on;
    float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
    float3 base = lerp(ColorA, ColorB, 1.0 - wrap);
    float lum = dot(base, float3(0.333, 0.333, 0.333));
    base = lerp(float3(lum, lum, lum) * 0.85 + 0.08, base, lerp(0.25, 1.0, on));
    float3 col = base * (0.28 + float3(0.25, 0.30, 0.36) + float3(1.4, 1.35, 1.3) * wrap * 0.75);
    col += float3(1.0, 1.0, 1.0) * spec + float3(1.4, 1.35, 1.3) * coat;
    col += base * fres * 0.35 * on;
    result = float4(col, 1.0);
    return result;
}
