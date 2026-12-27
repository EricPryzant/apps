"""Make the 4K videos: screenshot every frame in Chromium, then join them with ffmpeg.

Usage: make.py <site url> <Chromium DevTools url> <output folder> <TV inches>...
Needs: pip install playwright imageio-ffmpeg
"""

import subprocess
import sys
import tempfile
from pathlib import Path

import imageio_ffmpeg
from playwright.sync_api import Browser, sync_playwright


def make(browser: Browser, site: str, inches: int, out: Path) -> None:
    context = browser.new_context(viewport={"width": 1920, "height": 1080}, device_scale_factor=2)
    page = context.new_page()
    page.goto(f"{site}/video/still.html?inches={inches}")
    page.wait_for_function("window.frameList")
    frames = page.evaluate("window.frameList")
    with tempfile.TemporaryDirectory(dir=out) as folder:
        work = Path(folder)
        concat, chapters, at = ["ffconcat version 1.0"], [], 0
        for i, frame in enumerate(frames):
            page.evaluate("i => window.showFrame(i)", i)
            page.screenshot(path=work / f"{i:03}.png")
            concat += [f"file {i:03}.png", f"duration {frame['seconds']}"]
            if frame.get("chapter"):
                chapters.append((at, frame["chapter"]))
            at += frame["seconds"]
        (work / "list.txt").write_text("\n".join([*concat, f"file {len(frames) - 1:03}.png"]))
        meta = [";FFMETADATA1", f"title=Eye Test ({inches} inch TV)"]
        ends = [start for start, _ in chapters[1:]] + [at]
        for (start, title), end in zip(chapters, ends, strict=True):
            meta += ["[CHAPTER]", "TIMEBASE=1/1", f"START={start}", f"END={end}", f"title={title}"]
        (work / "meta.txt").write_text("\n".join(meta))
        # A silent sound track, because some TVs balk at a video without one.
        subprocess.run(
            [imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-y",
             "-f", "concat", "-i", work / "list.txt",
             "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
             "-i", work / "meta.txt", "-map", "0:v", "-map", "1:a", "-map_metadata", "2",
             "-vf", "fps=24,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
             "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage", "-crf", "12",
             "-g", "48", "-threads", "4", "-color_primaries", "bt709", "-color_trc", "bt709",
             "-colorspace", "bt709", "-c:a", "aac", "-b:a", "64k", "-t", str(at),
             "-movflags", "+faststart", out / f"Eye Test ({inches} inch TV).mp4"],
            check=True,
        )
    context.close()
    print(f"{inches} inch: {len(frames)} frames, {at // 60}:{at % 60:02}")


if __name__ == "__main__":
    site, devtools, folder, *sizes = sys.argv[1:]
    with sync_playwright() as pw:
        chromium = pw.chromium.connect_over_cdp(devtools)
        for size in sizes:
            make(chromium, site.rstrip("/"), int(size), Path(folder))
