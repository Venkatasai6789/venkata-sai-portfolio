import os
import subprocess
import sys
import time
import av
from PIL import Image

SCRATCH = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/530778cb-284d-4b1b-83b5-e08c70536ca7/scratch"
SRC_PNG = "/home/antigravity/upload/813d751c-8446-441e-9bc3-81dbfead019a/Cinematic_Red-Orange_Glow_Gradient.png"
SRC_RGB = os.path.join(SCRATCH, "src.rgb")
BIN_PATH = os.path.join(SCRATCH, "render_wavy_fast")
OUT_MP4 = "/home/antigravity/Cinematic_Red-Orange_Glow_Wavy.mp4"

OUT_W = 1920
OUT_H = 1080
FPS = 60
DURATION_SEC = 12
NUM_FRAMES = FPS * DURATION_SEC  # 720 frames, seamless 12s loop
RADIUS = "0.22"

def main():
    im = Image.open(SRC_PNG).convert("RGB")
    with open(SRC_RGB, "wb") as f:
        f.write(im.tobytes())

    t0 = time.time()
    cmd = [
        BIN_PATH,
        SRC_RGB,
        str(im.width),
        str(im.height),
        str(OUT_W),
        str(OUT_H),
        str(NUM_FRAMES),
        "loop",
        RADIUS,
    ]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

    container = av.open(OUT_MP4, mode="w", options={"movflags": "+faststart"})
    stream = container.add_stream("libx264", rate=FPS)
    stream.width = OUT_W
    stream.height = OUT_H
    stream.pix_fmt = "yuv420p"
    stream.codec_context.colorspace = 1      # bt709
    stream.codec_context.color_primaries = 1 # bt709
    stream.codec_context.color_trc = 1       # bt709
    stream.codec_context.color_range = 1     # mpeg/tv standard for yuv420p
    stream.options = {
        "crf": "14",
        "preset": "medium",
        "profile": "high",
        "x264-params": "aq-mode=3:aq-strength=1.0:colorprim=bt709:transfer=bt709:colormatrix=bt709:bframes=3:keyint=120",
    }

    frame_bytes = OUT_W * OUT_H * 3
    vf = av.VideoFrame(OUT_W, OUT_H, "rgb24")
    assert vf.planes[0].line_size == OUT_W * 3, f"Unexpected stride: {vf.planes[0].line_size}"

    # Read frames cleanly from renderer stdout and encode
    buf = bytearray(frame_bytes)
    mv = memoryview(buf)
    for idx in range(NUM_FRAMES):
        got = 0
        while got < frame_bytes:
            chunk = proc.stdout.read(frame_bytes - got)
            if not chunk:
                raise RuntimeError(f"Premature EOF at frame {idx} ({got}/{frame_bytes})")
            mv[got:got + len(chunk)] = chunk
            got += len(chunk)
        vf.planes[0].update(buf)
        vf.pts = idx
        for packet in stream.encode(vf):
            container.mux(packet)
        if (idx + 1) % 120 == 0:
            elapsed = time.time() - t0
            print(f"Encoded {idx + 1}/{NUM_FRAMES} frames ({elapsed:.1f}s)", flush=True)

    for packet in stream.encode():
        container.mux(packet)
    container.close()

    stderr_out = proc.stderr.read().decode("utf-8", errors="replace")
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"Renderer exited {rc}: {stderr_out}")

    elapsed = time.time() - t0
    size_mb = os.path.getsize(OUT_MP4) / (1024 * 1024)
    print(f"DONE: {OUT_MP4} ({size_mb:.2f} MB) in {elapsed:.1f}s")

if __name__ == "__main__":
    main()
