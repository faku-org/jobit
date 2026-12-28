"""Renderiza una página de empleo en un navegador y la devuelve en Markdown.

Uso: python render.py <url>  ->  {"markdown": "..."} por stdout.
La URL sale del descubrimiento (contenido de terceros): no se le deja tocar la
red interna.
"""

import ipaddress
import json
import logging
import socket
import sys
from functools import lru_cache
from urllib.parse import urlsplit

from bs4 import BeautifulSoup
from markdownify import markdownify


@lru_cache(maxsize=512)
def is_public_host(host):
    try:
        infos = socket.getaddrinfo(host, None)
        return all(ipaddress.ip_address(i[4][0]).is_global for i in infos)
    except (OSError, ValueError):
        return False


def is_public_url(url):
    parts = urlsplit(url)
    return parts.scheme in ("http", "https") and is_public_host(parts.hostname or "")


# shortcut: route() no ve los saltos de un redirect; la URL final se revisa
# abajo. Si el worker convive con servicios sin auth, aislarlo por red.
def guard(page):
    def check(route):
        url = route.request.url
        if url.startswith(("data:", "blob:")) or is_public_url(url):
            route.continue_()
        else:
            route.abort()

    page.route("**/*", check)


def to_markdown(html):
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "noscript", "svg", "nav", "footer", "img"]):
        tag.decompose()
    return markdownify(str(soup.body or soup)).strip()


def main():
    url = sys.argv[1]
    if not is_public_url(url):
        sys.exit("render: URL no pública")

    from scrapling.fetchers import StealthyFetcher

    logging.getLogger("scrapling").setLevel(logging.ERROR)
    page = StealthyFetcher.fetch(url, network_idle=True, timeout=60000, page_setup=guard)
    if not is_public_url(page.url):
        sys.exit("render: redirigió a una URL no pública")
    if page.status >= 400:
        sys.exit(f"render: HTTP {page.status}")
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps({"markdown": to_markdown(page.html_content)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
