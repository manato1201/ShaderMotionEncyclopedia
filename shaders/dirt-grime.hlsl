// 汚れ(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: まだら・垂れ筋・下部の黒ずみ・錆を重ね、
// 汚れマスクで色と光沢を落とす。EffectOn = 0 では塗りたての面。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数
    float    EffectOn;      // 1 = 効果あり / 0 = 比較用オフ
    float    Grime;  // 汚れ量(1.0)
    float3   Paint;  // 塗装の色
    float    _padP;
    float3   CameraPos;  // 視点
    float    _padC;
    float    FogNear;
    float    FogFar;
    float3   LightDir;
    float    _pad0;
    float3   LightColor;
    float    _pad1;
    float3   SkyColor;
    float    _pad2;
    float3   GroundColor;
    float    _pad3;
    float3   FogColor;
    float    _pad4;
};

static const float TAU = 6.28318530718;

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float2 uv      : TEXCOORD0;
    float  depth   : TEXCOORD1;
    float3 normalW : TEXCOORD2;
    float3 world   : TEXCOORD3;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.world = world.xyz;
    return o;
}

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}

float VNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), u.x),
                lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), u.x), u.y);
}

float Fbm(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++)
    {
        v += a * VNoise(p);
        p *= 2.13;
        a *= 0.5;
    }
    return v;
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 uv = i.uv;
    float blotch = smoothstep(0.42, 0.78, Fbm(uv * float2(9.0, 5.0)));
    float streakNoise = VNoise(float2(uv.x * 90.0, uv.y * 2.0));
    float streak = smoothstep(0.62, 0.9, streakNoise) * smoothstep(0.15, 0.95, uv.y);
    float bottom = smoothstep(0.30, 0.0, uv.y);
    float edge = smoothstep(0.06, 0.0, min(uv.y, 1.0 - uv.y));
    float grime = saturate(blotch * 0.75 + streak * 0.65 + bottom * 0.8 + edge * 0.5);
    grime *= Grime * EffectOn;
    float rust = smoothstep(0.55, 0.8, Fbm(uv * float2(22.0, 14.0) + 7.3))
               * smoothstep(0.65, 0.1, uv.y) * EffectOn * Grime;

    float3 albedo = Paint;
    albedo = lerp(albedo, float3(0.16, 0.14, 0.11), grime * 0.85);
    albedo = lerp(albedo, float3(0.42, 0.20, 0.09), saturate(rust) * 0.9);

    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.world);
    float ndl = max(dot(N, LightDir), 0.0);
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 H = normalize(LightDir + V);
    float spec = pow(max(dot(N, H), 0.0), 60.0) * (1.0 - grime * 0.9) * (1.0 - rust * 0.8);
    float3 col = albedo * (ambient + LightColor * ndl) + LightColor * spec * 0.55;
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    col = lerp(col, FogColor, fog);
    return float4(col, 1.0);
}
