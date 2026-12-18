// 金属の傷(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 方向の違う 3 組の細線で傷を描き、傷の所だけ粗さを上げてハイライトをぼかす。
// On = 0 では傷のないきれいな金属になる。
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
    float    Scratch;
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

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 world : TEXCOORD1; float3 normalW : TEXCOORD2; float depth : TEXCOORD3; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = clip.w;
    return o;
}

float ScratchSet(float2 uv, float2 dir, float freq, float seed)
{
    float2 perp = float2(-dir.y, dir.x);
    float across = dot(uv, perp) * freq;
    float along = dot(uv, dir);
    float row = floor(across);
    float f = frac(across);
    float rnd = Hash21(float2(row, seed));
    float present = step(1.0 - Scratch * 0.85, rnd);
    float scratchLine = smoothstep(0.10, 0.02, abs(f - 0.5));
    float breaks = smoothstep(0.35, 0.65, VNoise(float2(along * 7.0, row * 0.37 + seed)));
    return scratchLine * present * breaks * (0.4 + 0.6 * frac(rnd * 7.31));
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 uv = i.uv * float2(2.2, 1.5);
    float hair = VNoise(float2(uv.x * 6.0, uv.y * 260.0));
    float s1 = ScratchSet(uv, normalize(float2(1.0, 0.06)), 90.0, 3.1);
    float s2 = ScratchSet(uv, normalize(float2(0.72, -0.69)), 46.0, 7.7) * 1.4;
    float s3 = ScratchSet(uv, normalize(float2(0.10, 1.0)), 70.0, 12.3) * 0.8;
    float scratch = clamp(s1 + s2 + s3, 0.0, 1.5) * On;
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.world);
    float3 L = normalize(LightDir);
    float3 H = normalize(L + V);
    float rough = lerp(0.16, 0.55, saturate(scratch)) + hair * 0.05;
    float spec = pow(saturate(dot(N, H)), lerp(220.0, 26.0, rough));
    float fres = 0.04 + 0.96 * pow(1.0 - saturate(dot(N, V)), 5.0);
    float3 env = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = float3(0.20, 0.22, 0.26) * (0.22 + 0.5 * saturate(dot(N, L))) * (0.85 + 0.3 * hair);
    col += env * fres * 0.7;
    col += LightColor * spec * (0.35 + 0.65 * fres);
    col *= 1.0 - saturate(scratch) * 0.55;
    col += float3(0.75, 0.78, 0.82) * scratch * spec * 2.2;
    col += 0.30 * scratch * 0.22;
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fog), 1.0);
}
