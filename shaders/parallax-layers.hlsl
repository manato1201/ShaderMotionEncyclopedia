// 層の視差を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 向きを変えずに横へ動くカメラ(トラック)。ビュー行列は「目の位置を引くだけ」になり、画面の速さは距離 d に反比例する。
// Flatten = 1 で各点を camX · (1 − d / RefDepth) だけカメラと一緒に動かすと、どの距離も同じ速さで流れる(比較用)。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer ParallaxLayers : register(b0)
{
    float4x4 World;
    float4x4 Proj;          // 射影行列(カメラは -Z を向く)
    float3   Eye;           // 動く前の目の位置
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    Amplitude;     // 横へ動く幅
    float    RefDepth;      // 基準の層までの距離
    float    Flatten;       // 0 = 本当の視差、1 = 視差を消す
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

VSOut VSMain(VSIn v)
{
    float camX = Amplitude * cos(6.2831853 * Time / Loop);
    float3 eye = Eye + float3(camX, 0, 0);

    float4 world = mul(World, float4(v.pos, 1.0));
    float d = eye.z - world.z;
    world.x += Flatten * camX * (1.0 - d / RefDepth);

    VSOut o;
    o.pos = mul(Proj, float4(world.xyz - eye, 1.0));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = d;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = float3(0.89, 0.87, 0.84) * (0.15 + 0.85 * ndl);
    col = lerp(col, float3(0.12, 0.13, 0.15), saturate(i.depth / 30.0));
    return float4(col, 1.0);
}
