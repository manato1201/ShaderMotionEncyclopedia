// 輪に並べて回すを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 配置はシーン側で輪にしておく(12 個を 30° 間隔で半径 2.0 の輪に置く)。
// シェーダーは中心のまわりに 6 秒で 1 周だけ回す。全頂点に同じ回転を掛けるので、
// 角度の等間隔と並びの順序はそのまま保たれる。
// 行列は列ベクトルの約束(mul(M, v))で組む。View・Proj は呼び出し側から渡す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer RingRotate : register(b0)
{
    float4x4 World;
    float4x4 View;
    float4x4 Proj;
    float3   Center;    // 輪の中心
    float    Time;      // 秒
    float    Loop;      // 1 周にかかる秒数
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
    float3 normalW : TEXCOORD0;
    float  depth   : TEXCOORD1;
    float  sector  : TEXCOORD2;   // 回す前の角度を 30° 刻みで数えたもの
};

VSOut VSMain(VSIn v)
{
    float angle = 6.28318530718 * frac(Time / Loop);
    float c = cos(angle);
    float s = sin(angle);
    // Y 軸まわりの回転。+Z の点は (sin, 0, cos) へ移る
    float3x3 rot = float3x3(
        c, 0, s,
        0, 1, 0,
        -s, 0, c);

    float4 placed = mul(World, float4(v.pos, 1.0));
    VSOut o;
    o.sector = atan2(placed.x - Center.x, placed.z - Center.z) / 6.28318530718 * 12.0;
    float3 world = Center + mul(rot, placed.xyz - Center);
    o.normalW = normalize(mul(rot, mul((float3x3)World, v.normal)));
    float4 viewPos = mul(View, float4(world, 1.0));
    o.pos = mul(Proj, viewPos);
    o.depth = -viewPos.z;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    // 30° ごとに明るさをわずかに変え、等間隔の区切りが回っていくのが見えるようにする
    float sector = lerp(0.9, 1.0, step(0.5, frac(i.sector)));
    float3 col = float3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl) * sector;
    col = lerp(col, float3(0.06, 0.07, 0.08), saturate(i.depth / 30.0));
    return float4(col, 1.0);
}
