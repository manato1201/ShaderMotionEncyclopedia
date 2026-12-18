// GPUインスタンシング(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: SV_InstanceID のハッシュで 400 本の木の配置・大きさ・揺れを決める。
// On = 0 では配置が消え、全て原点に重なる。揺れは 2 周期/ループ。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float    On;
    float    Mode;
    float    Wind;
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
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float seed : TEXCOORD1; float depth : TEXCOORD2; };

float Hash11(float n) { return frac(sin(n * 127.1) * 43758.5453); }

VSOut VSMain(VSIn v)
{
    VSOut o;
    float phase = Time / Loop * TAU;
    float i = float(v.inst);
    float s1 = Hash11(i * 1.71);
    float s2 = Hash11(i * 3.13 + 7.0);
    float s3 = Hash11(i * 5.37 + 19.0);
    o.seed = s3;
    float gx = fmod(i, 20.0);
    float gz = floor(i / 20.0);
    float2 place = float2(-5.7 + gx * 0.6 + (s1 - 0.5) * 0.42,
                          -4.6 + gz * 0.48 + (s2 - 0.5) * 0.34);
    float scale = 0.72 + s3 * 0.65;
    float3 pos = v.pos * scale;
    float sway = sin(phase * 2.0 + s1 * TAU + place.x * 0.6) * Wind;
    pos.x += sway * pow(max(v.pos.y, 0.0), 2.0) * 0.10;
    pos += float3(place.x, 0.0, place.y) * On;
    float4 world = mul(World, float4(pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.normalW = v.normal;
    o.depth = clip.w;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 L = normalize(LightDir);
    float ndl = saturate(dot(N, L));
    float3 base = Mode < 0.5
        ? lerp(float3(0.16, 0.10, 0.06), float3(0.24, 0.16, 0.10), i.seed)
        : lerp(float3(0.03, 0.16, 0.07), float3(0.10, 0.34, 0.14), i.seed);
    float3 col = base * (0.30 + 0.85 * ndl) + SkyColor * 0.10;
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fog), 1.0);
}
