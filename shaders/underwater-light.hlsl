// 水中の光(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 深さのグラデーションの上に、斜めの帯を重ねた光の柱と
// 底側の sin 干渉による光の網目を足す。EffectOn = 0 では濁った青だけ。
// 時間の係数はすべて整数倍なのでループの頭と尻が一致する。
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
    float    RayIntensity;  // 光の柱の明るさ(1.1)
    float    Caustic;  // 底の網目の明るさ(0.9)
    float3   ColorTop;  // 水面側の明るい青緑
    float    _padT;
    float3   ColorDeep;  // 深い側の濃い青
    float    _padD;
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

float Rays(float2 uv, float phase)
{
    float s = uv.x * 1.35 + uv.y * 0.42;
    float band = 0.5 + 0.5 * sin(s * TAU * 7.0 + 1.7 * sin(s * TAU * 2.0 - phase) + phase * 2.0);
    band = pow(band, 3.0);
    float band2 = 0.5 + 0.5 * sin(s * TAU * 13.0 - phase * 3.0 + 2.0 * sin(uv.y * TAU - phase));
    band += 0.35 * pow(band2, 4.0);
    float vertical = smoothstep(0.0, 0.55, uv.y);
    float side = smoothstep(0.0, 0.18, uv.x) * (1.0 - smoothstep(0.85, 1.0, uv.x));
    return band * vertical * side;
}

float Caustics(float2 uv, float phase)
{
    float2 p = uv * float2(14.0, 8.0);
    float v = sin(p.x + phase * 2.0) + sin(p.y - phase * 3.0)
            + sin((p.x + p.y) * 0.7 + phase) + sin(length(p - float2(7.0, 1.0)) * 1.4 - phase * 2.0);
    v = pow(saturate(1.0 - abs(v) * 0.28), 6.0);
    return v * (1.0 - smoothstep(0.05, 0.42, uv.y));
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float3 col = lerp(ColorDeep, ColorTop, pow(i.uv.y, 1.4));
    col += LightColor * 0.10 * smoothstep(0.86, 1.0, i.uv.y);
    float r = Rays(i.uv, phase) * RayIntensity;
    float c = Caustics(i.uv, phase) * Caustic;
    col += (float3(0.75, 1.0, 0.92) * r * 0.26 + float3(0.85, 1.0, 0.95) * c * 0.22) * EffectOn;
    float2 d = i.uv - 0.5;
    col *= 1.0 - 0.35 * dot(d, d) * 2.2;
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    col = lerp(col, FogColor, fog);
    return float4(col, 1.0);
}
