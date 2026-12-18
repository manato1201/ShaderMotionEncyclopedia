// ソフトボディ(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    LoopSec;
    float    On;   // 1 = 効果あり / 0 = なし
    float    _pad0;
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
    float  mask    : TEXCOORD1;
    float  value   : TEXCOORD2;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 pos = v.pos;
    float mask = (abs(v.pos.x) < 0.31 && v.pos.y > 0.0 && v.pos.y < 1.61 && abs(v.pos.z) < 0.31) ? 1.0 : 0.0;
    float value = 0.0;
    float ph = fmod(Time, LoopSec) / 2.0;
    float bounce = abs(sin(ph * 3.14159265));
    float impact = pow(1.0 - bounce, 3.0);
    float wobble = sin(ph * 25.132741) * exp(-3.0 * frac(ph)) * 0.12;
    float squash = (impact * 0.52 + wobble) * On;
    value = squash;
    float hgt = clamp(pos.y / 1.6, 0.0, 1.0);
    float local = squash * (1.15 - hgt * 0.45);
    pos.y *= 1.0 - local;
    float widen = 1.0 + local * 0.55;
    pos.x *= widen;
    pos.z *= widen;
    pos.y += mask * bounce * 0.55;
    o.pos = mul(ViewProj, float4(pos, 1.0));
    o.normalW = v.normal;
    o.mask = mask;
    o.value = value;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = lerp(float3(0.55, 0.57, 0.60), float3(0.25, 0.85, 0.78), i.mask);
    return float4(base * (0.2 + 0.8 * ndl) + i.mask * clamp(i.value, 0.0, 1.0) * 0.15, 1.0);
}
