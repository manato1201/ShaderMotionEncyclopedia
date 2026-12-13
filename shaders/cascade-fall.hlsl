// 順に落ちていくを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 箱の中心の x 座標を列の位置(0..1)に直し、開始時刻 = 0.6 + 位置 × 1.44 秒(= 番号 × 0.18 秒)だけ遅らせる。
// 落下は ease-in quad で 0.7 秒、高さ 1.6。3.8 秒からは位置 × 0.96 秒の遅れで 0.8 秒かけて戻る。ループ 6 秒。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer CascadeFall : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float    Loop;        // ループの長さ(秒)
    float    FallHeight;  // 落ちる高さ
    float    XMin;        // 列の左端の x
    float    XMax;        // 列の右端の x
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
    float  place   : TEXCOORD1;
};

float EaseInQuad(float u) { return u * u; }

float EaseInOutCubic(float u)
{
    return u < 0.5 ? 4.0 * u * u * u : 1.0 - pow(-2.0 * u + 2.0, 3.0) / 2.0;
}

// 落ち具合(0 = 上、1 = 着地)。place は列の位置 0..1(左端が 0)
float CascadeAmount(float place, float t)
{
    float x = fmod(t, Loop);
    float fall = EaseInQuad(saturate((x - 0.6 - place * 1.44) / 0.7));
    float rise = EaseInOutCubic(saturate((x - 3.8 - place * 0.96) / 0.8));
    return fall * (1.0 - rise);
}

VSOut VSMain(VSIn v)
{
    float3 center = mul(World, float4(0, 0, 0, 1)).xyz;
    float place = saturate((center.x - XMin) / (XMax - XMin));
    float4 world = mul(World, float4(v.pos, 1.0));
    world.y += FallHeight * (1.0 - CascadeAmount(place, Time));

    VSOut o;
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.place = place;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    // 先頭(左端)だけ差し色にして、連鎖の始まりを示す
    float3 base = lerp(float3(1.0, 0.69, 0.34), float3(0.89, 0.87, 0.84), step(0.06, i.place));
    float3 col = base * (0.18 + 0.82 * ndl);
    return float4(col, 1.0);
}
