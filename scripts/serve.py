#!/usr/bin/env python3
"""Zero-dependency local static file server for testing Heroquill's static web files.

Usage:
    python3 scripts/serve.py                # serves dist/ if present, otherwise site/ on port 5175
    python3 scripts/serve.py 8000           # custom port
    python3 scripts/serve.py --dir site     # explicitly serve site/
    python3 scripts/serve.py --open         # open the URL in the default browser
"""

from __future__ import annotations

import argparse
import functools
import http.server
import socketserver
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".xml": "application/xml; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".pdf": "application/pdf",
    ".webmanifest": "application/manifest+json",
}


class StaticHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        **MIME_TYPES,
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def resolve_directory(dir_arg: str | None) -> Path:
    if dir_arg:
        target = Path(dir_arg)
        if not target.is_absolute():
            target = (ROOT / target).resolve()
        if not target.is_dir():
            sys.exit(f"Error: directory does not exist: {target}")
        return target

    dist_dir = ROOT / "dist"
    if dist_dir.is_dir():
        return dist_dir

    site_dir = ROOT / "site"
    if site_dir.is_dir():
        return site_dir

    return ROOT


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Serve Heroquill static web files without Node/npm."
    )
    parser.add_argument(
        "port",
        nargs="?",
        type=int,
        default=5175,
        help="Port to listen on (default: 5175)",
    )
    parser.add_argument(
        "--host",
        default="127.0.0.1",
        help="Host interface to bind to (default: 127.0.0.1)",
    )
    parser.add_argument(
        "--dir",
        dest="directory",
        default=None,
        help="Directory to serve (default: dist/ if it exists, otherwise site/)",
    )
    parser.add_argument(
        "--open",
        action="store_true",
        help="Open the served URL in your default web browser",
    )
    args = parser.parse_args()

    serve_dir = resolve_directory(args.directory)
    handler = functools.partial(StaticHandler, directory=str(serve_dir))
    url = f"http://{args.host}:{args.port}/"

    with ReusableTCPServer((args.host, args.port), handler) as httpd:
        print(f"Serving {serve_dir} at {url}")
        if serve_dir == ROOT / "site":
            print(
                "Note: dist/ was not found, so site/ is being served directly. "
                "The compiled app (/app/) requires dist/ from `npm run build`."
            )
        elif (serve_dir / "app").is_dir():
            print(f"App available at {url}app/")
        print("Press Ctrl+C to stop.")

        if args.open:
            webbrowser.open(url)

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")


if __name__ == "__main__":
    main()
