// ろうそくの揺れる明かりをシェーダーで再現する(HLSL / Shader Model 6.0)
// 強さ・傾き・伸びを周期の違う正弦の重ね合わせで決め、点光源の強さと位置に使う。
// 周期はループ 6 秒に整数回(3・7・13 回など)なので、頭と尻の明るさが一致する。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer CandleFlicker : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;   // 秒
    float    Loop;   // ループの長さ(秒。6)
    float    On;     // 1 = 揺れる、0 = 一定の光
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

// 揺れの 3 つの値: x=強さ(1±0.16)、y=傾き(最大約 0.10rad)、z=伸び(1±0.12)
float3 Flicker(float t)
{
    float phase = 6.2831853 * t / Loop;   // ループ 1 周で 2π
    float intensity = 1.0 + 0.16 * (0.55 * sin(3.0 * phase)
                                  + 0.30 * sin(7.0 * phase + 1.3)
                                  + 0.15 * sin(13.0 * phase + 4.1));
    float lean = 0.10 * (0.6 * sin(2.0 * phase + 0.7)
                       + 0.4 * sin(5.0 * phase + 2.9));
    float stretch = 1.0 + 0.12 * (0.6 * sin(3.0 * phase + 1.1)
                                + 0.4 * sin(8.0 * phase + 3.7));
    return float3(intensity, lean, stretch);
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
    // off(On=0)は一定の光: 強さ 1・傾き 0・伸び 1
    float3 f = lerp(float3(1.0, 0.0, 1.0), Flicker(Time), step(0.5, On));
    // 炎の位置。傾きで横へ、伸びで少し上へ動く
    float3 lightPos = float3(sin(f.y) * 0.3, 1.5 + 0.16 * (f.z - 1.0), 0.0);
    float3 toLight = lightPos - i.world;
    float dist = length(toLight);
    float3 L = toLight / max(dist, 0.001);
    float ndl = saturate(dot(normalize(i.normalW), L));
    float atten = f.x * 1.7 / (1.0 + 0.45 * dist * dist);
    float3 base = float3(0.85, 0.82, 0.78);
    float3 col = base * 0.10 + base * float3(1.0, 0.72, 0.42) * atten * ndl;
    return float4(col, 1.0);
}
