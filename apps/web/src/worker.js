// One Worker serves every *.stakeholders.cc site.
//   italy.stakeholders.cc      -> public/italy/
//   dev.italy.stakeholders.cc  -> public/dev-italy/
//   netbet.stakeholders.cc     -> public/netbet/ (+ /api/* shared state, see netbet-api.js)
//   bethubcasino / bethubsport -> public/bethub/<desktop|mobile>-<casino|sport>/
//                                 (desktop or mobile build, chosen per request)

import { handleNetbetApi } from "./netbet-api.js";

const SUBSITES = {
  "italy.stakeholders.cc": "/italy",
  "dev.italy.stakeholders.cc": "/dev-italy",
  "bethub.stakeholders.cc": "/bethub-dashboard",
  "netbet.stakeholders.cc": "/netbet",
};

// Subsites kept out of search engines.
const NOINDEX_HOSTS = new Set(["bethub.stakeholders.cc", "netbet.stakeholders.cc"]);

// Sites with a separate desktop and mobile build.
const DEVICE_SITES = {
  "bethubcasino.stakeholders.cc": { desktop: "/bethub/desktop-casino", mobile: "/bethub/mobile-casino" },
  "bethubsport.stakeholders.cc": { desktop: "/bethub/desktop-sport", mobile: "/bethub/mobile-sport" },
};

const MOBILE_UA = /Mobi|Android|iPhone|iPod|Windows Phone|IEMobile|BlackBerry|webOS|Opera Mini/i;

function isMobile(request) {
  // Chromium (incl. DevTools device mode) sends Sec-CH-UA-Mobile on every request.
  const hint = request.headers.get("Sec-CH-UA-Mobile");
  if (hint) return hint.trim() === "?1";
  return MOBILE_UA.test(request.headers.get("User-Agent") || "");
}

// Hidden on every other hostname.
const PRIVATE_PREFIXES = [
  ...Object.values(SUBSITES),
  ...Object.values(DEVICE_SITES).flatMap((s) => [s.desktop, s.mobile]),
  "/bethub",
];

async function serveFrom(prefix, request, env, extraHeaders) {
  const url = new URL(request.url);
  url.pathname = prefix + url.pathname;
  const res = await env.ASSETS.fetch(new Request(url, request));
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(extraHeaders || {})) headers.set(k, v);
  const loc = res.headers.get("Location");
  if (loc) {
    // Redirects from the assets layer must not leak the internal prefix.
    const target = new URL(loc, url);
    if (target.pathname === prefix || target.pathname.startsWith(prefix + "/")) {
      target.pathname = target.pathname.slice(prefix.length) || "/";
    }
    headers.set("Location", target.pathname + target.search);
    return new Response(null, { status: res.status, headers });
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const device = DEVICE_SITES[url.hostname];
    if (device) {
      const prefix = isMobile(request) ? device.mobile : device.desktop;
      return serveFrom(prefix, request, env, {
        Vary: "User-Agent, Sec-CH-UA-Mobile",
        "X-Robots-Tag": "noindex, nofollow",
      });
    }

    if (url.hostname === "netbet.stakeholders.cc" && (url.pathname === "/api" || url.pathname.startsWith("/api/"))) {
      return handleNetbetApi(request, env);
    }

    const prefix = SUBSITES[url.hostname];
    if (prefix) {
      const noindex = NOINDEX_HOSTS.has(url.hostname)
        ? { "X-Robots-Tag": "noindex, nofollow" } : undefined;
      return serveFrom(prefix, request, env, noindex);
    }

    if (PRIVATE_PREFIXES.some((p) => url.pathname === p || url.pathname.startsWith(p + "/"))) {
      return new Response("Not found", { status: 404 });
    }
    return env.ASSETS.fetch(request);
  },
};
