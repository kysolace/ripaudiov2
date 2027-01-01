# ripAudio 2

A small Windows app that saves audio from a media link or a video file as MP3 or WAV.
Rebuilt from [ripaudio](https://github.com/kysolace/ripaudio) with Electron, React, TypeScript and Tailwind CSS.

## Use

1. Choose **Link** or **Video file** (or drop a file anywhere on the window).
Links must point at a YouTube video, SoundCloud track, Instagram Reel or TikTok video. `https://` is optional.
2. Pick **MP3** or **WAV**. The MP3 bitrate (320, 256, 192, 128 or 96 kbps) is set in settings and remembered.
3. Press **Save** (or Enter) and choose where the file goes. `Esc` closes pop-ups and settings.

The gear opens settings: default MP3 bitrate, format tips on or off, and software version. The sun and moon button next to it switches between dark and light.

## Install

Download `ripAudio-Setup-x.y.z.exe` from the Releases page, or the `ripAudio-installer` artifact from a run in the Actions tab.
The installer is not code-signed, so Windows SmartScreen may warn: choose **More info → Run anyway**.

## Develop

```sh
npm install
npm run dev      # interface only, in a browser, with simulated data
npm run tools    # Windows only: download yt-dlp, FFmpeg and Deno into ./tools
npm start        # run the desktop app
npm test
npm run dist     # build the installer into ./release
```

## Release

Push a version tag (for example `git tag v1.0.0 && git push origin v1.0.0`). GitHub Actions builds the installer and
publishes the release. Installed copies look for it at launch and mark the settings gear; the user chooses when to install it. In-app updates need this repository to be public.

## Layout

| Folder | Contents |
| --- | --- |
| `src/main` | Ripping jobs, media tools, app updates, window |
| `src/preload` | The only bridge between the window and the system |
| `src/renderer` | React components (display) and hooks (state) |
| `src/shared` | Types and helpers used by both sides |

## Notes

Only download and convert media you own or are allowed to use, and follow each service's terms.
ripAudio does not bypass DRM, paywalls, private accounts or logins.
The installer bundles yt-dlp, Deno and a GPL build of FFmpeg; check their licences before redistributing.
