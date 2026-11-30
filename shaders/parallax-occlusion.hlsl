// 視差遮蔽マッピング(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 接空間の視線を板の中へ伸ばし、潜った深さが「1 − 高さ」を超える所を段で探して、その uv で色と法線を決める。
// 高さの図は石畳の式(テクスチャなし)。テクスチャで持つなら StoneHeight を SampleLevel に置き換える
// (段のループの中では勾配を使う Sample を避ける)。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。接線と従法線は頂点の属性で受け取る。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    PomOn;          // 0 = 法線だけ / 1 = 視差遮蔽
    float3   StoneA;
    float    Depth;          // 目地の深さ(m)
    float3   StoneB;
    float    Size;           // 板の一辺(m)
    float3   GroutColor;
    float    Scale;          // 一辺に並ぶ石の数
    float3   LightDir;
    float    Steps;          // 探す段の数
    float3   LightColor;
    float    _pad0;
    float3   SkyColor;
    float    _pad1;
    float3   GroundColor;
    float    _pad2;
};

struct VSIn
{
    float3 pos     : POSITION;
    float3 normal  : NORMAL;
    float3 tangent : TANGENT;     // uv の u の向き
    float3 binorm  : BINORMAL;    // uv の v の向き
    float2 uv      : TEXCOORD0;
};

struct VSOut
{
    float4 pos       : SV_Position;
    float2 uv        : TEXCOORD0;
    float3 posW      : TEXCOORD1;
    float3 normalW   : TEXCOORD2;
    float3 tangentW  : TEXCOORD3;
    float3 binormW   : TEXCOORD4;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.uv = v.uv;
    o.posW = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.tangentW = normalize(mul((float3x3)World, v.tangent));
    o.binormW = normalize(mul((float3x3)World, v.binorm));
    return o;
}

float Hash21(float2 p)
{
    return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453);
}

float ValueNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), u.x), lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), u.x), u.y);
}

// 石畳の高さ: 1 = 石の頂、0 = 目地の底。id は石ごとの乱数
float StoneHeight(float2 uv, out float id)
{
    float2 p = uv * Scale * float2(1.0, 1.6);
    float row = floor(p.y);
    p.x += 0.5 * (row - 2.0 * floor(row * 0.5));   // 段ごとに半分ずらす(GLSL の mod と同じく負でも 0 か 1)
    float2 cell = floor(p);
    id = Hash21(cell);
    float2 f = frac(p) - 0.5;
    float2 hs = float2(0.485, 0.47) - 0.025 * id;
    float r = 0.16;
    float2 q = abs(f) - hs + r;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    float dome = smoothstep(0.0, 0.17, -d);
    float grain = ValueNoise(p * 7.0 + id * 13.0);
    return dome * (0.74 + 0.16 * id + 0.1 * grain);
}

float StoneHeight(float2 uv)
{
    float id;
    return StoneHeight(uv, id);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N0 = normalize(i.normalW);
    float3 T = normalize(i.tangentW);
    float3 B = normalize(i.binormW);
    float3 V = normalize(CameraPos - i.posW);
    float3 Vt = float3(dot(V, T), dot(V, B), dot(V, N0));
    float depthUv = Depth / Size;

    float2 uv = i.uv;
    if (PomOn > 0.5)
    {
        float n = clamp(Steps, 1.0, 64.0);
        float layer = 1.0 / n;
        float2 stepUv = -Vt.xy / max(Vt.z, 0.08) * depthUv * layer;
        float cur = 0.0;
        float dmap = 1.0 - StoneHeight(uv);
        [loop]
        for (int k = 0; k < 64; k++)
        {
            if ((float)k >= n || cur >= dmap) break;
            uv += stepUv;
            cur += layer;
            dmap = 1.0 - StoneHeight(uv);
        }
        float2 prevUv = uv - stepUv;
        float after = dmap - cur;
        float before = (1.0 - StoneHeight(prevUv)) - (cur - layer);
        float w = after / (after - before + 1e-5);
        uv = lerp(uv, prevUv, saturate(w));
    }

    float id;
    float h = StoneHeight(uv, id);
    float e = 0.5 / (Scale * 32.0);
    float hx = StoneHeight(uv + float2(e, 0.0)) - StoneHeight(uv - float2(e, 0.0));
    float hy = StoneHeight(uv + float2(0.0, e)) - StoneHeight(uv - float2(0.0, e));
    float3 nt = normalize(float3(-hx * depthUv / (2.0 * e), -hy * depthUv / (2.0 * e), 1.0));
    float3 N = normalize(T * nt.x + B * nt.y + N0 * nt.z);

    float3 stone = lerp(StoneA, StoneB, id);
    float3 albedo = lerp(GroutColor, stone, smoothstep(0.02, 0.25, h));
    float cavity = lerp(0.6, 1.0, h);

    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 40.0) * 0.12 * ndl * h;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = albedo * cavity * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    return float4(col, 1.0);
}
