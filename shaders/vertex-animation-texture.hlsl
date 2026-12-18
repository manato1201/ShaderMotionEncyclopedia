// 頂点アニメーション(VAT)(HLSL / Shader Model 6.0)
// 焼き込みテクスチャ(横=頂点、縦=フレーム)を頂点シェーダーで読んで再生する。
// uv から頂点番号、時刻からフレーム番号を求め、2 フレーム分を補間する。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Loop;      // ループ秒数(4)
    float    EffectOn;  // 1 = 再生あり / 0 = 平らな旗(比較用)
    float    Verts;     // 頂点数(375)
    float    Frames;    // フレーム数(32)
    float    FogNear;
    float    FogFar;
    float3   FogColor;
    float    _pad0;
};

Texture2D    VatTex : register(t0);   // RGB=変位、A=陰影の明るさ
SamplerState VatSampler : register(s0);

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  shade : TEXCOORD1;
    float  depth : TEXCOORD2;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float col = floor(v.uv.x * 24.0 + 0.5);
    float row = floor(v.uv.y * 14.0 + 0.5);
    int vertexId = int(row * 25.0 + col);
    float frameF = frac(Time / Loop) * Frames;
    int frame0 = int(floor(frameF));
    int frame1 = (frame0 + 1) % int(Frames);
    float4 a = VatTex.Load(int3(vertexId, frame0, 0));
    float4 b = VatTex.Load(int3(vertexId, frame1, 0));
    float4 vat = lerp(a, b, frac(frameF));
    float3 pos = v.pos + vat.xyz * EffectOn;
    float4 world = mul(World, float4(pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.shade = lerp(1.0, vat.a, EffectOn);
    o.depth = clip.w;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = float3(0.92, 0.90, 0.86);
    float stripe = step(0.5, frac(i.uv.y * 3.0));
    col = lerp(col, float3(0.10, 0.35, 0.55), stripe * 0.85);
    float emblem = 1.0 - smoothstep(0.16, 0.17, length((i.uv - float2(0.32, 0.5)) * float2(1.71, 1.0)));
    col = lerp(col, float3(0.85, 0.25, 0.18), emblem);
    col *= 0.45 + 0.75 * i.shade;
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    col = lerp(col, FogColor, fog);
    return float4(col, 1.0);
}
