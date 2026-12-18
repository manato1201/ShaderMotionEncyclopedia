// インテリアマッピング(HLSL / Shader Model 6.0)
// GLSL 版と同じ箱との交差: 視線を部屋の内壁に飛ばして家具を描く。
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
    float    Depth;
    float    Lit;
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


float RectMask(float2 p, float2 c, float2 halfSize)
{
    float2 d = abs(p - c) - halfSize;
    return 1.0 - smoothstep(-0.012, 0.012, max(d.x, d.y));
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
    float2 grid = float2(6.0, 4.0);
    float2 cell = floor(i.uv * grid);
    float2 cuv = frac(i.uv * grid);
    float rnd = Hash21(cell + 3.7);
    float litRoom = step(1.0 - Lit, rnd);
    float3 wall = lerp(float3(0.16, 0.15, 0.14), float3(0.23, 0.21, 0.19), Fbm(i.world.xy * 2.2 + i.world.z));
    float3 albedo = wall;
    float2 winC = float2(0.5, 0.52);
    float2 winH = float2(0.31, 0.36);
    float inWin = RectMask(cuv, winC, winH);
    float frame = RectMask(cuv, winC, winH + 0.035) - inWin;
    albedo = lerp(albedo, float3(0.05, 0.05, 0.055), saturate(frame));
    float2 p = (cuv - winC) / winH * float2(0.36, 0.42);
    float3 viewDir = normalize(CameraPos - i.world);
    float3 tang = normalize(cross(float3(0.0, 1.0, 0.0), n));
    float3 bitan = cross(n, tang);
    float vn = max(dot(viewDir, n), 0.12);
    float3 ray = float3(-dot(viewDir, tang) / vn, -dot(viewDir, bitan) / vn, -1.0);
    float tBack = Depth;
    float tSide = ray.x > 0.001 ? (0.36 - p.x) / ray.x : (ray.x < -0.001 ? (-0.36 - p.x) / ray.x : 1e5);
    float tVert = ray.y > 0.001 ? (0.42 - p.y) / ray.y : (ray.y < -0.001 ? (-0.42 - p.y) / ray.y : 1e5);
    float tHit = min(tBack, min(tSide, tVert));
    float2 hit = p + ray.xy * tHit;
    float3 roomWall = lerp(float3(0.30, 0.22, 0.14), float3(0.20, 0.26, 0.33), step(0.5, Hash21(cell + 9.1)));
    float3 room = roomWall * (0.75 + 0.25 * (hit.y + 0.42));
    if (tHit >= tBack - 0.001)
    {
      // 奥の壁: 部屋ごとに左右反転・家具の種類・色・位置・人影を変える
      float r1 = Hash21(cell + 11.3), r2 = Hash21(cell + 23.9), r3 = Hash21(cell + 41.7), r4 = Hash21(cell + 57.1);
      float2 q = float2(hit.x * (r1 > 0.5 ? 1.0 : -1.0), hit.y);
      room *= q.y < -0.22 + r2 * 0.1 ? 0.7 : 1.0; // 腰壁
      if (r2 < 0.55) {
        // 本棚
        float shelf = RectMask(q, float2(-0.20 + r3 * 0.06, 0.02 + r4 * 0.10), float2(0.10 + r3 * 0.05, 0.16 + r1 * 0.08));
        room = lerp(room, float3(0.16, 0.11, 0.07), shelf * 0.9);
        float books = shelf * step(0.35, Hash21(floor(q * float2(40.0, 14.0)) + cell));
        float3 bookCol = lerp(float3(0.50, 0.20, 0.14), float3(0.16, 0.34, 0.40), Hash21(floor(q * float2(40.0, 5.0)) + cell));
        room = lerp(room, bookCol, books * 0.75);
      } else {
        // 掛けた絵(空と丘)
        float2 pc = float2(-0.14 + r3 * 0.12, 0.14);
        float2 ph = float2(0.09 + r4 * 0.05, 0.07 + r1 * 0.04);
        room = lerp(room, float3(0.30, 0.22, 0.10), RectMask(q, pc, ph + 0.016));
        float3 art = lerp(float3(0.75, 0.46, 0.30), float3(0.28, 0.48, 0.72), saturate((q.y - pc.y) / ph.y * 0.5 + 0.5));
        art = q.y - pc.y < -0.02 + 0.03 * sin(q.x * 38.0 + r3 * 20.0) ? float3(0.12, 0.24, 0.14) : art;
        room = lerp(room, art, RectMask(q, pc, ph));
      }
      // 灯り: 電球色か青白、高さも部屋ごと
      float3 lampCol = lerp(float3(1.0, 0.72, 0.38), float3(0.55, 0.74, 1.0), step(0.78, r4));
      float2 lampC = float2(0.14 + r2 * 0.12, -0.04 + r3 * 0.20);
      room += lampCol * exp(-pow(length(q - lampC) / 0.17, 2.0)) * 1.25;
      room = lerp(room, lampCol * 1.05, RectMask(q, lampC + float2(0.0, 0.05), float2(0.035 + r1 * 0.035, 0.03 + r2 * 0.025)));
      room = lerp(room, float3(0.08, 0.06, 0.05), RectMask(q, float2(lampC.x, lampC.y - 0.12), float2(0.008, 0.11)));
      // ソファかベッド
      if (r4 < 0.7) {
        float3 cloth = lerp(float3(0.42, 0.14, 0.12), float3(0.14, 0.24, 0.38), step(0.4, r3));
        cloth = lerp(cloth, float3(0.34, 0.32, 0.16), step(0.75, r3));
        float sofaX = (r1 - 0.5) * 0.14;
        room = lerp(room, cloth * 0.7, RectMask(q, float2(sofaX, -0.24), float2(0.13 + r2 * 0.07, 0.08)));
        room = lerp(room, cloth, RectMask(q, float2(sofaX, -0.33), float2(0.16 + r2 * 0.07, 0.05)));
      }
      // 観葉植物
      if (r1 > 0.45) {
        float2 pp = q - float2(-0.27 + r4 * 0.05, -0.26);
        float leaf = length(pp * float2(1.3, 0.9)) - 0.075 - 0.018 * sin(atan2(pp.y, pp.x) * 9.0 + r2 * 30.0);
        room = lerp(room, float3(0.07, 0.19, 0.07), 1.0 - smoothstep(-0.008, 0.008, leaf));
        room = lerp(room, float3(0.45, 0.22, 0.12), RectMask(q, float2(-0.27 + r4 * 0.05, -0.37), float2(0.035, 0.04)));
      }
      // 人影
      if (r3 > 0.72) {
        float px0 = (r2 - 0.5) * 0.34;
        float head = 1.0 - smoothstep(-0.006, 0.006, length(q - float2(px0, -0.02)) - 0.05);
        float body = 1.0 - smoothstep(-0.006, 0.006, length((q - float2(px0, -0.22)) * float2(1.0, 0.55)) - 0.08);
        room = lerp(room, float3(0.035, 0.03, 0.035), max(head, body) * 0.92);
      }
      // テレビのちらつき(部屋の一部)
      float tv = RectMask(q, float2(-0.05, -0.16), float2(0.11, 0.07)) * step(0.82, Hash21(cell + 5.3));
      room += float3(0.45, 0.62, 0.95) * tv * (0.7 + 0.5 * sin(Time / Loop * TAU * 6.0 + rnd * 40.0));
    }
    else if (tHit >= tVert - 0.001)
    {
        room = ray.y < 0.0 ? float3(0.24, 0.17, 0.11) : float3(0.50, 0.47, 0.42);
    }
    else
    {
        room = roomWall * 0.62;
    }
    float3 darkGlass = float3(0.05, 0.07, 0.10);
    float3 winCol = lerp(darkGlass, room, litRoom);
    float fres = pow(1.0 - vn, 3.0);
    winCol += float3(0.45, 0.55, 0.68) * fres * 0.55;
    float3 flatWin = lerp(darkGlass, float3(0.85, 0.62, 0.34), litRoom);
    winCol = lerp(flatWin, winCol, On);
    albedo = lerp(albedo, winCol, inWin);
    float3 col = Shade(albedo, n) + albedo * inWin * litRoom * 0.55;
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
