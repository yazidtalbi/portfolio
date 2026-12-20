# Studio introduction media

Place the finished files in this directory, then rebuild and redeploy the Astro site. A fresh build detects which files are present and generates the video sources, captions, and image URLs for `/studio/`.

| File | Where it appears |
| --- | --- |
| `introduction.mp4` | Main introduction. Export an H.264 MP4 with AAC audio for broad browser support. |
| `introduction.webm` | Optional alternative source. Either video format enables playback. |
| `introduction-poster.webp` | The hero image displayed before playback. |
| `introduction-en.vtt` | English WebVTT captions. Include dialogue and important sounds. |

Until a video is present, the hero displays the poster with a decorative play icon. Adding either video file enables the play button on the next build. Edit `src/data/introduction-media.ts` to change filenames, fallback URLs, media labels, aspect ratio or focal point.

## Website review example

With the featured company’s permission, download the Loom recording and add it here as `website-review.mp4`. The next build replaces the review placeholder with the video. You can also add `website-review-poster.webp` and `website-review-en.vtt` for a preview image and captions.
