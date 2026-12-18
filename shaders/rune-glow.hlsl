// ルーン文字の発光(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 線分の SDF でルーン 8 種を描き、刻みの溝の芯を波状に発光させる。
// On = 0 では刻みだけが残る。光の波は 1 周期/ループ。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float    On;
    float    Glow;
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

struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float depth : TEXCOORD1; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 clip = mul(ViewProj, mul(World, float4(v.pos, 1.0)));
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;
    return o;
}

float SegDist(float2 p, float2 a, float2 b)
{
    float2 pa = p - a;
    float2 ba = b - a;
    float h = saturate(dot(pa, ba) / dot(ba, ba));
    return length(pa - ba * h);
}

float Rune(float2 p, float kind)
{
    float d = SegDist(p, float2(-0.16, -0.42), float2(-0.16, 0.42));
    if (kind < 0.5)
    {
        d = min(d, SegDist(p, float2(-0.16, 0.30), float2(0.22, 0.44)));
        d = min(d, SegDist(p, float2(-0.16, 0.02), float2(0.22, 0.16)));
    }
    else if (kind < 1.5)
    {
        d = min(d, SegDist(p, float2(-0.16, 0.42), float2(0.22, 0.18)));
        d = min(d, SegDist(p, float2(-0.16, 0.14), float2(0.22, -0.10)));
    }
    else if (kind < 2.5)
    {
        d = min(d, SegDist(p, float2(-0.16, 0.34), float2(0.24, 0.10)));
        d = min(d, SegDist(p, float2(0.24, 0.10), float2(-0.16, -0.14)));
    }
    else if (kind < 3.5)
    {
        d = min(d, SegDist(p, float2(-0.16, 0.26), float2(0.24, -0.06)));
        d = min(d, SegDist(p, float2(-0.16, -0.06), float2(0.24, 0.26)));
    }
    else if (kind < 4.5)
    {
        d = min(d, SegDist(p, float2(-0.16, 0.42), float2(0.22, 0.20)));
        d = min(d, SegDist(p, float2(0.22, 0.20), float2(-0.16, -0.02)));
        d = min(d, SegDist(p, float2(-0.16, -0.20), float2(0.22, -0.38)));
    }
    else if (kind < 5.5)
    {
        d = min(d, SegDist(p, float2(-0.16, 0.18), float2(0.24, 0.40)));
        d = min(d, length(p - float2(0.10, -0.22)) - 0.045);
    }
    else if (kind < 6.5)
    {
        d = min(d, SegDist(p, float2(-0.16, 0.30), float2(0.16, 0.06)));
        d = min(d, SegDist(p, float2(0.16, 0.06), float2(-0.16, -0.18)));
        d = min(d, SegDist(p, float2(-0.16, -0.18), float2(-0.40, 0.06)));
        d = min(d, SegDist(p, float2(-0.40, 0.06), float2(-0.16, 0.30)));
    }
    else
    {
        d = min(d, SegDist(p, float2(-0.16, 0.42), float2(0.20, 0.18)));
        d = min(d, SegDist(p, float2(0.20, 0.18), float2(-0.16, -0.06)));
        d = min(d, SegDist(p, float2(-0.16, -0.06), float2(0.20, -0.34)));
    }
    return d;
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float2 uv = i.uv;
    float stone = 0.55 + 0.45 * Fbm(uv * float2(6.0, 8.0));
    float3 col = float3(0.16, 0.17, 0.19) * stone;
    col *= 0.85 + 0.3 * uv.y;
    float crack = smoothstep(0.015, 0.0, abs(Fbm(uv * 3.0 + 9.1) - 0.5));
    col *= 1.0 - crack * 0.35;
    float2 fr = min(uv, 1.0 - uv);
    float frame = smoothstep(0.012, 0.004, abs(min(fr.x * 0.79, fr.y) - 0.045));
    float2 cellUv = uv * float2(4.0, 5.0);
    float2 cell = floor(cellUv);
    float2 p = frac(cellUv) - 0.5;
    p.x *= 0.79;
    float kind = floor(Hash21(cell * 1.7 + 3.3) * 8.0);
    float d = Rune(p, kind);
    float groove = smoothstep(0.055, 0.030, d);
    float core = smoothstep(0.028, 0.008, d);
    float halo = exp(-d * 14.0);
    float order = (cell.x + (4.0 - cell.y) * 0.8) / 7.2;
    float wave = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(phase - order * TAU), 3.0);
    float pulse = 0.85 + 0.15 * sin(phase * 4.0);
    col *= 1.0 - groove * 0.55 - frame * 0.4;
    float3 glowCol = lerp(float3(0.25, 0.85, 1.0), float3(0.65, 0.95, 1.0), core);
    col += glowCol * (core * 1.6 + halo * 0.35 + frame * 0.25) * wave * pulse * Glow * On;
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fog), 1.0);
}
