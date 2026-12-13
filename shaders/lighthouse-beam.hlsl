// 灯台の回る光をシェーダーで再現する(HLSL / Shader Model 6.0)
// 光の束の角度は θ = 2πt/8。場所の角度 atan2(z, x) との差が小さい所だけ明るくする。
// 明るさは pow(max(cos(差), 0), 18) で、束が正面を向いた一瞬だけ 1 になる。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LighthouseBeam : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float    Loop;        // ループの長さ(秒。8)
    float    On;          // 1 = 回る、0 = 固定の光
    float    FixedAngle;  // 固定時の角度(ラジアン。-0.7)
    float    Sharpness;   // 明るさの鋭さ(18)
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
    // 束の角度。off(On=0)は固定の -0.7rad
    float rotating = 6.2831853 * fmod(Time, Loop) / Loop;
    float beam = lerp(FixedAngle, rotating, step(0.5, On));
    // この場所が灯台から見てどの方向にあるか
    float here = atan2(i.world.z, i.world.x);
    float diff = here - beam;
    float pass = pow(max(cos(diff), 0.0), Sharpness);
    // 灯台から遠いほど束は弱くなる
    float r = length(i.world.xz);
    float falloff = 1.0 / (1.0 + 0.08 * r * r);
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = float3(0.85, 0.82, 0.78);
    float3 col = base * (0.12 + 0.35 * ndl)
               + float3(1.0, 0.69, 0.34) * pass * falloff * 1.8;
    return float4(col, 1.0);
}
