// インターレース(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 夕景と走る車を描き、行の偶奇とフィールドで
// 明るさと車の位置をずらす。EffectOn = 0 ではプログレッシブ表示。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数
    float    EffectOn;      // 1 = 効果あり / 0 = 比較用オフ
    float    ScanLines;  // 走査線の本数(160)
    float    FogNear;
    float    FogFar;
    float3   LightDir;
    float    _pad0;
    float3   LightColor;
    float    _pad1;
    float3   SkyColor;
    float    _pad2;
    float3   GroundColor;
    float    _pad3;
    float3   FogColor;
    float    _pad4;
};

static const float TAU = 6.28318530718;

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float2 uv      : TEXCOORD0;
    float  depth   : TEXCOORD1;
    float3 normalW : TEXCOORD2;
    float3 world   : TEXCOORD3;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.world = world.xyz;
    return o;
}

float Box2(float2 p, float2 b)
{
    float2 d = abs(p) - b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

float3 Scene(float2 uv, float phase, float carShift)
{
    float3 col = lerp(float3(0.98, 0.55, 0.30), float3(0.25, 0.20, 0.55), smoothstep(0.35, 1.0, uv.y));
    float sun = 1.0 - smoothstep(0.10, 0.115, length((uv - float2(0.72, 0.58)) * float2(1.33, 1.0)));
    col = lerp(col, float3(1.0, 0.85, 0.45), sun);
    float ridge = 0.42 - abs(frac(uv.x * 2.0) - 0.5) * 0.35;
    col = lerp(col, float3(0.16, 0.14, 0.30), smoothstep(ridge, ridge - 0.01, uv.y));
    float ridge2 = 0.30 - abs(frac(uv.x * 3.0 + 0.4) - 0.5) * 0.22;
    col = lerp(col, float3(0.10, 0.12, 0.20), smoothstep(ridge2, ridge2 - 0.01, uv.y));
    col = lerp(col, float3(0.13, 0.16, 0.12), smoothstep(0.22, 0.21, uv.y));
    col = lerp(col, float3(0.08, 0.08, 0.10), smoothstep(0.16, 0.15, uv.y) * smoothstep(0.02, 0.03, uv.y));
    float dash = step(0.5, frac(uv.x * 8.0 - phase * 2.0)) * smoothstep(0.012, 0.0, abs(uv.y - 0.09));
    col = lerp(col, float3(0.9, 0.9, 0.9), dash);
    float carX = 0.5 + sin(phase * 2.0) * 0.34 + carShift;
    float2 cp = uv - float2(carX, 0.175);
    float body = Box2(cp * float2(1.33, 1.0), float2(0.165, 0.055));
    float cabin = Box2((cp - float2(-0.015, 0.085)) * float2(1.33, 1.0), float2(0.09, 0.045));
    col = lerp(col, float3(0.85, 0.20, 0.16), smoothstep(0.004, 0.0, min(body, cabin)));
    float wheel = min(length((cp - float2(-0.105, -0.062)) * float2(1.33, 1.0)),
                      length((cp - float2(0.105, -0.062)) * float2(1.33, 1.0)));
    col = lerp(col, float3(0.05, 0.05, 0.05), smoothstep(0.042, 0.036, wheel));
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float field = fmod(floor(frac(Time / Loop) * Loop * 30.0), 2.0);
    float scanLine = floor(i.uv.y * ScanLines);
    float parity = fmod(scanLine, 2.0);
    float bright = lerp(1.0, parity == field ? 1.0 : 0.55, EffectOn);
    float carShift = EffectOn * (parity == field ? 0.0 : 0.045 * cos(phase * 2.0));
    float3 col = Scene(i.uv, phase, carShift) * bright;
    float2 d = abs(i.uv - 0.5);
    col *= 1.0 - smoothstep(0.42, 0.5, max(d.x * 0.75, d.y)) * 0.6;
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    col = lerp(col, FogColor, fog);
    return float4(col, 1.0);
}
