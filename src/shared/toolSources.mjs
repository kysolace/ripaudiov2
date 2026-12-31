/** Where the bundled media tools come from. Used by the app and by the build. */
export const TOOL_SOURCES = [
  { repo: 'yt-dlp/yt-dlp', asset: 'yt-dlp.exe', files: ['yt-dlp.exe'] },
  { repo: 'denoland/deno', asset: 'deno-x86_64-pc-windows-msvc.zip', files: ['deno.exe'] },
  { repo: 'BtbN/FFmpeg-Builds', asset: 'ffmpeg-master-latest-win64-gpl.zip', files: ['ffmpeg.exe', 'ffprobe.exe'] },
];
