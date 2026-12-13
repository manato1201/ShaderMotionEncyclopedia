// 滝のシート(流れる縦の筋の幕)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧だけ除く)。番号と時間だけの閉じた式で位置を決める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    LoopSec;
    float    On;          // 1 = 技法あり / 0 = なし
    float    Flow;        // 流れの速さの倍率
    float    Streak;        // 筋のコントラスト
    float    _pad0;
    float3   ColorA;
    float    _pad1;
    float3   ColorB;
    float    _pad2;
    float3   LightDir;
    float    _pad3;
    float3   CameraPos;
    float    _pad4;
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
    float3 color   : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 local   : TEXCOORD2;
    float2 uv      : TEXCOORD3;
    float  alpha   : TEXCOORD4;
    float  glow    : TEXCOORD5;
    float3 posW    : TEXCOORD6;
};

float Hash11(float x) { return frac(sin(x * 91.3458) * 47453.5453); }
float Hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float3 BasisZ(float3 dir, float3 v)
{
    float3 f = normalize(dir);
    float3 up = abs(f.y) > 0.9 ? float3(1.0, 0.0, 0.0) : float3(0.0, 1.0, 0.0);
    float3 r = normalize(cross(up, f));
    float3 u = cross(f, r);
    return r * v.x + u * v.y + f * v.z;
}
float3 BasisY(float3 dir, float3 v)
{
    float3 f = normalize(dir);
    float3 up = abs(f.y) > 0.9 ? float3(1.0, 0.0, 0.0) : float3(0.0, 1.0, 0.0);
    float3 r = normalize(cross(up, f));
    float3 u = cross(f, r);
    return r * v.x + f * v.y + u * v.z;
}
float3 RotX(float3 v, float a)
{
    float c = cos(a), s = sin(a);
    return float3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
}
float3 RotZ(float3 v, float a)
{
    float c = cos(a), s = sin(a);
    return float3(c * v.x - s * v.y, s * v.x + c * v.y, v.z);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float id = 0.0;
    float3 center = float3(0.0, 0.0, 0.0);
    float3 local = v.pos;
    float3 nrm = v.normal;
    float3 col = ColorA;
    float alpha = 1.0;
    float glow = 0.0;
    o.local = v.pos;
    o.uv = v.uv;
    float vv = v.uv.y;
    float bendTop = pow(smoothstep(0.72, 1.0, vv), 2.0);
    float bendBot = pow(smoothstep(0.18, 0.0, vv), 2.0);
    center = float3(0.0, 1.55, 0.15);
    local = float3(v.pos.x * (1.0 + 0.25 * (1.0 - vv)), v.pos.y,
                   -0.55 * bendTop + 0.25 * bendBot);
    nrm = normalize(float3(0.0, 0.35 * bendTop - 0.3 * bendBot, 1.0));
    col = ColorA;
    alpha = 0.8;
    o.pos = mul(ViewProj, float4(center + local, 1.0));
    o.color = col;
    o.normalW = normalize(nrm);
    o.alpha = alpha;
    o.glow = glow;
    o.posW = center + local;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float ndl = abs(dot(N, LightDir));
    float3 col = i.color * (0.55 + 0.45 * ndl) + i.color * i.glow;
    float alpha = i.alpha;
    float colId = floor(i.uv.x * 90.0);
    float seed = Hash21(float2(colId, 3.7));
    float flowT = Time * (5.0 / 6.0) * Flow * On; // 6s で 5 周しループがつながる
    float stripe = 0.5 + 0.5 * sin((i.uv.y * 14.0 + flowT * 6.2831853) + seed * 6.2831853);
    stripe = pow(stripe, lerp(1.0, 2.2, saturate(Streak * 0.5)));
    float edge = smoothstep(0.0, 0.16, i.uv.x) * smoothstep(1.0, 0.84, i.uv.x);
    float ends = smoothstep(0.0, 0.1, i.uv.y) * smoothstep(1.0, 0.92, i.uv.y);
    col = lerp(col, ColorB, stripe * 0.65);
    alpha = (0.45 + 0.45 * stripe) * edge * ends + 0.08 * edge;
    return float4(col, alpha);
}
