// 磁力線(双極子の場の線)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧だけ除く)。番号と時間だけの閉じた式で位置を決める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    LoopSec;
    float    On;          // 1 = 技法あり / 0 = なし
    float    Spread;        // 線の広がりの倍率
    float    SegLen;        // 区間の長さ(m)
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
float3 DipolePos(float theta, float phi, float L)
{
    float s = sin(theta);
    float r = L * s * s;
    float radial = r * s;
    return float3(cos(phi) * radial, r * cos(theta) * 1.6, sin(phi) * radial);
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
    float lineV = floor(id / 48.0);
    float seg = fmod(id, 48.0);
    float u = seg / 47.0;
    float theta = lerp(0.18, 3.14159265 - 0.18, u);
    float phi = floor(lineV / 6.0) * 1.5707963 + 0.4;
    float L = (0.55 + 0.16 * fmod(lineV, 6.0)) * Spread;
    float3 c0 = float3(0.0, 1.45, 0.0);
    float3 pOn = c0 + DipolePos(theta, phi, L);
    float3 tang = DipolePos(theta + 0.02, phi, L) - DipolePos(theta - 0.02, phi, L);
    float3 dirOff = normalize(float3(cos(phi) * sin(theta), cos(theta), sin(phi) * sin(theta)));
    float3 pOff = c0 + dirOff * (0.25 + 1.15 * u) * Spread;
    center = lerp(pOff, pOn, On);
    float3 dir = lerp(dirOff, normalize(tang), On);
    local = BasisZ(dir, v.pos * float3(0.011, 0.011, SegLen));
    nrm = BasisZ(dir, v.normal);
    col = lerp(ColorB, ColorA, abs(cos(theta)));
    float dash = 0.5 + 0.5 * sin(6.2831853 * (u * 3.0 - Time / 4.0));
    glow = lerp(0.35, 0.25 + 0.9 * dash, On);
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
