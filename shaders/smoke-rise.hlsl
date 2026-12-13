// 立ちのぼる煙(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 板のピクセルで煙の塊 24 個を描く。各塊は年齢 age = frac(t / 8 + seed) を持ち、
// 年齢とともに上がって広がり、濃さが薄れる。Animate = 0 では年齢が固定分布になり静止する。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    Animate;       // 1 = 年齢が進む / 0 = 年齢を固定分布にして静止
    float    Density;       // 塊 1 個の濃さ(0.55)
    float    Sway;          // 上がるほど横へ流れる量(0.08)
    float3   BaseColor;     // 煙の色
    float    _pad0;
    float3   EmberColor;    // 根元で受ける火の色
    float    _pad1;
    float3   LightDir;      // 光へ向かう向き(ワールド)
    float    _pad2;
    float3   LightColor;
    float    _pad3;
    float3   SkyColor;
    float    FogNear;
    float3   GroundColor;
    float    FogFar;
    float3   FogColor;
    float    _pad4;
};

struct VSIn
{
    float3 pos : POSITION;  // 板の座標(x: -0.8..0.8 / y: -1.1..1.1)
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 local : TEXCOORD0;
    float3 posW  : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.local = v.pos.xy;
    o.posW = world.xyz;
    return o;
}

float Hash11(float p)
{
    p = frac(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return frac(p);
}

float Hash21(float2 p)
{
    float3 p3 = frac(float3(p.x, p.y, p.x) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}

// 値ノイズ(格子の 4 隅の乱数を滑らかに補間)
float ValueNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    float a = Hash21(i);
    float b = Hash21(i + float2(1.0, 0.0));
    float c = Hash21(i + float2(0.0, 1.0));
    float d = Hash21(i + float2(1.0, 1.0));
    return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}

float Fbm(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    [unroll]
    for (int i = 0; i < 3; i++)
    {
        v += a * ValueNoise(p);
        p = p * 2.03 + 17.1;
        a *= 0.5;
    }
    return v / 0.875;
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 p = i.local;
    float2 light2 = normalize(LightDir.xy + float2(0.001, 0.0)); // 板の面での光の向き(陰影用)

    float transmittance = 1.0;  // 残りの透け具合。塊を重ねるたびに掛けていく
    float weightSum = 0.0;
    float shadeSum = 0.0;
    float warmSum = 0.0;

    [unroll]
    for (int k = 0; k < 24; k++)
    {
        float fi = float(k);
        float seed = fi / 24.0;
        float h1 = Hash11(fi * 7.13 + 1.7);
        float h2 = Hash11(fi * 3.71 + 9.2);

        // 年齢: 0 で生まれ、1 で消える。Animate = 0 では seed の固定分布のまま静止する
        float age = frac(seed + Animate * Time / Loop);

        // 中心: 下(-0.95)から上(1.00)へ上がり、上がるほど横へ揺れて流れる
        float2 center = float2(
            (h1 - 0.5) * 0.24 + sin(age * 6.2831853 + seed * 6.2831853) * Sway * age,
            lerp(-0.95, 1.0, age));
        float radius = lerp(0.09, 0.34, age) * (0.8 + 0.4 * h2); // 広がりながら上がる

        float2 q = (p - center) / radius;
        float d = length(q);
        if (d > 1.35) continue;

        // 縁をノイズで崩す。ノイズを年齢で下へ流すと、塊の中で渦巻くように見える
        float n = Fbm(q * 2.2 + seed * 37.0 + float2(0.0, -age * 1.5));
        float fall = 1.0 - smoothstep(0.15, 1.0, d + (n - 0.5) * 0.55);

        // 出入り: 生まれてすぐ濃くなり、上半分でゆっくり薄れる
        float envelope = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.55, 1.0, age));
        float a = clamp(fall * envelope * Density * (0.7 + 0.6 * h2), 0.0, 0.85);
        if (a < 0.001) continue;

        transmittance *= 1.0 - a;
        weightSum += a;
        shadeSum += a * clamp(0.5 + 0.6 * dot(q, light2), 0.0, 1.0);
        float warm = 1.0 - age;
        warmSum += a * warm * warm * warm;
    }

    float alpha = 1.0 - transmittance;
    clip(alpha - 0.003);
    float shade = shadeSum / max(weightSum, 1e-4);
    float warmAvg = warmSum / max(weightSum, 1e-4);

    float3 ambient = lerp(GroundColor, SkyColor, 0.65);
    float3 col = BaseColor * (ambient + LightColor * (0.25 + 0.55 * shade)) / 3.14159265;
    col = lerp(col, EmberColor * (0.35 + 0.65 * shade), warmAvg * 0.5);

    float depth = distance(CameraPos, i.posW);
    float fog = clamp((depth - FogNear) / (FogFar - FogNear), 0.0, 1.0);
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}
