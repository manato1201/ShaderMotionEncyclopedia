// 風の揺れ(HLSL / Shader Model 6.0。インスタンス描画)
// GLSL 版と同じ計算: SV_InstanceID から根元の位置・高さ・向きを決め、高さの割合の 2 乗で曲げる。
// 位相は 風の向きに沿った位置 − 時間 に位置のノイズを足してずらす。
// 板 1 枚の頂点(x = 幅、y = 0..1 の高さの割合)を DrawIndexedInstanced で数千回描く想定。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;          // 秒
    float2   WindDir;       // 風の向き(XZ・正規化)
    float    Loop;          // ループの秒数
    float    Gusts;         // 1 周の突風の数
    float    Grid;          // 一辺のインスタンスの数
    float    Spacing;       // 根元の間隔(m)
    float    Radius;        // 草むらの半径(m)
    float    Strength;      // 曲げの強さ
    float    Wave;          // 空間の波数(rad/m)
    float    Jitter;        // 位置のノイズでずらす量(rad)
    float    SwayOn;        // 0 = 一斉にまっすぐ傾く / 1 = 根元固定で位置で遅れる
    float    _pad0;
    float3   RootColor;
    float    _pad1;
    float3   TipColor;
    float    _pad2;
    float3   GustColor;
    float    _pad3;
    float3   LightDir;
    float    _pad4;
    float3   LightColor;
    float    _pad5;
    float3   SkyColor;
    float    _pad6;
    float3   GroundColor;
    float    _pad7;
};

struct VSIn
{
    float3 pos : POSITION;
    uint   id  : SV_InstanceID;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float  y       : TEXCOORD0;
    float  gust    : TEXCOORD1;
    float  shade   : TEXCOORD2;
    float3 normalW : TEXCOORD3;
    float3 posW    : TEXCOORD4;
};

float Hash11(float x)
{
    return frac(sin(x * 91.3458) * 47453.5453);
}

float Hash21(float2 p)
{
    return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453);
}

float ValueNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), u.x), lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), u.x), u.y);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float id = (float)v.id;
    float2 cell = float2(id - Grid * floor(id / Grid), floor(id / Grid));
    float2 jit = float2(Hash11(id * 1.7 + 0.3), Hash11(id * 3.1 + 0.7)) - 0.5;
    float2 root = (cell - (Grid - 1.0) * 0.5 + jit * 0.9) * Spacing;
    float inside = step(length(root), Radius * (0.9 + 0.1 * Hash11(id * 2.3)));
    float hgt = lerp(0.32, 0.62, Hash11(id * 5.3)) * inside * (1.0 - 0.35 * smoothstep(0.6, 1.0, length(root) / Radius));
    float yaw = Hash11(id * 7.9) * 6.2831853;

    float2 side = float2(cos(yaw), sin(yaw));
    float y = v.pos.y;
    float3 p = float3(side.x * v.pos.x, y * hgt, side.y * v.pos.x);

    float omega = 6.2831853 * Gusts / Loop;
    float gust;
    float lean;
    if (SwayOn > 0.5)
    {
        float phase = dot(root, WindDir) * Wave - omega * Time + ValueNoise(root * 2.3) * Jitter;
        gust = 0.5 + 0.5 * sin(phase);
        lean = Strength * (0.25 + 0.75 * gust) * y * y;
    }
    else
    {
        gust = 0.5 + 0.5 * sin(-omega * Time);
        lean = Strength * (0.25 + 0.75 * gust) * y;
    }
    p.xz += WindDir * lean * hgt;
    p.y -= 0.5 * lean * lean * hgt * y;

    float3 up = normalize(float3(WindDir.x * lean * 2.0, 1.0, WindDir.y * lean * 2.0));
    float3 world = float3(root.x + p.x, p.y, root.y + p.z);
    o.pos = mul(ViewProj, float4(world, 1.0));
    o.y = y;
    o.gust = gust;
    o.shade = Hash11(id * 11.1);
    o.normalW = normalize(cross(float3(side.x, 0.0, side.y), up));
    o.posW = world;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    if (dot(N, V) < 0.0) N = -N;
    float ndl = saturate(dot(N, LightDir)) * 0.7 + 0.3;
    float3 baseCol = lerp(RootColor, TipColor, i.y) * (0.8 + 0.4 * i.shade);
    float3 ambient = lerp(GroundColor, SkyColor, 0.5 + 0.5 * i.y);
    float3 col = baseCol * (ambient + LightColor * ndl) / 3.14159265;
    col += GustColor * smoothstep(0.6, 1.0, i.gust) * i.y * i.y * 0.35 * SwayOn;
    return float4(col, 1.0);
}
