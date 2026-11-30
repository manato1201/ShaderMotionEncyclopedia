// トゥーンの段階陰影(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: N·L を steps 段に丸め、境目の手前 EdgeSoft の幅だけなめらかに次の段へつなぐ。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Steps;         // 段の数(2 以上)
    float3   BaseColor;
    float    EdgeSoft;      // 段の境目のぼかし幅(N·L の幅)
    float3   LightDir;      // 光へ向かう向き(ワールド)
    float    SpecSize;      // ハイライトの大きさ
    float3   LightColor;
    float    Toon;          // 0 = なめらか / 1 = 段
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
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float3 posW    : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

// N·L(0..1)を steps 段の値に丸める。境目の手前だけなめらかに上がる
float ToonLevel(float ndl, float steps, float soft)
{
    float x = ndl * steps;
    float w = clamp(soft * steps, 1e-4, 1.0);
    float level = floor(x) + smoothstep(1.0 - w, 1.0, frac(x));
    return min(level, steps - 1.0) / (steps - 1.0);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float ndh = saturate(dot(N, H));
    float steps = max(floor(Steps + 0.5), 2.0);

    float diffuse = lerp(ndl, ToonLevel(ndl, steps, EdgeSoft), Toon);

    float specSmooth = pow(ndh, 48.0) * step(0.0, ndl);
    float soft = max(EdgeSoft, 1e-3);
    float specToon = smoothstep(1.0 - SpecSize - soft, 1.0 - SpecSize, ndh) * step(1e-3, ndl);
    float spec = lerp(specSmooth, specToon, Toon) * 0.35;

    float sky = lerp(N.y * 0.5 + 0.5, 0.6, Toon);
    float3 ambient = lerp(GroundColor, SkyColor, sky);
    float3 col = BaseColor * (ambient + LightColor * diffuse) / 3.14159265 + LightColor * spec;
    return float4(col, 1.0);
}
