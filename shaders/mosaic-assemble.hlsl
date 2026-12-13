// モザイクの小片が集まって形になる(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 出現の順番 field(0..1)が進み具合を超えた画素を clip() で捨て、境目の内側を光らせる。霧は除く。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Progress;
    float3   BaseColor;
    float    Param;
    float3   EdgeColor;
    float    EdgeWidth;
    float3   Center;
    float    EdgeGlow;
    float3   LightDir;
    float    Fade;
    float3   LightColor;
    float    Delay;
    float3   SkyColor;
    float    Side;
    float3   GroundColor;
    float    _pad0;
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
    float3 objPos  : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 posW    : TEXCOORD2;
    float2 uv      : TEXCOORD3;
    float  local   : TEXCOORD4;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    o.local = 1.0;
    float3 pos = v.pos;
    float4 world = mul(World, float4(pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    o.uv = v.uv;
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
        p = p * 2.03 + 17.1;
        a *= 0.5;
    }
    return v / 0.9375;
}

float4 PSMain(VSOut i, bool front : SV_IsFrontFace) : SV_Target
{
    float3 rel = i.posW - Center;
    float shadeMul = 1.0;
    float3 baseTint = float3(1.0, 1.0, 1.0);
    float cellSize = 1.5 / max(Param, 1.0);
    float3 cell = floor(i.objPos / cellSize);
    float field = Hash13(cell * 1.7);
    float3 f = frac(i.objPos / cellSize);
    float border = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    shadeMul = 0.72 + 0.28 * smoothstep(0.0, 0.14, border);
    float alpha;
    float edge = 0.0;
    if (Fade > 0.5) {
        alpha = Progress;
        clip(alpha - 0.004);
    } else {
        alpha = 1.0;
        float ew = max(EdgeWidth, 1e-4);
        float cut = Progress * (1.0 + 2.0 * ew) - ew;
        clip(cut - field);
        edge = smoothstep(cut - ew, cut, field); // 境界に近いほど 1
    }
    float3 N = normalize(i.normalW) * (front ? 1.0 : -1.0);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 48.0) * 0.22 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 baseCol = BaseColor * baseTint * shadeMul * (front ? 1.0 : 0.3);
    float3 col = baseCol * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    col += EdgeColor * edge * edge * EdgeGlow;
    return float4(col, alpha);
}
