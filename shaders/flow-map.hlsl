// フローマップ(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 流れの図の向きへ模様をずらす層を 2 つ(位相を半周ずらす)用意し、戻る瞬間の重みを 0 にして混ぜる。
// エンジンに依存しない形(定数バッファ+テクスチャ 2 枚+頂点/ピクセルシェーダー)。模様のテクスチャは繰り返し(Wrap)で引く。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;          // 秒
    float3   DeepColor;
    float    Cycle;         // 位相の周期(秒)
    float3   ShallowColor;
    float    Strength;      // 1 周期でずらす量
    float3   LightDir;      // 光へ向かう向き(ワールド)
    float    Tiling;        // 模様を何枚並べるか
    float3   LightColor;
    float    _pad0;
    float3   SkyColor;
    float    _pad1;
};

Texture2D    FlowTex   : register(t0);   // RG = 向き × 0.5 + 0.5
Texture2D    DetailTex : register(t1);   // R = 高さ、GB = 傾き × 0.5 + 0.5
SamplerState LinearClamp : register(s0);
SamplerState LinearWrap  : register(s1);

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos  : SV_Position;
    float2 uv   : TEXCOORD0;
    float3 posW : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.uv = v.uv;
    o.posW = world.xyz;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 flow = FlowTex.Sample(LinearClamp, i.uv).rg * 2.0 - 1.0;
    float2 baseUv = i.uv * Tiling;
    float p0 = frac(Time / Cycle);
    float p1 = frac(Time / Cycle + 0.5);
    float w0 = 1.0 - abs(1.0 - 2.0 * p0);
    float4 d0 = DetailTex.Sample(LinearWrap, baseUv - flow * p0 * Strength);
    float4 d1 = DetailTex.Sample(LinearWrap, baseUv - flow * p1 * Strength + 0.5);
    float4 d = d0 * w0 + d1 * (1.0 - w0);

    float2 g = (d.gb * 2.0 - 1.0) * 0.35;
    float3 N = normalize(float3(-g.x, 1.0, g.y));
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float fres = 0.04 + 0.96 * pow(saturate(1.0 - dot(N, V)), 5.0);
    float spec = pow(saturate(dot(N, H)), 120.0) * 1.5;
    float3 water = lerp(DeepColor, ShallowColor, smoothstep(0.3, 0.8, d.r));
    float3 col = water * (0.35 + 0.65 * saturate(dot(N, LightDir))) + SkyColor * fres * 0.6 + LightColor * spec;
    return float4(col, 1.0);
}
