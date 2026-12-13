// 流れの場の線(ベクトル場を短い線で描く)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧だけ除く)。番号と時間だけの閉じた式で位置を決める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    LoopSec;
    float    On;          // 1 = 技法あり / 0 = なし
    float    Bend;        // 流れのうねりの大きさ(m)
    float    SegLen;        // 線分の長さ(m)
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
    uint   id     : SV_InstanceID;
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
    float id = (float)v.id;
    float3 center = float3(0.0, 0.0, 0.0);
    float3 local = v.pos;
    float3 nrm = v.normal;
    float3 col = ColorA;
    float alpha = 1.0;
    float glow = 0.0;
    o.local = v.pos;
    o.uv = float2(0.0, 0.0);
    float y0 = 0.35 + Hash11(id * 1.71) * 2.0;
    float z0 = (Hash11(id * 2.33) * 2.0 - 1.0) * 1.05;
    float x = -1.9 + frac(Hash11(id * 3.17) + Time / LoopSec) * 3.8;
    float bend = Bend * On;
    float y = y0 + bend * sin(1.4 * x + 2.0 * y0);
    float dydx = bend * 1.4 * cos(1.4 * x + 2.0 * y0);
    float3 dir = normalize(float3(1.0, dydx, 0.18 * bend * cos(0.9 * x + z0 * 2.0)));
    center = float3(x, y, z0 + 0.2 * bend * sin(0.9 * x + z0 * 2.0));
    local = BasisZ(dir, v.pos * float3(0.012, 0.012, SegLen));
    nrm = BasisZ(dir, v.normal);
    col = lerp(ColorA, ColorB, saturate((y0 - 0.35) / 2.0) * 0.45);
    glow = 0.55 + 0.45 * sin(6.2831853 * frac(x * 0.35 - Time / LoopSec * 2.0));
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

    return float4(col, alpha);
}
