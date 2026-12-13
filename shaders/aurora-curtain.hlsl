// オーロラのカーテン(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 縦の筋(sin の重ね)に下端の波と高さ方向の包絡を掛け、
// 下は緑・上は紫寄りのグラデーションで光の幕にする。Aurora = 0 では星だけの暗い空。
// 時間は位相 phase = Time / Loop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    Aurora;        // 1 = カーテンあり / 0 = 星だけの暗い空(比較用)
    float    Intensity;     // 幕の明るさ(1.6)
    float    RayFreq;       // 縦筋の細かさ(140)
    float    WaveAmp;       // 下端の波の振幅(0.10)
    float    FogNear;
    float    FogFar;
    float3   ColorLow;      // 下端の緑
    float    _pad0;
    float3   ColorMid;      // 中ほどの青緑
    float    _pad1;
    float3   ColorHigh;     // 上の紫
    float    _pad2;
    float3   LightDir;      // 光へ向かう向き(ワールド。空の淡い光の位置に使う)
    float    _pad3;
    float3   LightColor;
    float    _pad4;
    float3   SkyColor;
    float    _pad5;
    float3   GroundColor;
    float    _pad6;
    float3   FogColor;
    float    _pad7;
};

static const float TAU = 6.28318530718;

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  depth : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;                               // 透視投影では w が視点からの奥行き
    return o;
}

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}

// 星: 格子ごとに 1 つ、位置と明るさをハッシュで決める。瞬きの時間係数 3 は整数周期
float Stars(float2 uv, float phase)
{
    float2 g = uv * float2(220.0, 124.0);           // 板の縦横比に合わせ、格子をほぼ正方形にする
    float2 cell = floor(g);
    float2 f = frac(g) - 0.5;
    float rnd = Hash21(cell);
    float2 offs = float2(Hash21(cell + 17.17), Hash21(cell + 43.43)) - 0.5;
    float d = length(f - offs * 0.7);
    float core = 1.0 - smoothstep(0.0, 0.09, d);
    float twinkle = 0.75 + 0.25 * sin(phase * 3.0 + rnd * TAU);
    return core * step(0.92, rnd) * (0.35 + 0.65 * frac(rnd * 7.31)) * twinkle;
}

// 幕 1 枚分。戻り値は (明るさ, 下端からの高さ h)
float2 Curtain(float2 uv, float phase, float base, float shift)
{
    // 下端の波: 横周期 2 と 5、時間係数 1 と −2(すべて整数周期)
    float edge = base
        + WaveAmp * sin(uv.x * TAU * 2.0 + phase + shift)
        + WaveAmp * 0.5 * sin(uv.x * TAU * 5.0 - phase * 2.0 + shift * 1.7);
    float h = uv.y - edge;
    // 高さの包絡: 下端で立ち上がり、上へ exp でゆっくり落ちる
    float env = smoothstep(0.0, 0.07, h) * exp(-max(h, 0.0) * 3.4);
    env *= 1.0 - smoothstep(0.82, 1.0, uv.y);       // 板の上端では消し切る
    float fringe = exp(-abs(h) * 24.0) * 0.55 * smoothstep(-0.01, 0.02, h); // 下端の明るい縁
    // 縦筋: 横位置を高さでずらして曲げ、細かい sin に緩い明暗の帯を重ねる
    float warp = 0.045 * sin(uv.y * 5.0 - phase + uv.x * TAU * 2.0 + shift);
    float rays = 0.5 + 0.5 * sin((uv.x + warp) * RayFreq
        + 1.6 * sin(uv.x * TAU * 7.0 - phase * 2.0 + shift));
    rays = pow(rays, 1.8);
    float bands = 0.55 + 0.45 * sin(uv.x * TAU * 6.0 + phase
        + 1.8 * sin(uv.x * TAU * 2.0 - phase + shift));
    float side = smoothstep(0.0, 0.10, uv.x) * (1.0 - smoothstep(0.90, 1.0, uv.x));
    float b = (env + fringe) * side * (0.30 + 0.70 * rays) * bands;
    return float2(b, h);
}

// 高さで引く色: 下は緑、中ほどは青緑、上は紫寄り
float3 AuroraColor(float h)
{
    float g = saturate(h * 1.7);
    float3 col = lerp(ColorLow, ColorMid, smoothstep(0.0, 0.45, g));
    return lerp(col, ColorHigh, smoothstep(0.45, 1.0, g));
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;

    // 暗い空: 地平側と天頂側の色を混ぜ、光の向きに淡い光を置く
    float3 col = lerp(GroundColor, SkyColor, i.uv.y) * 0.12 + float3(0.004, 0.008, 0.020);
    float2 glowPos = float2(0.5 + 0.35 * LightDir.x, 0.72);
    float2 gd = (i.uv - glowPos) * float2(1.78, 1.0);
    col += LightColor * exp(-dot(gd, gd) * 8.0) * 0.045;

    // 幕 2 枚: 手前は低く明るく、奥は高く薄く紫寄り
    float2 c1 = Curtain(i.uv, phase, 0.30, 0.0);
    float2 c2 = Curtain(i.uv, phase, 0.52, 2.1);
    c2.x *= 0.38;
    float bright = (c1.x + c2.x) * Intensity * Aurora;

    // 星は幕の明るい所で沈める
    col += LightColor * 0.35 * Stars(i.uv, phase) * (1.0 - 0.7 * saturate(bright));

    col += AuroraColor(c1.y) * c1.x * Intensity * Aurora;
    col += lerp(AuroraColor(c2.y), ColorHigh, 0.5) * c2.x * Intensity * Aurora;

    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    col = lerp(col, FogColor, fog);
    return float4(col, 1.0);
}
