// ねじれの変形(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 高さ y に比例した角度 a = k·y で頂点を Y 軸まわりに回す。
// 法線は n.y -= k·(x·n.z − z·n.x) で傾きを足してから同じだけ回す。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Twist;          // 頂上でのねじれの最大角(ラジアン)
    float3   BaseColor;
    float    Amount;         // いまのねじれ具合(−1..1)
    float3   LineColor;
    float    Height;         // 塔の高さ(物体の座標)
    float3   LightDir;
    float    Rigid;          // 1 = ねじらず全体を回すだけ
    float3   LightColor;
    float    Bands;          // 横の溝の数
    float3   SkyColor;
    float    _pad0;
    float3   GroundColor;
    float    _pad1;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 objPos  : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 posW    : TEXCOORD2;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float total = Twist * Amount;
    float k = Rigid > 0.5 ? 0.0 : total / Height;
    float a = Rigid > 0.5 ? total * 0.5 : k * v.pos.y;
    float c = cos(a);
    float s = sin(a);
    float3 p = float3(v.pos.x * c - v.pos.z * s, v.pos.y, v.pos.x * s + v.pos.z * c);

    float3 n = v.normal;
    n.y -= k * (v.pos.x * n.z - v.pos.z * n.x);         // 高さで角度が変わる分の傾き
    n = float3(n.x * c - n.z * s, n.y, n.x * s + n.z * c);

    float4 world = mul(World, float4(p, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, n));
    o.posW = world.xyz;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 48.0) * 0.25 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);

    float ang = atan2(i.objPos.z, i.objPos.x);
    float face = abs(frac(ang / 1.5707963 + 0.5) - 0.5);
    float stripe = 1.0 - smoothstep(0.012, 0.03, face);
    float band = abs(frac(i.objPos.y / Height * Bands) - 0.5);
    float groove = smoothstep(0.44, 0.5, band);
    float3 baseCol = BaseColor * (1.0 - 0.35 * groove);

    float3 col = baseCol * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    col = lerp(col, LineColor * (0.35 + 0.65 * ndl) * 1.6, stripe);
    return float4(col, 1.0);
}
