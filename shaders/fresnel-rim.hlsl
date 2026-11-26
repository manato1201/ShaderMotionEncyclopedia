// フレネルのリム光(HLSL / Shader Model 6.0)
// 視線と法線の内積 N·V が小さい所(輪郭の近く)ほど 1 になる (1 - N·V)^p を、縁の色として足す。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    RimPower;       // 縁の鋭さ(指数 p)
    float3   BaseColor;
    float    RimStrength;    // 縁の明るさ
    float3   RimColor;
    float    RimShadowBias;  // 0 = 全周 / 1 = 光の当たらない側だけ
    float3   LightDir;       // 光へ向かう向き(ワールド)
    float    _pad0;
    float3   LightColor;
    float    _pad1;
    float3   SkyColor;
    float    _pad2;
    float3   GroundColor;
    float    _pad3;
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
    float3 posW    : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float ndv = saturate(dot(N, V));

    // ふつうの光(拡散+鏡面+環境)
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 64.0) * 0.3 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = BaseColor * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;

    // フレネルの項と、影の側に寄せる重み
    float fresnel = pow(1.0 - ndv, max(RimPower, 0.01));
    float away = 0.5 - 0.5 * dot(N, LightDir);
    float side = lerp(1.0, smoothstep(0.15, 0.85, away), RimShadowBias);
    col += RimColor * fresnel * side * RimStrength;
    return float4(col, 1.0);
}
