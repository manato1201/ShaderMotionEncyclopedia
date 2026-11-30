// 頂点の波(旗のはためき)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 竿からの距離 u で位相を遅らせ、振れ幅も u とともに増やして z を動かす。法線は近くの 2 点の差から作り直す。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。板は x = 0..Size.x(竿の側が 0)で作る。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;          // 秒
    float2   Size;          // 旗の幅と高さ
    float    Loop;          // ループ秒数(この秒数で波が 2 周する)
    float    Amp;           // 先端の振れ幅
    float    Waves;         // 旗の長さに乗る波の数
    float    Flutter;       // 先端の細かいはためき
    float    WaveOn;        // 0 = 止まった板
    float    _pad0;
    float3   BaseColor;
    float    _pad1;
    float3   LightDir;      // 光へ向かう向き(ワールド)
    float    _pad2;
    float3   LightColor;
    float    _pad3;
    float3   SkyColor;
    float    _pad4;
    float3   GroundColor;
    float    _pad5;
};

static const float TAU = 6.28318530718;

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float3 posW    : TEXCOORD1;
    float2 uv      : TEXCOORD2;
};

float Wave(float2 uv)
{
    float t = Time / Loop * 2.0;
    float phase = TAU * (uv.x * Waves - t) + uv.y * 0.9;
    float amp = Amp * pow(max(uv.x, 0.0), 1.3);
    float flutter = Flutter * uv.x * sin(TAU * (uv.x * Waves * 3.0 - t * 3.0) + uv.y * 5.0);
    return (amp * sin(phase) + flutter) * WaveOn;
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 p = v.pos;
    float z0 = Wave(v.uv);
    float e = 0.01;
    float zu = Wave(v.uv + float2(e, 0.0));
    float zv = Wave(v.uv + float2(0.0, e));
    float3 tu = float3(e * Size.x, 0.0, zu - z0);
    float3 tv = float3(0.0, e * Size.y, zv - z0);
    float3 n = normalize(cross(tu, tv));
    p.z += z0;

    float4 world = mul(World, float4(p, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, n));
    o.posW = world.xyz;
    o.uv = v.uv;
    return o;
}

float4 PSMain(VSOut i, bool front : SV_IsFrontFace) : SV_Target
{
    float3 N = normalize(i.normalW) * (front ? 1.0 : -1.0);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 40.0) * 0.12 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = BaseColor * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    return float4(col, 1.0);
}
