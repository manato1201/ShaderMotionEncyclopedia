// 地形タイルの繰り返し崩し(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: タイルごとの回転+ずらし、重ね貼り、マクロ変調で繰り返しを崩す。
// On = 0 では比較用の「効果なし」になる。時間係数は整数周期でループが一致する。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;
    float    Loop;
    float    On;
    float    Breakup;
    float    Tile;
    float    FogNear;
    float    FogFar;
    float3   LightDir;
    float    _padL;
    float3   LightColor;
    float    _padC;
    float3   SkyColor;
    float    _padS;
    float3   GroundColor;
    float    _padG;
    float3   FogColor;
    float    _padF;
};

static const float TAU = 6.28318530718;
float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float VNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1.0, 0.0)), u.x),
                lerp(Hash21(i + float2(0.0, 1.0)), Hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float Fbm(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++)
    {
        v += a * VNoise(p);
        p = p * 2.03 + float2(11.7, 5.3);
        a *= 0.5;
    }
    return v;
}
float3 Shade(float3 albedo, float3 n)
{
    float ndl = max(dot(n, LightDir), 0.0);
    float3 amb = lerp(GroundColor, SkyColor, n.y * 0.5 + 0.5);
    return albedo * (LightColor * ndl * 0.52 + amb * 0.75);
}


float3 TilePattern(float2 tuv) {
  float2 warp = float2(VNoise(tuv * 9.0 + 3.0), VNoise(tuv * 9.0 + 41.0)) - 0.5;
  float2 q = tuv + warp * 0.16;
  float3 base = lerp(float3(0.022, 0.088, 0.02), float3(0.078, 0.185, 0.036), Fbm(tuv * 6.0));
  // 土の露出(いびつな一か所)と、その中の小石
  float soil = 1.0 - smoothstep(0.09, 0.19, length((q - float2(0.72, 0.28)) * float2(1.0, 1.5)));
  base = lerp(base, float3(0.17, 0.115, 0.06) * (0.7 + 0.6 * VNoise(tuv * 40.0)), soil * 0.92);
  float pebble = 1.0 - smoothstep(0.022, 0.03, length(q - float2(0.70, 0.30)));
  pebble = max(pebble, 1.0 - smoothstep(0.014, 0.022, length(q - float2(0.79, 0.25))));
  base = lerp(base, float3(0.30, 0.28, 0.24), pebble);
  // 若葉の群れ(小さな葉の集まり)
  float herb = 1.0 - smoothstep(0.10, 0.22, length(q - float2(0.28, 0.68)));
  float leaves = smoothstep(0.52, 0.62, VNoise(q * 34.0));
  base = lerp(base, float3(0.17, 0.34, 0.075), herb * leaves);
  // 草の葉脈: 向きの違う細い筋を 2 層
  float b1 = VNoise(float2(q.x * 70.0 + q.y * 22.0, q.y * 11.0));
  float b2 = VNoise(float2(q.y * 64.0 - q.x * 26.0, q.x * 10.0) + 7.0);
  base *= 0.62 + 0.76 * lerp(b1, b2, VNoise(tuv * 4.0 + 19.0));
  return base;
}

struct VSIn { float3 pos : POSITION; float3 nrm : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 world : TEXCOORD1; float3 normal : TEXCOORD2; float depth : TEXCOORD3; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.world = world.xyz;
    o.normal = normalize(mul((float3x3)World, v.nrm));
    o.depth = clip.w;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float3 n = normalize(i.normal);
    float2 p = i.world.xz;
    float2 tileUv = p / Tile;
    float3 plain = TilePattern(frac(tileUv));
    float2 cell = floor(tileUv);
    float rnd = Hash21(cell);
    float ang = floor(rnd * 4.0) * (TAU / 4.0);
    float2 c = frac(tileUv) - 0.5;
    float2x2 rot = float2x2(cos(ang), -sin(ang), sin(ang), cos(ang));
    float2 offs = (float2(Hash21(cell + 7.0), Hash21(cell + 13.0)) - 0.5) * 0.7;
    float3 broken = TilePattern(frac(mul(rot, c) + 0.5 + offs));
    float2x2 rot2 = float2x2(0.866, -0.5, 0.5, 0.866);
    float3 overlay = TilePattern(frac(mul(rot2, p) / (Tile * 2.7)));
    broken = lerp(broken, overlay, 0.34);
    float macro = Fbm(p * 0.32 + 17.0);
    broken *= 0.72 + 0.55 * macro;
    float3 albedo = lerp(plain, broken, Breakup * On);
    float2 drift = float2(cos(phase), sin(phase)) * 1.1;
    float cloudShadow = smoothstep(0.52, 0.78, Fbm(p * 0.20 + drift + 31.0));
    albedo *= 1.0 - 0.30 * cloudShadow * On;
    float3 col = Shade(albedo, n);
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
