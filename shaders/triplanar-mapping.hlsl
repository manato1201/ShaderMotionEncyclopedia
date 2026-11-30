// トライプラナー(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: ワールドの位置を YZ・XZ・XY に投影して同じ模様を 3 回引き、|N|^Sharp を合計 1 にした重みで混ぜる。
// 模様は手続き的な岩肌。テクスチャを使うなら Rock() を Texture2D.Sample に置き換える(3 回引く)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Scale;         // 模様の細かさ
    float3   RockDark;
    float    Sharp;         // 混ぜ方の鋭さ
    float3   RockLight;
    float    ShowWeights;   // 重みを色で見せる
    float3   LightDir;      // 光へ向かう向き(ワールド)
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

float Hash12(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}

float ValueNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash12(i), Hash12(i + float2(1, 0)), u.x), lerp(Hash12(i + float2(0, 1)), Hash12(i + float2(1, 1)), u.x), u.y);
}

float Fbm(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    [unroll]
    for (int i = 0; i < 5; i++)
    {
        v += a * ValueNoise(p);
        p = p * 2.07 + 11.3;
        a *= 0.5;
    }
    return v / 0.96875;
}

float3 Rock(float2 p)
{
    float n = Fbm(p);
    float crack = 1.0 - smoothstep(0.0, 0.045, abs(ValueNoise(p * 1.7 + 4.0) - 0.5));
    float3 c = lerp(RockDark, RockLight, smoothstep(0.25, 0.8, n));
    return c * (1.0 - 0.6 * crack);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 w = pow(abs(N), max(Sharp, 1.0));
    w /= (w.x + w.y + w.z);
    float3 p = i.posW * Scale;
    float3 albedo = Rock(p.zy) * w.x + Rock(p.xz) * w.y + Rock(p.xy) * w.z;
    albedo = lerp(albedo, w * 0.8 + 0.05, ShowWeights);

    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 24.0) * 0.06 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = albedo * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    return float4(col, 1.0);
}
