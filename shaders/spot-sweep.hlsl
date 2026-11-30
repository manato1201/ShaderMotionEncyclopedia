// スポットの走査をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// 的を「移る → 留まる」の区分の式で時間から決め、画素ごとに円錐の内外と拡散で明るさを出す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer SpotSweep : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   SpotPos;     // スポットの位置
    float    Time;        // 秒
    float    Step;        // 1 か所にかける秒数
    float    Move;        // そのうち移る秒数
    float    Inner;       // 円錐の内側の半角(度)
    float    Outer;       // 外側の半角(度)
    float    Ambient;     // 環境光
    float3   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 world   : TEXCOORD0;
    float3 normalW : TEXCOORD1;
};

float3 Stop(float i)
{
    float k = i - 4.0 * floor(i / 4.0);
    float x = k < 0.5 ? -1.6 : (k < 1.5 ? 0.0 : (k < 2.5 ? 1.6 : 0.0));
    return float3(x, 0.8, -1.8);
}

float3 SweepTarget(float t)
{
    float i = floor(t / Step);
    float u = smoothstep(0.0, Move, t - i * Step);
    return lerp(Stop(i - 1.0), Stop(i), u);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 n = normalize(i.normalW);
    float3 dir = normalize(SweepTarget(Time) - SpotPos);
    float3 toP = normalize(i.world - SpotPos);
    float cone = smoothstep(cos(radians(Outer)), cos(radians(Inner)), dot(toP, dir));
    float ndl = saturate(dot(n, -toP));
    float3 col = float3(0.86, 0.83, 0.78) * (Ambient + cone * ndl * 1.4) + float3(0.08, 0.05, 0.02) * cone;
    return float4(col, 1.0);
}
