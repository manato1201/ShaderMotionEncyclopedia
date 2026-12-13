// 法線マップ(凹凸の見せかけ)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    On;            // 1 = この技法を使う / 0 = 使わない
    float3   BaseColor;
    float    _pad0;
    float3   LightDir;      // 光へ向かう向き(ワールド)
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float    BumpStrength;
    float    BumpScale;
    float2   _pad5;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float3 posW    : TEXCOORD1;
    float2 uv      : TEXCOORD2;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    float3x3 m = (float3x3)World;
    // 余因子行列(= det × 逆転置)で法線を移す。非一様スケールでも向きが正しい。
    // HLSL の m[i] は行なので、列を取り出してから外積を取る
    float3 c0 = float3(m[0][0], m[1][0], m[2][0]);
    float3 c1 = float3(m[0][1], m[1][1], m[2][1]);
    float3 c2 = float3(m[0][2], m[1][2], m[2][2]);
    o.normalW = normalize(cross(c1, c2) * v.normal.x + cross(c2, c0) * v.normal.y + cross(c0, c1) * v.normal.z);
    o.posW = world.xyz;
    o.uv = v.uv;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 L = normalize(LightDir);
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float2 p = i.uv * BumpScale;
    float tau = 6.2831853;
    float2 grad = float2(cos(tau * p.x) * sin(tau * p.y),
                         sin(tau * p.x) * cos(tau * p.y)) * tau;
    float3 tangentW = normalize(float3(1.0, 0.0, 0.0) - N * N.x);
    float3 bitangentW = normalize(cross(N, tangentW));
    float3 bumped = normalize(N - (tangentW * grad.x + bitangentW * grad.y) * BumpStrength * 0.05);
    float3 Ns = lerp(N, bumped, On);
    float diff = saturate(dot(Ns, L));
    float3 H = normalize(L + V);
    float spec = pow(saturate(dot(Ns, H)), 48.0) * 0.35 * smoothstep(-0.1, 0.1, dot(Ns, L));
    float3 col = BaseColor * (ambient * 2.0 + LightColor * diff) / 3.14159265 + LightColor * spec;
    return float4(col, 1.0);
}
