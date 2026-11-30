// ドメインワープ(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: q = fbm3(p)、r = fbm3(p + k·q + 漂い)、f = fbm(p + k·r) の 2 段で座標を歪ませる。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    WarpOn;         // 0 = fBm だけ / 1 = 2 段のドメインワープ
    float3   LightCol;       // 地の色
    float    Scale;          // 模様の細かさ
    float3   DarkCol;        // 筋の色
    float    Warp;           // ずらす強さ k
    float3   VeinCol;        // 差し色
    float    Drift;          // 漂いの半径
    float3   LightDir;
    float    Phase;          // 漂いの角度(ラジアン)
    float3   LightColor;
    float    _pad0;
    float3   SkyColor;
    float    _pad1;
    float3   GroundColor;
    float    _pad2;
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
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float Hash13(float3 p)
{
    p = frac(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return frac((p.x + p.y) * p.z);
}

float ValueNoise(float3 p)
{
    float3 i = floor(p);
    float3 f = frac(p);
    float3 u = f * f * (3.0 - 2.0 * f);
    float a = lerp(Hash13(i), Hash13(i + float3(1, 0, 0)), u.x);
    float b = lerp(Hash13(i + float3(0, 1, 0)), Hash13(i + float3(1, 1, 0)), u.x);
    float c = lerp(Hash13(i + float3(0, 0, 1)), Hash13(i + float3(1, 0, 1)), u.x);
    float d = lerp(Hash13(i + float3(0, 1, 1)), Hash13(i + float3(1, 1, 1)), u.x);
    return lerp(lerp(a, b, u.y), lerp(c, d, u.y), u.z);
}

float Fbm(float3 p)
{
    float v = 0.0;
    float a = 0.5;
    [unroll]
    for (int i = 0; i < 4; i++)
    {
        v += a * ValueNoise(p);
        p = p * 2.02 + 7.3;
        a *= 0.5;
    }
    return v / 0.9375;
}

float3 Fbm3(float3 p)
{
    return float3(Fbm(p), Fbm(p + float3(5.2, 1.3, 2.8)), Fbm(p + float3(1.7, 9.2, 4.1))) * 2.0 - 1.0;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 p = i.objPos * Scale;
    float3 drift = float3(cos(Phase), sin(Phase), 0.0) * Drift;
    float3 q = 0.0;
    float3 r = 0.0;
    float f;
    if (WarpOn > 0.5)
    {
        q = Fbm3(p);
        r = Fbm3(p + Warp * q + drift);
        f = Fbm(p + Warp * r);
    }
    else
    {
        f = Fbm(p + drift);
    }

    float t = smoothstep(0.25, 0.75, f);
    float3 albedo = lerp(LightCol, DarkCol, t * t);
    albedo = lerp(albedo, VeinCol, smoothstep(0.5, 1.1, length(r)) * 0.55);

    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 80.0) * 0.35 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = albedo * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    return float4(col, 1.0);
}
