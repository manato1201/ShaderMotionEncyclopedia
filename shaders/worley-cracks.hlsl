// ひび割れの模様(HLSL / Shader Model 6.0)
// GLSL 版の芯の計算を、エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)で書く(霧は省略)。
// Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。dxc 未実行のため verified は false。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    _pad0;
    float    CellScale;
    float    CrackWidth;
    float    Time;
    float    On;        // 比較用: 0 = 一様な面
    float3   BaseColor;
    float    _pad5;
    float3   CrackColor;
    float    _pad6;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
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

float3 Hash33(float3 p)
{
    p = frac(p * float3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return frac((p.xxy + p.yxx) * p.zyx);
}
float3 Worley(float3 p)
{
    float3 ip = floor(p);
    float f1 = 8.0;
    float f2 = 8.0;
    float id = 0.0;
    [unroll]
    for (int x = -1; x <= 1; x++)
    [unroll]
    for (int y = -1; y <= 1; y++)
    [unroll]
    for (int z = -1; z <= 1; z++)
    {
        float3 g = ip + float3(float(x), float(y), float(z));
        float3 o = Hash33(g);
        float d = length(g + o - p);
        if (d < f1) { f2 = f1; f1 = d; id = o.x; }
        else if (d < f2) { f2 = d; }
    }
    return float3(f1, f2, id);
}
float3 Shade(float3 base, float3 N, float3 posW, float specPow, float specAmt)
{
    float3 V = normalize(CameraPos - posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), specPow) * specAmt * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    return base * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 w = Worley(i.objPos * CellScale);
    float crack = (1.0 - smoothstep(0.0, CrackWidth, w.y - w.x)) * On;
    float tint = lerp(0.92, 1.08, w.z);
    float3 base = BaseColor * lerp(tint, 1.0, 1.0 - On) * (1.0 - 0.75 * crack);
    float3 N = normalize(i.normalW);
    float3 col = Shade(base, N, i.posW, 24.0, 0.1);
    float pulse = 0.55 + 0.45 * sin(Time * 1.0472);
    col += CrackColor * crack * crack * 1.6 * pulse;
    return float4(col, 1.0);
}
