// CRTエフェクト(HLSL / Shader Model 6.0)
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
    float    Amount;   // CRT の強さ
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

float3 GameScene(float2 p, float t, float loopSec)
{
    float3 col = lerp(float3(0.10, 0.16, 0.42), float3(0.35, 0.65, 0.95), p.y);
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float2 c = float2(frac(0.15 + fi * 0.37 + t / loopSec * (1.0 + fi)), 0.72 + fi * 0.07);
        float d = length((p - c) * float2(1.0, 2.6));
        col = lerp(col, float3(0.95, 0.95, 0.95), smoothstep(0.16, 0.10, d) * 0.9);
    }
    float hill = 0.34 + 0.10 * sin(p.x * 9.0) + 0.05 * sin(p.x * 23.0);
    col = lerp(col, float3(0.16, 0.42, 0.30), smoothstep(hill + 0.004, hill - 0.004, p.y));
    col = lerp(col, float3(0.55, 0.38, 0.20), smoothstep(0.20, 0.195, p.y));
    float bricks = step(0.5, frac(p.x * 14.0 + floor(p.y * 22.0) * 0.5)) * step(p.y, 0.20);
    col *= 1.0 - bricks * 0.18;
    float hop = abs(sin(t / loopSec * 6.2831853 * 3.0)) * 0.16;
    float2 hero = float2(0.32 + 0.08 * sin(t / loopSec * 6.2831853), 0.26 + hop);
    float hd = length((p - hero) * float2(1.35, 1.0));
    col = lerp(col, float3(0.92, 0.25, 0.22), smoothstep(0.055, 0.048, hd));
    col = lerp(col, float3(0.98, 0.80, 0.65), smoothstep(0.035, 0.030, length((p - hero - float2(0.0, 0.045)) * float2(1.35, 1.0))));
    for (int iLp = 0; iLp < 4; iLp++) {
        float2 c = float2(0.55 + float(iLp) * 0.11, 0.42 + 0.03 * sin(t / loopSec * 6.2831853 * 2.0 + float(iLp)));
        float d = length((p - c) * float2(1.35, 1.0));
        col = lerp(col, float3(1.0, 0.82, 0.20), smoothstep(0.028, 0.023, d));
    }
    col = lerp(col, float3(0.05, 0.05, 0.10), step(0.90, p.y) * 0.85);
    float digits = step(0.45, frac(p.x * 30.0)) * step(0.925, p.y) * step(p.y, 0.965) * step(p.x, 0.42);
    col = lerp(col, float3(1.0, 1.0, 1.0), digits);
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
    float2 cc = p * 2.0 - 1.0;
    float warpAmt = 0.12 * Amount * on;
    float2 warped = cc * (1.0 + warpAmt * dot(cc, cc) * 0.35);
    float2 sp = warped * 0.5 + 0.5;
    float inside = step(0.0, sp.x) * step(sp.x, 1.0) * step(0.0, sp.y) * step(sp.y, 1.0);
    float3 col = GameScene(clamp(sp, 0.0, 1.0), t, LoopSec);
    if (on > 0.5) {
        float ca = 0.0035 * Amount;
        col.r = GameScene(clamp(sp + float2(ca, 0.0), 0.0, 1.0), t, LoopSec).r;
        col.b = GameScene(clamp(sp - float2(ca, 0.0), 0.0, 1.0), t, LoopSec).b;
        float lum = dot(col, float3(0.333, 0.333, 0.333));
        float scan = 0.72 + 0.28 * sin(sp.y * 760.0);
        scan = lerp(scan, 1.0, lum * 0.55);
        col *= lerp(1.0, scan, min(Amount, 1.5));
        float grille = 0.82 + 0.18 * sin(sp.x * 1500.0);
        col *= lerp(1.0, grille, min(Amount, 1.5) * 0.8);
        float roll = exp(-pow((frac(sp.y - t / LoopSec * 2.0) - 0.5) * 5.0, 2.0));
        col += float3(0.10, 0.11, 0.12) * roll * Amount;
        col *= 0.97 + 0.03 * sin(t / LoopSec * 6.2831853 * 30.0);
        float vig = 1.0 - 0.55 * pow(length(cc), 2.6) * Amount;
        col *= clamp(vig, 0.15, 1.0);
    }
    col = lerp(float3(0.01, 0.01, 0.01), col, inside);
    result = float4(col, 1.0);
    return result;
}
