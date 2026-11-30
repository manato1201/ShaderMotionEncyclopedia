// ホログラム(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 高さの縞+フレネル+走査の帯を足した光の量を、時刻のコマ番号の乱数でちらつかせる。
// 合成は加算(パイプラインの設定で One + One、深度は書かない)にする前提。頂点では一部の帯を横へずらす乱れを入れる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;          // 秒
    float3   HoloColor;
    float    Loop;          // ループ秒数
    float2   Height;        // 走査の帯が通る高さの範囲
    float    LineDensity;   // 1 単位の高さあたりの縞の本数
    float    FresnelPower;
    float    Flicker;       // ちらつきの強さ
    float3   _pad0;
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

float Hash11(float n)
{
    return frac(sin(n * 127.1 + 311.7) * 43758.5453);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 p = v.pos;
    float4 w0 = mul(World, float4(p, 1.0));
    float frame = floor(Time * 8.0);
    float glitch = step(0.82, Hash11(frame));
    float band = step(0.7, Hash11(floor(w0.y * 14.0) + frame * 7.0));
    p.x += (Hash11(frame + 3.0) - 0.5) * 0.12 * glitch * band;

    float4 world = mul(World, float4(p, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float t = Time / Loop;
    float s = 0.5 + 0.5 * sin(6.28318530718 * (i.posW.y * LineDensity - t * 6.0));
    float lines = smoothstep(0.35, 0.75, s);
    float fres = pow(saturate(1.0 - abs(dot(N, V))), max(FresnelPower, 0.01));
    float yScan = lerp(Height.x, Height.y, frac(t * 2.0));
    float d = (i.posW.y - yScan) / 0.05;
    float sweep = exp(-d * d);
    float flick = 1.0 - Flicker * Hash11(floor(Time * 12.0) + 17.0);
    float glow = (0.12 + 0.45 * lines + 1.3 * fres + 1.6 * sweep) * flick;
    return float4(HoloColor * glow, 1.0);
}
