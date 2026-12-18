// 電撃アーク(HLSL / Shader Model 6.0)
// 折れ線の各点に球を置くインスタンス描画。SV_InstanceID が折れ点の番号で、
// 形は 1/12 秒ごとのコマ番号と点番号のハッシュで決まる。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Loop;      // ループ秒数(4)
    float    EffectOn;  // 1 = 放電あり / 0 = 電極だけ(比較用)
    float    Amplitude; // 変位の大きさ(0.34)
    float    Count;     // 折れ点の数(25)
};

static const float PI = 3.14159265359;

float Hash1(float i, float seed)
{
    return frac(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float i = float(v.id);
    float u = i / max(Count - 1.0, 1.0);
    float step = floor(frac(Time / Loop) * Loop * 12.0);
    float3 center = lerp(float3(-1.4, 1.55, 0.0), float3(1.4, 1.55, 0.0), u);
    float env = sin(u * PI);
    float coarse = Hash1(floor(u * 4.0) + step * 17.0, 53.0) - 0.5;
    float fine = Hash1(i + step * 131.0, 59.0) - 0.5;
    center.y += (coarse * 1.4 + fine * 0.55) * Amplitude * env * EffectOn;
    center.z += (Hash1(i + step * 197.0, 61.0) - 0.5) * Amplitude * 0.8 * env * EffectOn;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = float3(0.75, 0.70, 1.0);
    return float4(base * (0.6 + 0.9 * ndl), 1.0);
}
