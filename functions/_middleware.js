const CLI_UA = /curl|wget|httpie|powershell|fetch|libcurl|aria2|xh\/|go-http-client|python-requests|python-urllib|http\.rb/i;

const ANSI_CARD = "\n  \u001b[38;5;239m╭──────────────────────────────────────────────────────────────────────────╮\u001b[0m\n  \u001b[38;5;239m│                                                                          │\u001b[0m\n  \u001b[38;5;239m│\u001b[0m        \u001b[2m\u001b[38;5;99m.  ·  *  ·  .\u001b[0m          \u001b[1m\u001b[38;5;231mDIEIGHT\u001b[0m  \u001b[2m\u001b[38;5;244m@\u001b[0m \u001b[38;5;220mdieight.com\u001b[0m                     \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m      \u001b[38;5;141m·\u001b[0m  \u001b[38;5;208m▄█████████▄\u001b[0m  \u001b[2m\u001b[38;5;99m·\u001b[0m        \u001b[2m\u001b[38;5;244mGPU Shaders · Native 3D · AI Agents\u001b[0m        \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m    \u001b[2m\u001b[38;5;99m·\u001b[0m  \u001b[38;5;214m▄██▀▀\u001b[0m\u001b[38;5;220m▀▀▀▀▀\u001b[0m\u001b[38;5;214m▀▀██▄\u001b[0m         \u001b[38;5;239m──────────────────────────────────────────\u001b[0m \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m      \u001b[38;5;208m██▀\u001b[0m   \u001b[38;5;239m░░░░░\u001b[0m   \u001b[38;5;208m▀██\u001b[0m        \u001b[38;5;244mWeb      \u001b[0m \u001b[38;5;117mhttps://dieight.com\u001b[0m              \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m   \u001b[38;5;202m▄▄▄\u001b[0m\u001b[38;5;208m██\u001b[0m   \u001b[38;5;239m░\u001b[0m       \u001b[38;5;239m░\u001b[0m   \u001b[38;5;208m██\u001b[0m\u001b[38;5;202m▄▄▄\u001b[0m   \u001b[38;5;244mBlockcolc\u001b[0m \u001b[38;5;114mhttps://blockcolc.dieight.com\u001b[0m    \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m \u001b[38;5;208m▄█\u001b[0m\u001b[38;5;214m██\u001b[0m\u001b[38;5;220m██\u001b[0m\u001b[38;5;231m█\u001b[0m             \u001b[38;5;231m█\u001b[0m\u001b[38;5;220m██\u001b[0m\u001b[38;5;214m██\u001b[0m\u001b[38;5;208m█▄\u001b[0m   \u001b[38;5;244mBlackhole\u001b[0m \u001b[38;5;214mhttps://dieight.com/blackhole/\u001b[0m   \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m \u001b[38;5;214m▀█\u001b[0m\u001b[38;5;220m██\u001b[0m\u001b[38;5;231m▀▀▀█████████████▀▀▀\u001b[0m\u001b[38;5;220m██\u001b[0m\u001b[38;5;214m█▀\u001b[0m   \u001b[38;5;244mBlog     \u001b[0m \u001b[38;5;117mhttps://dieight.com/blog/\u001b[0m        \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m   \u001b[38;5;202m▀▀▀\u001b[0m\u001b[38;5;208m██\u001b[0m   \u001b[38;5;239m░\u001b[0m       \u001b[38;5;239m░\u001b[0m   \u001b[38;5;208m██\u001b[0m\u001b[38;5;202m▀▀▀\u001b[0m   \u001b[38;5;244mGitHub   \u001b[0m \u001b[38;5;231mhttps://github.com/Dieight\u001b[0m       \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m      \u001b[38;5;208m██▄\u001b[0m   \u001b[38;5;239m░░░░░\u001b[0m   \u001b[38;5;208m▄██\u001b[0m        \u001b[38;5;244mEmail    \u001b[0m \u001b[38;5;220mhello@dieight.com\u001b[0m                \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m       \u001b[38;5;214m▀██▄▄\u001b[0m\u001b[38;5;220m▄▄▄▄▄\u001b[0m\u001b[38;5;214m▄▄██▀\u001b[0m  \u001b[38;5;141m·\u001b[0m      \u001b[38;5;239m──────────────────────────────────────────\u001b[0m \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m      \u001b[2m\u001b[38;5;99m·\u001b[0m  \u001b[38;5;208m▀█████████▀\u001b[0m  \u001b[2m\u001b[38;5;99m·\u001b[0m        \u001b[1m\u001b[38;5;231mFeatured\u001b[0m                                   \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m        \u001b[2m\u001b[38;5;99m·  ·  *  ·  ·\u001b[0m           \u001b[38;5;114m▸\u001b[0m \u001b[38;5;231mBlockcolc\u001b[0m         \u001b[2m\u001b[38;5;244mKotlin + Filament 3D\u001b[0m  \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m    \u001b[2m\u001b[38;5;244mMoM-BH*-1 · r_s=2GM/c²\u001b[0m      \u001b[38;5;214m▸\u001b[0m \u001b[38;5;231mMoM-BH*-1\u001b[0m         \u001b[2m\u001b[38;5;244mWebGL2 Ray Tracer\u001b[0m     \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m    \u001b[2m\u001b[38;5;239mSchwarzschild Geodesic\u001b[0m      \u001b[38;5;141m▸\u001b[0m \u001b[38;5;231mGhostty Blackhole\u001b[0m \u001b[2m\u001b[38;5;244mWindows HLSL Port\u001b[0m     \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│\u001b[0m                                \u001b[38;5;117m▸\u001b[0m \u001b[38;5;231mdsh-token-poker\u001b[0m   \u001b[2m\u001b[38;5;244mAgent Hold'em Arena\u001b[0m   \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m│                                                                          │\u001b[0m\n  \u001b[38;5;239m├──────────────────────────────────────────────────────────────────────────┤\u001b[0m\n  \u001b[38;5;239m│\u001b[0m \u001b[2m\u001b[38;5;244mcurl -s https://dieight.com/card.json\u001b[0m      \u001b[2m\u001b[38;5;244mdieight.com · api.dieight.com\u001b[0m \u001b[38;5;239m│\u001b[0m\n  \u001b[38;5;239m╰──────────────────────────────────────────────────────────────────────────╯\u001b[0m\n\n";

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  if (url.hostname === "www.dieight.com") {
    url.hostname = "dieight.com";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }

  const isGetOrHead = request.method === "GET" || request.method === "HEAD";
  const isRoot = url.pathname === "/" || url.pathname === "/index.html";
  const isCliPath = url.pathname === "/cli" || url.pathname === "/cli/";
  const ua = request.headers.get("user-agent") || "";
  const wantsAnsi = isGetOrHead && (isCliPath || (isRoot && (CLI_UA.test(ua) || url.searchParams.get("format") === "ansi")));

  // Pages can redirect before running a Function. The HTTP-only Worker
  // calls this same handler for bare curl, with no origin fetch.
  if (url.protocol === "http:" && !(isGetOrHead && url.pathname === "/" && CLI_UA.test(ua))) {
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }

  if (wantsAnsi) {
    return new Response(request.method === "HEAD" ? null : ANSI_CARD, {
      status: 200,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-cache",
        "vary": "User-Agent",
        "x-content-type-options": "nosniff",
      },
    });
  }

  return context.next();
}
