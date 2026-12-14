#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <algorithm>
#include <omp.h>

struct Vec3 {
    float x, y, z;
};

static inline float clampf(float v, float lo, float hi) {
    return v < lo ? lo : (v > hi ? hi : v);
}

static inline float fractf(float x) {
    return x - floorf(x);
}

static inline Vec3 hash33(Vec3 p3) {
    p3.x = fractf(p3.x * 0.1031f);
    p3.y = fractf(p3.y * 0.11369f);
    p3.z = fractf(p3.z * 0.13787f);
    float d = p3.x * (p3.y + 19.19f) + p3.y * (p3.x + 19.19f) + p3.z * (p3.z + 19.19f);
    p3.x += d;
    p3.y += d;
    p3.z += d;
    float rx = fractf((p3.x + p3.y) * p3.z);
    float ry = fractf((p3.x + p3.z) * p3.y);
    float rz = fractf((p3.y + p3.z) * p3.x);
    return { -1.0f + 2.0f * rx, -1.0f + 2.0f * ry, -1.0f + 2.0f * rz };
}

static inline float dot3(Vec3 a, Vec3 b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

static inline float perlin_noise(Vec3 p) {
    float pix = floorf(p.x), piy = floorf(p.y), piz = floorf(p.z);
    float pfx = p.x - pix, pfy = p.y - piy, pfz = p.z - piz;
    float wx = pfx * pfx * (3.0f - 2.0f * pfx);
    float wy = pfy * pfy * (3.0f - 2.0f * pfy);
    float wz = pfz * pfz * (3.0f - 2.0f * pfz);

    float n000 = dot3({pfx - 0.0f, pfy - 0.0f, pfz - 0.0f}, hash33({pix + 0.0f, piy + 0.0f, piz + 0.0f}));
    float n100 = dot3({pfx - 1.0f, pfy - 0.0f, pfz - 0.0f}, hash33({pix + 1.0f, piy + 0.0f, piz + 0.0f}));
    float n010 = dot3({pfx - 0.0f, pfy - 1.0f, pfz - 0.0f}, hash33({pix + 0.0f, piy + 1.0f, piz + 0.0f}));
    float n110 = dot3({pfx - 1.0f, pfy - 1.0f, pfz - 0.0f}, hash33({pix + 1.0f, piy + 1.0f, piz + 0.0f}));
    float n001 = dot3({pfx - 0.0f, pfy - 0.0f, pfz - 1.0f}, hash33({pix + 0.0f, piy + 0.0f, piz + 1.0f}));
    float n101 = dot3({pfx - 1.0f, pfy - 0.0f, pfz - 1.0f}, hash33({pix + 1.0f, piy + 0.0f, piz + 1.0f}));
    float n011 = dot3({pfx - 0.0f, pfy - 1.0f, pfz - 1.0f}, hash33({pix + 0.0f, piy + 1.0f, piz + 1.0f}));
    float n111 = dot3({pfx - 1.0f, pfy - 1.0f, pfz - 1.0f}, hash33({pix + 1.0f, piy + 1.0f, piz + 1.0f}));

    float nx00 = n000 + (n100 - n000) * wx;
    float nx01 = n001 + (n101 - n001) * wx;
    float nx10 = n010 + (n110 - n010) * wx;
    float nx11 = n011 + (n111 - n011) * wx;

    float nxy0 = nx00 + (nx10 - nx00) * wy;
    float nxy1 = nx01 + (nx11 - nx01) * wy;

    return nxy0 + (nxy1 - nxy0) * wz;
}

static const float GAUSS_W[36] = {
    0.00094768f, 0.00151965f, 0.00237008f, 0.00359517f,
    0.00530410f, 0.00761097f, 0.01062197f, 0.01441804f,
    0.01903459f, 0.02444090f, 0.03052299f, 0.03707432f,
    0.04379813f, 0.05032389f, 0.05623791f, 0.06112521f,
    0.06461716f, 0.06643724f, 0.06643724f, 0.06461716f,
    0.06112521f, 0.05623791f, 0.05032389f, 0.04379813f,
    0.03707432f, 0.03052299f, 0.02444090f, 0.01903459f,
    0.01441804f, 0.01062197f, 0.00761097f, 0.00530410f,
    0.00359517f, 0.00237008f, 0.00151965f, 0.00094768f
};

static inline uint32_t float_bits(float f) {
    uint32_t u;
    memcpy(&u, &f, sizeof(u));
    return u;
}

static inline float deband(float fx, float fy) {
    uint32_t vx = float_bits(fx);
    uint32_t vy = float_bits(fy);
    vx = vx * 1664525u + 1013904223u;
    vy = vy * 1664525u + 1013904223u;
    vx += vy * vy * 1664525u + 1013904223u;
    vy += vx * vx * 1664525u + 1013904223u;
    vx ^= vx >> 16;
    vy ^= vy >> 16;
    vx += vy * vy * 1664525u + 1013904223u;
    vy += vx * vx * 1664525u + 1013904223u;
    uint32_t r = vx ^ vy;
    float rf = (float)r / (float)0xffffffffu;
    return (rf - 0.5f) / 255.0f;
}

// Bilinear texture sample using OpenGL UV convention (v=0 bottom, v=1 top),
// where buffer row 0 is top of image.
static inline void sample_bilinear(const float* img, int w, int h, float u, float v, float& r, float& g, float& b) {
    float x = clampf(u, 0.0f, 1.0f) * (float)w - 0.5f;
    float y = (1.0f - clampf(v, 0.0f, 1.0f)) * (float)h - 0.5f;
    int x0 = (int)floorf(x);
    int y0 = (int)floorf(y);
    float tx = x - (float)x0;
    float ty = y - (float)y0;
    int x1 = x0 + 1;
    int y1 = y0 + 1;
    if (x0 < 0) x0 = 0; else if (x0 >= w) x0 = w - 1;
    if (x1 < 0) x1 = 0; else if (x1 >= w) x1 = w - 1;
    if (y0 < 0) y0 = 0; else if (y0 >= h) y0 = h - 1;
    if (y1 < 0) y1 = 0; else if (y1 >= h) y1 = h - 1;

    const float* p00 = img + (y0 * w + x0) * 3;
    const float* p10 = img + (y0 * w + x1) * 3;
    const float* p01 = img + (y1 * w + x0) * 3;
    const float* p11 = img + (y1 * w + x1) * 3;

    float w00 = (1.0f - tx) * (1.0f - ty);
    float w10 = tx * (1.0f - ty);
    float w01 = (1.0f - tx) * ty;
    float w11 = tx * ty;

    r = p00[0] * w00 + p10[0] * w10 + p01[0] * w01 + p11[0] * w11;
    g = p00[1] * w00 + p10[1] * w10 + p01[1] * w01 + p11[1] * w11;
    b = p00[2] * w00 + p10[2] * w10 + p01[2] * w01 + p11[2] * w11;
}

int main(int argc, char** argv) {
    // Usage: render_wavy <src_raw_rgb> <srcW> <srcH> <outW> <outH> <numFrames> <mode>
    // mode: "loop" (seamless circular 3D Perlin loop) or "linear" (exact linear uTime)
    // Outputs raw RGB24 frames (outW * outH * 3 bytes each) to stdout.
    if (argc < 8) {
        fprintf(stderr, "Usage: %s <src_rgb> <srcW> <srcH> <outW> <outH> <numFrames> <mode> [radius]\n", argv[0]);
        return 1;
    }
    const char* srcPath = argv[1];
    int srcW = atoi(argv[2]);
    int srcH = atoi(argv[3]);
    int outW = atoi(argv[4]);
    int outH = atoi(argv[5]);
    int numFrames = atoi(argv[6]);
    const char* mode = argv[7];
    float radius = (argc >= 9) ? (float)atof(argv[8]) : 0.22f;

    FILE* fp = fopen(srcPath, "rb");
    if (!fp) {
        fprintf(stderr, "Failed to open %s\n", srcPath);
        return 1;
    }
    std::vector<uint8_t> srcBytes((size_t)srcW * srcH * 3);
    if (fread(srcBytes.data(), 1, srcBytes.size(), fp) != srcBytes.size()) {
        fprintf(stderr, "Failed to read raw RGB\n");
        fclose(fp);
        return 1;
    }
    fclose(fp);

    std::vector<float> srcImg((size_t)srcW * srcH * 3);
    for (size_t i = 0; i < srcBytes.size(); ++i) {
        srcImg[i] = srcBytes[i] * (1.0f / 255.0f);
    }

    // Pipeline buffer resolutions matching hero-project.js downSample factors:
    // blur pass 0-1 at 0.25x (480x270), blur pass 2-3 at 0.5x (960x540),
    // final smooth upscale + native 1080p deband.
    const int b0W = outW / 4;
    const int b0H = outH / 4;
    const int b2W = outW / 2;
    const int b2H = outH / 2;

    std::vector<float> bufB0((size_t)b0W * b0H * 3);
    std::vector<float> bufB1((size_t)b0W * b0H * 3);
    std::vector<float> bufB2((size_t)b2W * b2H * 3);
    std::vector<float> bufB3((size_t)b2W * b2H * 3);
    std::vector<uint8_t> outFrame((size_t)outW * outH * 3);

    const float aspectRatio = (float)outW / (float)outH;
    const float sprd = (0.1580f + 0.01f) / ((aspectRatio + 1.0f) * 0.5f);
    const float freq = 5.0f * sprd;
    const float amt = 0.02f;
    const float PI = 3.14159265359f;
    const float rad = (360.0f * (0.9990f * 6.0f)) * PI / 180.0f;
    const float mixAmt = 0.5100f;

    float wsum = 0.0f;
    for (int i = 0; i < 36; ++i) wsum += GAUSS_W[i];
    const float invWsum = 1.0f / wsum;

    // Precompute per-pixel vertical blur step sizes and 1080p deband dither once
    std::vector<float> stepV1((size_t)b0W * b0H);
    for (int py = 0; py < b0H; ++py) {
        float v = 1.0f - ((float)py + 0.5f) / (float)b0H;
        float dy = v - 0.5f;
        for (int px = 0; px < b0W; ++px) {
            float u = ((float)px + 0.5f) / (float)b0W;
            float dx = u - 0.5f;
            float inner = sqrtf(dx * dx + dy * dy);
            float outer = std::max(0.0f, 1.0f - inner);
            float amount = (0.5f * 6.0f) * (inner * (-0.32f) + outer * 1.32f);
            stepV1[(size_t)py * b0W + px] = amount * 0.001f * aspectRatio;
        }
    }

    std::vector<float> stepV3((size_t)b2W * b2H);
    for (int py = 0; py < b2H; ++py) {
        float v = 1.0f - ((float)py + 0.5f) / (float)b2H;
        float dy = v - 0.5f;
        for (int px = 0; px < b2W; ++px) {
            float u = ((float)px + 0.5f) / (float)b2W;
            float dx = u - 0.5f;
            float inner = sqrtf(dx * dx + dy * dy);
            float outer = std::max(0.0f, 1.0f - inner);
            float amount = (0.5f * 11.0f) * (inner * (-0.32f) + outer * 1.32f);
            stepV3[(size_t)py * b2W + px] = amount * 0.001f * aspectRatio;
        }
    }

    std::vector<float> debandLut((size_t)outW * outH);
    #pragma omp parallel for schedule(static)
    for (int py = 0; py < outH; ++py) {
        float fragY = (float)(outH - 1 - py) + 0.5f;
        float* row = debandLut.data() + (size_t)py * outW;
        for (int px = 0; px < outW; ++px) {
            row[px] = deband((float)px + 0.5f, fragY);
        }
    }

    for (int frame = 0; frame < numFrames; ++frame) {
        float t, invPosX, invPosY;
        if (strcmp(mode, "linear") == 0) {
            // Exact lukebaffait.fr linear time (speed=0.06 at 60fps -> uTime += 0.06/frame)
            float uTime = (float)frame * 0.06f;
            t = 0.1900f * 5.0f + uTime * 0.0166f;
            invPosX = 0.5f;
            invPosY = 0.5f;
        } else if (strcmp(mode, "test_utime") == 0) {
            // For verifying exact match at uTime = 0, 15, 30, 45
            float uTime = (float)frame * 15.0f;
            t = 0.1900f * 5.0f + uTime * 0.0166f;
            invPosX = 0.5f;
            invPosY = 0.5f;
        } else {
            // Seamless constant-speed loop in 3D Perlin noise space (X, Z) + subtle Y drift
            float theta = (2.0f * PI * (float)frame) / (float)numFrames;
            t = 0.95f + radius * sinf(theta);
            // Shifting invPos.x by dx shifts Perlin X by dx * freq
            invPosX = 0.5f + (radius / freq) * cosf(theta);
            invPosY = 0.5f + (radius * 0.25f / freq) * sinf(theta);
        }

        // 1. Layer 2 (flowField) + Layer 3 Pass 0 (0.25x): 8-iteration 3D Perlin UV advection
        #pragma omp parallel for schedule(static)
        for (int py = 0; py < b0H; ++py) {
            float v = 1.0f - ((float)py + 0.5f) / (float)b0H;
            float* row = bufB0.data() + (size_t)py * b0W * 3;
            for (int px = 0; px < b0W; ++px) {
                float u = ((float)px + 0.5f) / (float)b0W;
                float stx = u;
                float sty = v;
                for (int it = 0; it < 8; ++it) {
                    float cx = clampf(stx, -1.0f, 2.0f);
                    float cy = clampf(sty, -1.0f, 2.0f);
                    float sx = (cx - 0.5f) * aspectRatio + invPosX;
                    float sy = (cy - 0.5f) + invPosY;
                    float perlin = perlin_noise({(sx - 0.5f) * freq, (sy - 0.5f) * freq, t}) - 0.5f;
                    float ang = perlin * rad;
                    stx += cosf(ang) * amt;
                    sty += sinf(ang) * amt;
                }
                float fu = u + (clampf(stx, 0.0f, 1.0f) - u) * mixAmt;
                float fv = v + (clampf(sty, 0.0f, 1.0f) - v) * mixAmt;
                sample_bilinear(srcImg.data(), srcW, srcH, fu, fv, row[px * 3 + 0], row[px * 3 + 1], row[px * 3 + 2]);
            }
        }

        // 3. Layer 3 Pass 1: 36-tap vertical Gaussian blur at 0.25x (amt = 6.0)
        #pragma omp parallel for schedule(static)
        for (int py = 0; py < b0H; ++py) {
            float v = 1.0f - ((float)py + 0.5f) / (float)b0H;
            float* dst = bufB1.data() + (size_t)py * b0W * 3;
            const float* svRow = stepV1.data() + (size_t)py * b0W;
            for (int px = 0; px < b0W; ++px) {
                float stepV = svRow[px];
                float sr = 0.0f, sg = 0.0f, sb = 0.0f;
                for (int i = 0; i < 36; ++i) {
                    float sv = clampf(v + (float)(i - 18) * stepV, 0.0f, 1.0f);
                    float y = (1.0f - sv) * (float)b0H - 0.5f;
                    int y0 = (int)floorf(y);
                    float ty = y - (float)y0;
                    int y1 = y0 + 1;
                    if (y0 < 0) y0 = 0; else if (y0 >= b0H) y0 = b0H - 1;
                    if (y1 < 0) y1 = 0; else if (y1 >= b0H) y1 = b0H - 1;
                    const float* p0 = bufB0.data() + ((size_t)y0 * b0W + px) * 3;
                    const float* p1 = bufB0.data() + ((size_t)y1 * b0W + px) * 3;
                    float w = GAUSS_W[i];
                    sr += (p0[0] + (p1[0] - p0[0]) * ty) * w;
                    sg += (p0[1] + (p1[1] - p0[1]) * ty) * w;
                    sb += (p0[2] + (p1[2] - p0[2]) * ty) * w;
                }
                dst[px * 3 + 0] = sr * invWsum;
                dst[px * 3 + 1] = sg * invWsum;
                dst[px * 3 + 2] = sb * invWsum;
            }
        }

        // 4. Layer 3 Pass 2: bilinear upsample 0.25x -> 0.5x
        #pragma omp parallel for schedule(static)
        for (int py = 0; py < b2H; ++py) {
            float v = 1.0f - ((float)py + 0.5f) / (float)b2H;
            float* dst = bufB2.data() + (size_t)py * b2W * 3;
            for (int px = 0; px < b2W; ++px) {
                float u = ((float)px + 0.5f) / (float)b2W;
                sample_bilinear(bufB1.data(), b0W, b0H, u, v, dst[px * 3 + 0], dst[px * 3 + 1], dst[px * 3 + 2]);
            }
        }

        // 5. Layer 3 Pass 3: 36-tap vertical Gaussian blur at 0.5x (amt = 11.0)
        #pragma omp parallel for schedule(static)
        for (int py = 0; py < b2H; ++py) {
            float v = 1.0f - ((float)py + 0.5f) / (float)b2H;
            float* dst = bufB3.data() + (size_t)py * b2W * 3;
            const float* svRow = stepV3.data() + (size_t)py * b2W;
            for (int px = 0; px < b2W; ++px) {
                float stepV = svRow[px];
                float sr = 0.0f, sg = 0.0f, sb = 0.0f;
                for (int i = 0; i < 36; ++i) {
                    float sv = clampf(v + (float)(i - 18) * stepV, 0.0f, 1.0f);
                    float y = (1.0f - sv) * (float)b2H - 0.5f;
                    int y0 = (int)floorf(y);
                    float ty = y - (float)y0;
                    int y1 = y0 + 1;
                    if (y0 < 0) y0 = 0; else if (y0 >= b2H) y0 = b2H - 1;
                    if (y1 < 0) y1 = 0; else if (y1 >= b2H) y1 = b2H - 1;
                    const float* p0 = bufB2.data() + ((size_t)y0 * b2W + px) * 3;
                    const float* p1 = bufB2.data() + ((size_t)y1 * b2W + px) * 3;
                    float w = GAUSS_W[i];
                    sr += (p0[0] + (p1[0] - p0[0]) * ty) * w;
                    sg += (p0[1] + (p1[1] - p0[1]) * ty) * w;
                    sb += (p0[2] + (p1[2] - p0[2]) * ty) * w;
                }
                dst[px * 3 + 0] = sr * invWsum;
                dst[px * 3 + 1] = sg * invWsum;
                dst[px * 3 + 2] = sb * invWsum;
            }
        }

        // 6. Final smooth upscale 0.5x -> Full HD (1920x1080) + exact pcg2d/randFibo deband()
        #pragma omp parallel for schedule(static)
        for (int py = 0; py < outH; ++py) {
            float v = 1.0f - ((float)py + 0.5f) / (float)outH;
            uint8_t* dst = outFrame.data() + (size_t)py * outW * 3;
            const float* dRow = debandLut.data() + (size_t)py * outW;
            for (int px = 0; px < outW; ++px) {
                float u = ((float)px + 0.5f) / (float)outW;
                float r, g, b;
                sample_bilinear(bufB3.data(), b2W, b2H, u, v, r, g, b);
                float d = dRow[px];
                dst[px * 3 + 0] = (uint8_t)lroundf(clampf(r + d, 0.0f, 1.0f) * 255.0f);
                dst[px * 3 + 1] = (uint8_t)lroundf(clampf(g + d, 0.0f, 1.0f) * 255.0f);
                dst[px * 3 + 2] = (uint8_t)lroundf(clampf(b + d, 0.0f, 1.0f) * 255.0f);
            }
        }

        fwrite(outFrame.data(), 1, outFrame.size(), stdout);
    }
    return 0;
}
