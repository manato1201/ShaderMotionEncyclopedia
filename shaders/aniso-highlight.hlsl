// 異方性の鏡面(HLSL / Shader Model 6.0。Kajiya-Kay 型)
// GLSL 版と同じ計算: 磨きの筋の向き T と中間ベクトル H がなす角の sin を指数で絞り、筋に直交する向きへハイライトを伸ばす。
// T は Y 軸まわりの円周の向き (-z, 0, x)。メッシュが接線を持っているなら、その接線を使えばよい。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    AnisoOn;        // 0 = 丸いハイライト(N·H)/ 1 = 筋の向きで伸ばす(T·H)
    float3   BaseColor;
    float    Shininess;      // 鏡面の鋭さ(両方の式で同じ指数)
    float3   SpecColor;
    float    SpecStrength;
    float3   LightDir;       // 光へ向かう向き(ワールド)
    float    Shift;          // 筋の向きを法線の側へ傾ける量
    float3   LightColor;
    float    Hairline;       // 磨きの筋の濃さ
    float3   SkyColor;
    float    _pad0;
    float3   GroundColor;
    float    _pad1;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos      : SV_Position;
    float3 normalW  : TEXCOORD0;
    float3 tangentW : TEXCOORD1;
    float3 posW     : TEXCOORD2;
    float3 objPos   : TEXCOORD3;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 t = float3(-v.pos.z, 0.0, v.pos.x);          // 円周の向き(同心円の磨きの筋)
    if (dot(t, t) < 1e-8) t = float3(1.0, 0.0, 0.0);   // 軸の上は仮の向き
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.tangentW = normalize(mul((float3x3)World, t));
    o.posW = world.xyz;
    o.objPos = v.pos;
    return o;
}

float Hash11(float x)
{
    return frac(sin(x * 127.1) * 43758.5453);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));

    float r = length(i.objPos.xz);
    float lineMul = lerp(1.0, 0.75 + 0.5 * Hash11(floor(r * 260.0)), Hairline);

    float spec;
    if (AnisoOn > 0.5)
    {
        float3 T = normalize(i.tangentW + N * Shift);
        float th = dot(T, H);
        float sinTH = sqrt(max(1.0 - th * th, 0.0));
        spec = pow(sinTH, Shininess) * smoothstep(0.0, 0.35, ndl);
    }
    else
    {
        spec = pow(saturate(dot(N, H)), Shininess) * smoothstep(0.0, 0.35, ndl);
    }

    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = BaseColor * lineMul * (ambient + LightColor * ndl) / 3.14159265;
    col += SpecColor * LightColor * spec * SpecStrength * lineMul * 0.3;
    return float4(col, 1.0);
}
