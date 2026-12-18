// ガラスを伝う雨滴(HLSL / Shader Model 6.0)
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
    float    Amount;   // 雨滴の量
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

float3 CityBg(float2 p)
{
    float3 col = lerp(float3(0.03, 0.05, 0.10), float3(0.10, 0.13, 0.22), p.y);
    col += float3(0.05, 0.04, 0.02) * pow(1.0 - p.y, 2.0);
    float2 g = p * float2(18.0, 10.0);
    float2 id = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        float2 c = id + float2(float(i), float(j));
        float h = Hash21(c);
        if (h < 0.45) continue;
        float2 center = (c + 0.5 + (float2(Hash21(c + 7.1), Hash21(c + 3.7)) - 0.5) * 0.7) / float2(18.0, 10.0);
        float d = length((p - center) * float2(1.6, 1.0));
        float3 warm = lerp(float3(1.0, 0.62, 0.28), float3(0.35, 0.85, 0.95), step(0.8, Hash21(c + 1.3)));
        col += warm * exp(-d * d * 900.0) * (0.5 + h);
        col += warm * exp(-d * d * 60.0) * 0.10;
    }
    float sil = smoothstep(0.30 + 0.10 * VNoise(float2(p.x * 6.0, 0.0)), 0.28, p.y);
    col = lerp(col, float3(0.015, 0.02, 0.035), sil * 0.85);
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float t = Time;
    float on = On;
    float2 uv = i.uv;
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float4 result = float4(0.0, 0.0, 0.0, 1.0);
    float2 p = uv;
    float3 col = CityBg(p);
    if (on > 0.5) {
        float2 g1 = p * float2(46.0, 28.0);
        float2 id1 = floor(g1);
        float2 c1 = (id1 + 0.2 + 0.6 * float2(Hash21(id1), Hash21(id1 + 5.2))) / float2(46.0, 28.0);
        float r1 = 0.006 + 0.010 * Hash21(id1 + 9.4);
        float d1 = length((p - c1) * float2(1.6, 1.0));
        float m1 = smoothstep(r1, r1 * 0.55, d1) * step(Hash21(id1 + 2.8), 0.35 * Amount);
        float2 refr1 = c1 + (c1 - p) * 2.2;
        col = lerp(col, CityBg(refr1) * 1.5 + 0.04, m1 * 0.9);
        col += float3(0.5, 0.6, 0.7) * smoothstep(r1, r1 * 0.8, d1) * smoothstep(r1 * 0.45, r1 * 0.75, d1) * m1 * 0.35;
        float2 g2 = float2(p.x * 14.0, p.y * 8.0);
        float2 id2 = floor(g2);
        float h2 = Hash21(id2 + 13.7);
        float cyc = frac(h2 + t / LoopSec * (1.0 + floor(h2 * 2.0)));
        float dropY = 1.05 - cyc * 1.25;
        float dropX = (id2.x + 0.25 + 0.5 * Hash21(id2 + 4.1)) / 14.0
                    + 0.008 * sin((p.y * 40.0) + h2 * 40.0);
        float r2 = (0.014 + 0.016 * Hash21(id2 + 6.6)) * min(Amount, 1.4);
        float2 dp = (p - float2(dropX, dropY)) * float2(1.6, 1.0);
        float d2 = length(dp * float2(1.0, 0.82));
        float m2 = smoothstep(r2, r2 * 0.5, d2) * step(Hash21(id2 + 8.9), 0.55 * Amount);
        float2 refr2 = float2(dropX, dropY) + (float2(dropX, dropY) - p) * 2.6;
        col = lerp(col, CityBg(refr2) * 1.7 + 0.05, m2 * 0.92);
        col += float3(0.8, 0.9, 1.0) * exp(-pow(length(dp - float2(-r2 * 0.35, r2 * 0.4)) / (r2 * 0.45), 2.0)) * m2 * 0.7;
        float trail = smoothstep(0.010, 0.002, abs(p.x - dropX))
                    * smoothstep(dropY + 0.34, dropY + 0.02, p.y) * step(dropY, p.y)
                    * step(Hash21(id2 + 8.9), 0.55 * Amount);
        col = lerp(col, CityBg(p + float2(0.0, -0.05)) * 1.35 + 0.03, trail * 0.55);
    }
    result = float4(col, 1.0);
    return result;
}
