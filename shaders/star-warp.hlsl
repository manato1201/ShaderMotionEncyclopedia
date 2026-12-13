// 星のワープ(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 星 72 個が角度と位相の種を持ち、位相は frac で循環する。
// 半径は位相の 1.6 乗で外へ加速し、星は速度に比例した長さの線分(筋)として描く。
// Warp = 0 では位相が進まず筋の長さも 0 になり、止まった点になる。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 WorldViewProj;
    float3   StarColor;
    float    Time;          // ループ内の時刻(秒)
    float    Warp;          // 1 = 流れる / 0 = 止まった星
    float    Loop;          // ループ秒数
    float    Cycles;        // 1 ループで星が何周するか(整数で頭尾一致)
    float    Exposure;      // 筋の長さ = 速度 × この秒数
    float    StarSize;      // 星の太さの基準
    float    Glow;          // 星の明るさ
    float    Aspect;        // 板の縦横比(幅 / 高さ)
    float    FogNear;
    float    FogFar;
    float3   LightDir;      // 光へ向かう向き(ワールド)
    float3   LightColor;
    float    _pad0;
    float3   SkyColor;
    float    _pad1;
    float3   GroundColor;
    float    _pad2;
    float3   FogColor;
    float    _pad3;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  depth : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    o.pos = mul(WorldViewProj, float4(v.pos, 1.0));
    o.uv = v.uv;
    o.depth = o.pos.w;                  // 透視投影では w がカメラからの距離になる
    return o;
}

static const float TAU = 6.2831853;
static const float R_MIN = 0.04;        // 星が生まれる半径
static const float R_MAX = 1.85;        // 星が消える半径(板の角 1.90 の少し内)

float Hash11(float p)
{
    p = frac(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return frac(p);
}

// 点 p と線分 a-b の距離と、線分上の位置(0 = 尾 / 1 = 頭)
float2 SegDist(float2 p, float2 a, float2 b)
{
    float2 pa = p - a;
    float2 ba = b - a;
    float h = saturate(dot(pa, ba) / max(dot(ba, ba), 1e-6));
    return float2(length(pa - ba * h), h);
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 p = i.uv * 2.0 - 1.0;
    p.x *= Aspect;                      // 距離が方向で歪まないように x を伸ばす

    // 背景: 上下のグラデーションと中心の淡い光、光の向きによる弱い照り返し
    float3 col = lerp(GroundColor * 0.6, SkyColor * 0.30, i.uv.y);
    col += StarColor * 0.05 * exp(-dot(p, p) * 2.5) * (0.4 + 0.6 * Warp);
    float sheen = max(dot(normalize(float3(p, 1.5)), LightDir), 0.0);
    col += LightColor * 0.01 * sheen;

    for (int s = 0; s < 72; s++)
    {
        float fi = float(s);
        float h1 = Hash11(fi * 3.0 + 1.0);  // 角度の種
        float h2 = Hash11(fi * 3.0 + 2.0);  // 位相の種
        float h3 = Hash11(fi * 3.0 + 3.0);  // 大きさと色の種

        float2 dir = float2(cos(h1 * TAU), sin(h1 * TAU));
        float phase = frac(h2 + Warp * Cycles * Time / Loop);
        float r = lerp(R_MIN, R_MAX, pow(phase, 1.6));           // 外へ加速する
        float vel = (R_MAX - R_MIN) * 1.6 * pow(phase, 0.6) * (Cycles / Loop);
        float streak = Warp * Exposure * vel;                    // 筋の長さは速度に比例
        float2 head = dir * r;
        float2 tail = dir * max(r - streak, 0.0);                // 尾は中心方向へ戻る

        float2 sd = SegDist(p, tail, head);
        float w = StarSize * lerp(0.55, 1.9, phase) * (0.7 + 0.7 * h3);
        float d = sd.x / w;
        float intensity = exp(-2.4 * d * d);
        float taper = lerp(1.0, lerp(0.2, 1.0, sd.y), Warp);    // 尾ほど薄く
        float fade = smoothstep(0.0, 0.08, phase) * (1.0 - smoothstep(0.85, 1.0, phase));
        float3 tint = lerp(float3(0.75, 0.85, 1.0), float3(1.0, 0.9, 0.75), h3);
        col += StarColor * tint * intensity * taper * fade
             * lerp(0.45, 1.6, phase) * Glow;
    }

    // 板の縁を少し落として枠になじませる
    float2 e = abs(i.uv * 2.0 - 1.0);
    float edge = (1.0 - smoothstep(0.92, 1.0, e.x)) * (1.0 - smoothstep(0.90, 1.0, e.y));
    col *= lerp(0.3, 1.0, edge);

    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    col = lerp(col, FogColor, fog);
    return float4(col, 1.0);
}
