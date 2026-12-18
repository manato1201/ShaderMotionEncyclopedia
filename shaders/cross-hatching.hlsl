// クロスハッチング(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 明るさの段階に応じて画面座標の斜線を
// 1 方向・2 方向・3 方向と重ねる。EffectOn = 0 ではなめらかな陰影。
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
    float    LineFreq;  // 線の細かさ(90)
    float3   Tint;  // 物の色
    float    _padT;
    float3   Paper;  // 紙の色
    float    _padP;
    float3   Ink;  // インクの色
    float    _padI;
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

float Stripe(float s, float w)
{
    float f = abs(frac(s) - 0.5) * 2.0;
    return 1.0 - smoothstep(w * 0.7, w, f);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float lum = saturate(dot(N, LightDir) * 0.5 + 0.5);
    lum = pow(lum, 1.3);
    float3 smoothCol = Tint * (0.25 + 0.95 * lum);

    // 画面座標(SV_Position の画素位置)で線を引く。LineFreq は 1080p 基準の目安
    float2 sp = i.pos.xy / 1080.0 * LineFreq;
    float ink = 0.0;
    float w1 = clamp((0.75 - lum) * 2.2, 0.0, 0.55);
    ink = max(ink, Stripe((sp.x + sp.y) * 0.7071, w1));
    float w2 = clamp((0.50 - lum) * 2.2, 0.0, 0.55);
    ink = max(ink, Stripe((sp.x - sp.y) * 0.7071, w2));
    float w3 = clamp((0.30 - lum) * 2.4, 0.0, 0.6);
    ink = max(ink, Stripe(sp.y, w3));
    ink = max(ink, smoothstep(0.28, 0.05, abs(N.z)) * 0.8);

    float3 hatchCol = lerp(Paper, Ink, saturate(ink));
    return float4(lerp(smoothCol, hatchCol, EffectOn), 1.0);
}
