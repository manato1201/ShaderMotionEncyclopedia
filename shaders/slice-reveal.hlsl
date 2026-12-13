// 横の帯がずれて集まる出現(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 帯ごとの遅延と左右交互の滑り込み。霧は除く。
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
    float bands = max(Param, 1.0);
    float band = floor(clamp((v.pos.y + 0.68) / 1.36, 0.0, 0.999) * bands);
    float delay = bands > 1.0 ? band / (bands - 1.0) * 0.6 : 0.0;
    float local = clamp((Progress - delay) / 0.4, 0.0, 1.0);
    o.local = local;
    float eased = local * local * (3.0 - 2.0 * local);
    float dir = fmod(band, 2.0) < 0.5 ? -1.0 : 1.0;
    float3 pos = v.pos;
    if (Fade < 0.5) pos.x += (1.0 - eased) * dir * 1.1;
    float4 world = mul(World, float4(pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    o.uv = v.uv;
    return o;
}

float4 PSMain(VSOut i, bool front : SV_IsFrontFace) : SV_Target
{
    float3 rel = i.posW - Center;
    float shadeMul = 1.0;
    float3 baseTint = float3(1.0, 1.0, 1.0);
    float field = clamp((i.objPos.y + 0.68) / 1.36, 0.0, 1.0) * 0.6;
    float alpha = Fade > 0.5 ? Progress : 1.0;
    clip(alpha - 0.004);
    if (Fade < 0.5) clip(i.local - 0.001);
    float edge = Fade > 0.5 ? 0.0 : (1.0 - smoothstep(0.0, 0.35, i.local)) * step(0.001, i.local);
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
