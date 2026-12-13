// 積み木の崩れを頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID から何番目かを知って姿勢を決める。1 回の描画呼び出しで 6 個を描ける。
// GLSL 版と同じ計算: 上から順に倒れ始め、開始姿勢から終了姿勢へ補間し、4.6-6.0 秒は逆再生。
// 画面に収めるため全体を 0.55 倍して置く。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer StackCollapse : register(b0)
{
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数
    float    Count;         // 個数
    float    FallGap;       // 倒れ始めのずれ(秒)
    float    FallDuration;  // 1 個が倒れ切るまでの秒数
};

struct VSIn
{
    float3 pos    : POSITION;   // 球(中心が原点)
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos      : SV_Position;
    float3 normal   : TEXCOORD0;
    float  index    : TEXCOORD1;
    float  progress : TEXCOORD2;
};

// 積んだときの x のずれ(下から順)
float StartX(float i)
{
    if (i < 0.5) return 0.0;
    if (i < 1.5) return 0.04;
    if (i < 2.5) return -0.03;
    if (i < 3.5) return 0.05;
    if (i < 4.5) return -0.04;
    return 0.03;
}

// 倒れた後の x(下から順)。上の物ほど遠くへ散らばる
float EndX(float i)
{
    if (i < 0.5) return 0.55;
    if (i < 1.5) return 1.0;
    if (i < 2.5) return 1.45;
    if (i < 3.5) return 1.9;
    if (i < 4.5) return 2.35;
    return 2.8;
}

// 倒れた後の回転(度、下から順)
float EndRotDeg(float i)
{
    if (i < 0.5) return -82.0;
    if (i < 1.5) return -96.0;
    if (i < 2.5) return -86.0;
    if (i < 3.5) return -100.0;
    if (i < 4.5) return -90.0;
    return -94.0;
}

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float x = fmod(Time, Loop);
    if (x < 0.0) x += Loop;
    float te = x <= 4.6 ? x : 4.6 - (x - 4.6) * (4.6 / 1.4);   // 4.6-6.0 秒は逆再生
    float fallStart = 1.8 + (Count - 1.0 - i) * FallGap;        // 上から順に倒れる
    float u = smoothstep(fallStart, fallStart + FallDuration, te);

    float startY = 0.18 + i * 0.36;
    float endRot = radians(EndRotDeg(i));
    float endY = (abs(sin(endRot)) * 0.72 + abs(cos(endRot)) * 0.36) * 0.5;
    float lift = 0.05 + 0.02 * (Count - 1.0 - i);
    float2 pose = float2(
        lerp(StartX(i), EndX(i), u),
        lerp(startY, endY, u) + sin(3.14159265 * u) * lift);
    float rotZ = endRot * u;

    // 回転は頂点の位置と法線に反映する
    float c = cos(rotZ);
    float s = sin(rotZ);
    float3 rotated = float3(c * v.pos.x - s * v.pos.y, s * v.pos.x + c * v.pos.y, v.pos.z);
    float3 center = float3((pose.x - 0.9) * 0.55, pose.y * 0.55 + 0.1, 0.0);

    VSOut o;
    o.pos = mul(ViewProj, float4(center + rotated * 0.55, 1.0));
    o.normal = float3(c * v.normal.x - s * v.normal.y, s * v.normal.x + c * v.normal.y, v.normal.z);
    o.index = i / max(Count - 1.0, 1.0);
    o.progress = u;
    return o;
}

// 積み木ごとの色(下から順)
float3 BlockColor(float v)
{
    if (v < 0.1) return float3(0.25, 0.85, 0.78);
    if (v < 0.3) return float3(1.0, 0.69, 0.34);
    if (v < 0.5) return float3(1.0, 0.44, 0.38);
    if (v < 0.7) return float3(0.60, 0.55, 1.0);
    if (v < 0.9) return float3(0.89, 0.87, 0.84);
    return float3(0.55, 0.58, 0.61);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = BlockColor(i.index) * (1.0 - i.progress * 0.25);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
