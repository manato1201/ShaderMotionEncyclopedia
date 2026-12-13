// ニュートンのゆりかごを頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID で端かどうかを判定する。周期2秒を4区間に分け、左端は区間0で落ちて区間3で上がり、
// 右端は区間1で上がって区間2で落ちる。中央の3個は静止。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer NewtonsCradle : register(b0)
{
    float4x4 ViewProj;
    float    Time;         // 秒
    float    Amplitude;    // 振れ角の最大(rad)
    float    Period;       // 周期(秒)
    float    Spacing;      // 球の間隔
    float    StringLength; // 支点から球の中心までの長さ
    float    PivotY;       // 支点の高さ
};

struct VSIn
{
    float3 pos    : POSITION;   // 球(中心が原点)
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  swing  : TEXCOORD1;
};

static const float PI = 3.14159265;

// 何番目の球かの振れ角(rad)。正は右へ振れた状態
float CradleAngle(uint id, float t)
{
    float phase = fmod(t, Period);
    if (phase < 0.0) phase += Period;
    float quarter = Period * 0.25;
    float q = min(3.0, floor(phase / quarter));
    float u = (phase - q * quarter) / quarter;
    float rise = sin(PI * 0.5 * u);  // 0 → 1(衝突点で速く、頂点で止まる)
    float fall = cos(PI * 0.5 * u);  // 1 → 0(頂点で止まり、衝突点で速い)
    if (id == 0)
    {
        if (q < 0.5) return -Amplitude * fall;
        if (q > 2.5) return -Amplitude * rise;
        return 0.0;
    }
    if (id == 4)
    {
        if (q > 0.5 && q < 1.5) return Amplitude * rise;
        if (q > 1.5 && q < 2.5) return Amplitude * fall;
        return 0.0;
    }
    return 0.0;  // 中央の3個は静止
}

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float angle = CradleAngle(v.id, Time);
    float3 pivot = float3((i - 2.0) * Spacing, PivotY, 0.0);
    // 支点からひもの長さだけ下がった位置を、角度の分だけ回す
    float3 center = pivot + float3(StringLength * sin(angle), -StringLength * cos(angle), 0.0);

    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.swing = abs(angle) / Amplitude;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float3 N = normalize(i.normal);
    float ndl = saturate(dot(N, L));
    float spec = pow(saturate(dot(reflect(-L, N), float3(0.0, 0.0, 1.0))), 48.0);
    float3 baseCol = lerp(float3(0.78, 0.81, 0.85), float3(1.0, 0.69, 0.34), i.swing * 0.45);
    return float4(baseCol * (0.18 + 0.82 * ndl) + spec * 0.6, 1.0);
}
