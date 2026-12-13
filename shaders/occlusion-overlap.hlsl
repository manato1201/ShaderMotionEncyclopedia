// 重なりで奥行きを伝える動きを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 横に並んだ箱の列を時間の進みで中心へ寄せ、手前の箱が奥の箱を隠す重なりにする。
// 箱の横位置から奥行きを決める(左が手前、右が奥)。奥の箱ほど高く伸ばし、カメラは横に揺らす。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer OcclusionOverlap : register(b0)
{
    float4x4 World;
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    OverlapRatio;  // 寄せたときの横位置の倍率(0.18 / 1.2)
    float    DepthPerX;     // 横位置 1 あたりの奥行き(0.8 / 1.2)
    float    SwayAmp;       // カメラの横揺れの振れ幅
    float    FovDeg;        // 画角(縦・度)
    float    Aspect;
    float    HeightRatio;   // 奥の箱と手前の箱の高さの比
    float3   Eye;           // カメラの基準位置(横揺れを足す)
    float    TargetY;       // 見る点の高さ
    float    TargetZ;       // 見る点の奥行き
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
    float  rank    : TEXCOORD1;   // 0 = 手前、1 = 奥
};

float4x4 Perspective(float fovy, float aspect, float zn, float zf)
{
    float f = 1.0 / tan(fovy * 0.5);
    // 右手系・奥が -Z。深度は 0..1(D3D の約束)
    return float4x4(
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, zf / (zn - zf), zn * zf / (zn - zf),
        0, 0, -1, 0);
}

float4x4 LookAt(float3 eye, float3 target, float3 up)
{
    float3 z = normalize(eye - target);
    float3 x = normalize(cross(up, z));
    float3 y = cross(z, x);
    return float4x4(
        x.x, x.y, x.z, -dot(x, eye),
        y.x, y.y, y.z, -dot(y, eye),
        z.x, z.y, z.z, -dot(z, eye),
        0, 0, 0, 1);
}

// 0 → 1 → 0(ループの 5〜40% で寄せて重ね、60〜95% で離す)
float Gather(float t)
{
    float x = fmod(t, Loop) / Loop;
    return smoothstep(0.05, 0.4, x) * (1.0 - smoothstep(0.6, 0.95, x));
}

VSOut VSMain(VSIn v)
{
    float4 world = mul(World, float4(v.pos, 1.0));
    float3 center = float3(World[0][3], World[1][3], World[2][3]);   // 箱の中心
    float rank = saturate(center.x / 4.8 + 0.5);

    // 中心へ寄せる。箱そのものの幅は保ち、中心の横位置だけを縮める
    float compress = lerp(1.0, OverlapRatio, Gather(Time));
    float heightScale = lerp(0.75, 0.75 * HeightRatio, rank);        // 奥ほど高く
    float3 moved = float3(
        center.x * compress + (world.x - center.x),
        world.y * heightScale,
        center.z - center.x * DepthPerX + (world.z - center.z));     // 左が手前、右が奥

    // カメラの横揺れ(sin、ループの頭と尻で一致)
    float phase = fmod(Time, Loop) / Loop;
    float3 eye = Eye + float3(SwayAmp * sin(phase * 6.2831853), 0, 0);
    float4x4 view = LookAt(eye, float3(0, TargetY, TargetZ), float3(0, 1, 0));
    float4x4 proj = Perspective(radians(FovDeg), Aspect, 0.05, 100.0);

    VSOut o;
    o.pos = mul(proj, mul(view, float4(moved, 1.0)));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.rank = rank;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    // 手前だけ差し色、奥ほど暗くして重なりの境目を読めるようにする
    float3 base = lerp(float3(1.0, 0.69, 0.34), float3(0.89, 0.87, 0.84), smoothstep(0.0, 0.25, i.rank));
    base *= 1.0 - 0.35 * i.rank;
    float3 col = base * (0.18 + 0.82 * ndl);
    return float4(col, 1.0);
}
