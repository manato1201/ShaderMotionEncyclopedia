// トルシェのタイル(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: セルごとの乱数で左右を反転し、向かい合う 2 つの角を中心にした 4 分円までの距離で線を描く。
// 弧に沿った位置をセルの市松でそろえ、その上に流れる光を乗せる。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    TruchetOn;      // 0 = 格子の線 / 1 = トルシェ
    float3   FloorColor;
    float    Cell;           // セルの大きさ
    float3   LineColor;
    float    Width;          // 線の太さ(セルに対する割合)
    float3   GlowColor;
    float    Seed;
    float3   LightDir;
    float    Flow;           // 流れの位相
    float3   LightColor;
    float    Dashes;         // 1 本の弧の上の光の数
    float3   SkyColor;
    float    Glow;
    float3   GroundColor;
    float    _pad0;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos       : SV_Position;
    float3 objPos    : TEXCOORD0;
    float3 objNormal : TEXCOORD1;
    float3 normalW   : TEXCOORD2;
    float3 posW      : TEXCOORD3;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.objNormal = v.normal;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float Hash21(float2 p)
{
    return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 an = abs(i.objNormal);
    float2 uv = an.y > max(an.x, an.z) ? i.objPos.xz : (an.x > an.z ? i.objPos.zy : i.objPos.xy);
    float2 p = uv / Cell;
    float2 cell = floor(p);
    float2 f = frac(p);

    float d;
    float s = 0.0;
    if (TruchetOn > 0.5)
    {
        if (Hash21(cell + Seed * 17.0) > 0.5) f.x = 1.0 - f.x;
        float2 a = f;
        float2 b = 1.0 - f;
        float da = abs(length(a) - 0.5);
        float db = abs(length(b) - 0.5);
        float2 c = da < db ? a : b;
        d = min(da, db);
        s = atan2(c.y, c.x) / 1.5707963;
        float parity = (cell.x + cell.y) - 2.0 * floor((cell.x + cell.y) * 0.5);
        s = parity > 0.5 ? 1.0 - s : s;
    }
    else
    {
        d = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    }
    float aa = fwidth(d) * 1.2;
    float lineMask = 1.0 - smoothstep(Width * 0.5 - aa, Width * 0.5 + aa, d);
    float dash = 0.0;
    if (TruchetOn > 0.5)
    {
        float x = frac(s * Dashes - Flow * Dashes);
        dash = smoothstep(0.0, 0.05, x) * (1.0 - smoothstep(0.16, 0.22, x)) * lineMask;
    }

    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 48.0) * 0.2 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 albedo = lerp(FloorColor, LineColor, lineMask);
    float3 col = albedo * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    col = lerp(col, GlowColor * Glow, dash);
    return float4(col, 1.0);
}
