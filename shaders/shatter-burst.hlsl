// 砕けて飛び散る破片を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 破片ごとの割れる前の位置・半分の大きさ・初速・回転の軸と回数は構造化バッファで受け取り(前もって分けておく)、
// 破裂からの時間で放物線に乗せる。角速度は「着地までに 90° × 回数」になるように決め、着地の瞬間に向きがそろう。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Shatter : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Burst;     // 破裂の時刻
    float    Gravity;
    float    Slide;     // 着地後に滑る速さの割合
    float    Friction;  // 止まる速さ
    float3   _pad;
};

struct Piece
{
    float3 center;      // 割れる前の中心
    float  axis;        // 0 = X 軸、2 = Z 軸
    float3 halfSize;    // 半分の大きさ
    float  turns;       // 着地までの 90° の回数
    float3 velocity;    // 初速
    float  _pad;
};
StructuredBuffer<Piece> Pieces : register(t0);

struct VSIn
{
    float3 pos    : POSITION;   // 1 × 1 × 1 の箱(中心が原点)
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
};

float3 RotateAxis(float3 v, bool aroundX, float a)
{
    float c = cos(a), s = sin(a);
    return aroundX ? float3(v.x, v.y * c - v.z * s, v.y * s + v.z * c)
                   : float3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
}

VSOut VSMain(VSIn v)
{
    Piece pc = Pieces[v.id];
    bool aroundX = pc.axis < 1.0;
    float odd = fmod(pc.turns, 2.0);
    float hy = lerp(pc.halfSize.y, aroundX ? pc.halfSize.z : pc.halfSize.x, odd);   // 着地したときの縦の半分

    float tau = max(Time - Burst, 0.0);
    float vy = pc.velocity.y;
    float land = (vy + sqrt(vy * vy + 2.0 * Gravity * (pc.center.y - hy))) / Gravity;
    float tf = min(tau, land);
    float3 p = pc.center + pc.velocity * tf;
    p.y = pc.center.y + vy * tf - 0.5 * Gravity * tf * tf;
    if (tau > land)
    {
        float d = (1.0 - exp(-Friction * (tau - land))) / Friction;
        p.xz += pc.velocity.xz * Slide * d;
        p.y = hy;
    }
    float ang = pc.turns * 1.5707963 * tf / land * (aroundX ? 1.0 : -1.0);

    VSOut o;
    float3 local = RotateAxis(v.pos * pc.halfSize * 2.0, aroundX, ang);
    o.pos = mul(ViewProj, float4(p + local, 1.0));
    o.normal = RotateAxis(v.normal, aroundX, ang);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    return float4(float3(0.89, 0.87, 0.84) * (0.2 + 0.8 * ndl), 1.0);
}
