// ゆっくり始まりゆっくり止まるを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 球 3 つのインスタンス番号をレーンとし、下から等速・イーズイン・イーズイン・アウトの
// 進み具合で横へずらす。距離も片道の時間も同じなので、両端には同時に着き、途中だけ離れる。
// 時刻の割り振りはデモと同じ: 左端で静止 → 往路 → 右端で静止 → 復路(ループ 6 秒)。
// 移動の幅は GLSL 版と同じ ±0.9。行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer SlowInSlowOut : register(b0)
{
    float4x4 WorldViewProj;
    float4x4 World;
    float    Time;         // 秒
    float    Loop;         // ループの長さ(秒)
    float    HalfTravel;   // 移動の半分の幅
    float    LaneSpacing;  // レーンの間隔
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   lane   : SV_InstanceID;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float3 color   : TEXCOORD1;
};

// 進み具合 u(0..1)の付け替え。レーン 0 等速・1 イーズイン・2 イーズイン・アウト
float EaseValue(uint lane, float u)
{
    if (lane == 1) return u * u;
    if (lane == 2) return u * u * (3.0 - 2.0 * u);
    return u;
}

// 時刻 t の進み具合(0 が左端、1 が右端)。復路では同じ式を逆向きに使う
float ProgressAt(float t, uint lane)
{
    float x = fmod(t, Loop);
    float halfHold = Loop / 12.0;  // 左端の静止はループの頭と尻に半分ずつ
    float leg = Loop / 3.0;        // 片道
    float hold = Loop / 6.0;       // 右端の静止
    if (x < halfHold) return 0.0;
    if (x < halfHold + leg) return EaseValue(lane, (x - halfHold) / leg);
    if (x < halfHold + leg + hold) return 1.0;
    if (x < halfHold + 2.0 * leg + hold)
        return 1.0 - EaseValue(lane, (x - halfHold - leg - hold) / leg);
    return 0.0;
}

VSOut VSMain(VSIn v)
{
    float p = ProgressAt(Time, v.lane);
    float3 pos = v.pos;
    pos.x += lerp(-HalfTravel, HalfTravel, p);
    pos.y += (float(v.lane) - 1.0) * LaneSpacing;

    VSOut o;
    o.pos = mul(WorldViewProj, float4(pos, 1.0));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.color = v.lane == 2 ? float3(1.0, 0.62, 0.3)
            : v.lane == 1 ? float3(0.5, 0.53, 0.57)
                          : float3(0.85, 0.82, 0.76);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = i.color * (0.18 + 0.82 * ndl);
    return float4(col, 1.0);
}
