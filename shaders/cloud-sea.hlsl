// 雲海(HLSL / Shader Model 6.0)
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
    float    Amount;   // 雲の厚さ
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
    float2 p = float2(uv.x * 1.78, uv.y);
    float drift = t / LoopSec;
    float3 col = lerp(float3(0.98, 0.80, 0.58), float3(0.35, 0.55, 0.85), smoothstep(0.45, 1.0, uv.y));
    float2 sun = float2(1.38, 0.86);
    float sd = length(p - sun);
    col += float3(1.0, 0.75, 0.45) * exp(-sd * sd * 18.0) * 0.9;
    col += float3(1.0, 0.9, 0.7) * smoothstep(0.055, 0.045, sd) * 1.6;
    float ridge = 0.52 + 0.10 * VNoise(float2(p.x * 2.2, 3.0)) + 0.04 * VNoise(float2(p.x * 7.0, 9.0));
    col = lerp(col, float3(0.36, 0.44, 0.62), smoothstep(ridge + 0.004, ridge - 0.004, uv.y) * 0.75);
    float3 valley = lerp(float3(0.16, 0.30, 0.20), float3(0.30, 0.42, 0.26), Fbm(p * float2(3.0, 6.0)));
    float river = smoothstep(0.035, 0.012, abs(p.x - 0.85 - 0.25 * sin(uv.y * 9.0)));
    valley = lerp(valley, float3(0.55, 0.75, 0.9), river * 0.8);
    col = lerp(col, valley, smoothstep(0.50, 0.46, uv.y));
    if (on > 0.5) {
        float2 cp = float2(p.x * 1.6 - drift * 1.6, uv.y * 3.2);
        float hgt = Fbm(cp * 2.2) * 0.65 + Fbm(cp * 5.0 + float2(-drift * 3.0, 0.0)) * 0.35;
        float top = 0.30 + (hgt - 0.5) * 0.30 * Amount + uv.x * 0.05;
        float e = 0.012;
        float hx = Fbm((cp + float2(e, 0.0)) * 2.2) * 0.65 + Fbm((cp + float2(e, 0.0)) * 5.0 + float2(-drift * 3.0, 0.0)) * 0.35;
        float hy = Fbm((cp + float2(0.0, e)) * 2.2) * 0.65 + Fbm((cp + float2(0.0, e)) * 5.0 + float2(-drift * 3.0, 0.0)) * 0.35;
        float3 cn = normalize(float3(-(hx - hgt) * 14.0, 1.0, -(hy - hgt) * 14.0));
        float ndl = clamp(dot(cn, normalize(float3(0.55, 0.75, 0.35))), 0.0, 1.0);
        float3 cloud = lerp(float3(0.35, 0.44, 0.62), float3(1.05, 0.98, 0.92), pow(ndl, 1.4));
        cloud = lerp(cloud, float3(0.85, 0.88, 0.95), smoothstep(0.45, 0.30, uv.y) * 0.35);
        float cm = smoothstep(top + 0.035, top - 0.05, uv.y);
        col = lerp(col, cloud, cm);
    }
    for (int iLp = 0; iLp < 3; iLp++) {
        float fi = float(iLp);
        float px = 0.35 + fi * 0.55 + Hash21(float2(fi, 1.0)) * 0.15;
        float ph = 0.34 + Hash21(float2(fi, 2.0)) * 0.22;
        float pw = 0.30 + Hash21(float2(fi, 3.0)) * 0.14;
        float slope = ph * (1.0 - abs(p.x - px) / pw) + 0.03 * VNoise(float2(p.x * 24.0, fi * 7.0));
        float m = smoothstep(slope + 0.003, slope - 0.003, uv.y);
        float3 rock = lerp(float3(0.13, 0.16, 0.24), float3(0.42, 0.40, 0.44), step(px, p.x) * 0.7 + 0.3 * VNoise(p * 18.0));
        rock = lerp(rock, float3(0.95, 0.96, 1.0), smoothstep(ph - 0.09, ph - 0.02, uv.y) * 0.85);
        float foot = on > 0.5 ? smoothstep(0.16, 0.30, uv.y) : 1.0;
        col = lerp(col, rock, m * foot);
    }
    result = float4(col, 1.0);
    return result;
}
