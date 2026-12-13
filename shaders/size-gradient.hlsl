// 大きさの勾配を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 見かけの大きさはおよそ「実寸 ÷ 距離」。箱の中心までの距離から倍率 pow(距離 ÷ 基準距離, 強さ) を求めて頂点に掛けると、
// 強さ 0 では実寸が同じまま遠い箱ほど小さく見え、強さ 1 では実寸が距離に比例して画面上の大きさがそろう。
// 強さは時間で 0 → 1 → 0 と往復させる。箱の原点は底の中心を前提にする。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer SizeGradient : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;          // カメラ位置(ワールド)
    float    Time;               // 秒
    float    Loop;               // ループの長さ(秒)
    float    ReferenceDistance;  // 基準の箱までの距離
    float2   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  depth   : TEXCOORD1;
};

// 強さ 0 → 1 → 0(ループの頭と尻で 0 に戻る)
float Strength(float t)
{
    float x = fmod(t, Loop) / Loop;
    return 0.5 - 0.5 * cos(6.2831853 * x);
}

VSOut VSMain(VSIn v)
{
    float3 center = mul(World, float4(0, 0, 0, 1)).xyz;
    float dist = length(CameraPos - center);
    float factor = pow(max(dist, 1e-4) / ReferenceDistance, Strength(Time));

    VSOut o;
    float4 world = mul(World, float4(v.pos * factor, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = length(CameraPos - world.xyz);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = float3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl);
    col = lerp(col, float3(0.06, 0.07, 0.08), saturate(i.depth / 30.0));
    return float4(col, 1.0);
}
