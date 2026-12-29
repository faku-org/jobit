#!/usr/bin/env python3
"""Sidecar de correo de contacto: busca el correo de RRHH de un sitio.

Contrato (lo que consume `worker/src/contact-email.ts` vía Bun.spawn):

    stdin:  {"targets": [{"id": "...", "url": "https://host", "name": "..."}]}
    stdout: {"results": [{"id": "...", "ok": true,
                          "email": {"address": "...",
                                    "kind": "rrhh|generico|otro|personal",
                                    "source_url": "https://...",
                                    "source": "mailto|text|cfemail"} | null,
                          "candidates": [...], "pages": N, "error": null}]}

Por stdout sale SOLO el JSON; cualquier log va a stderr. Un error en un sitio
no aborta la tanda: ese resultado sale con `ok: false`.

Reglas de extracción validadas contra sitios uruguayos reales: home con
Fetcher (timeout 12, sin reintentos), fallback apex/www, los links internos
se quedan en el mismo dominio registrable, hasta 4 links de
contacto/carreras y 7 páginas en total; si nada apareció, rutas comunes.
De cada página salen los `mailto:`, el texto visible (sin script/style/
comentarios), un regex sobre el HTML ya des-escapado y los `data-cfemail`
de Cloudflare. Se filtran extensiones/dominios basura, noreply y locales con
muchos dígitos, y se clasifica por rol (rrhh/cv/empleo…) vs genérico
(info/contacto/ventas…) y por dominio propio vs externo.

Prioridad del «mejor»: rrhh del mismo dominio > rrhh externo > genérico del
mismo dominio > otro del mismo dominio > personal. Un genérico externo
nunca es el mejor.
"""

import argparse
import concurrent.futures
import html as html_lib
import json
import logging
import os
import re
import sys
import urllib.parse

logging.basicConfig(stream=sys.stderr, level=logging.ERROR)
logging.getLogger("scrapling").setLevel(logging.ERROR)

EMAIL_RE = re.compile(r"^[a-z0-9][a-z0-9._%+\-]{0,39}@[a-z0-9][a-z0-9.\-]{1,60}\.[a-z]{2,}$")
EMAIL_FIND = re.compile(r"[A-Za-z0-9._%+\-]{1,40}@[A-Za-z0-9.\-]{2,60}\.[A-Za-z]{2,}")
JUNK_EMAIL = re.compile(r"\.(png|jpe?g|gif|svg|webp|css|js|woff2?|pdf|mp4)$", re.I)
JUNK_DOMAINS = {
    "example.com", "sentry.io", "sentry.wixpress.com", "wixpress.com", "wix.com",
    "domain.com", "email.com", "yourdomain.com", "schema.org", "google.com",
    "googletagmanager.com", "gstatic.com", "w3.org", "cloudflare.com",
}
JUNK_LOCAL = re.compile(r"^(noreply|no-reply|no_reply|donotreply|do-not-reply|postmaster|webmaster|abuse|mailer-daemon)", re.I)
ROLE_LOCAL = re.compile(
    r"^(rrhh|rr\.?hh|recursoshumanos|recursos\.?humanos|recursos\.humanos|talento|talentos|"
    r"reclutamiento|seleccion|selecci[oó]n|cv|curriculum|curriculums|empleo|empleos|trabajo|"
    r"trabajos|postulaciones|postulacion|candidatos|personal|gestionhumana|gestion\.?humana|"
    r"rrhh\.?uy|selecciondepersonal|reclutamiento\.?uy|empleos\.?)",
    re.I,
)
GENERIC_LOCAL = re.compile(
    r"^(info|contacto|contact|consultas|ventas|administracion|admin|recepcion|atencion|"
    r"atencionalcliente|clientes|hola|mail|correo|comercial|secretaria|oficina|general)$",
    re.I,
)
CONTACT_LINK_RE = re.compile(
    r"contact|contacto|contactenos|contactanos|trabaj|empleo|empleos|rrhh|recursos|talento|"
    r"carrera|candidate|candidato|postul|reclutamiento|seleccion|busqueda|laboral|"
    r"equipo|nosotros|sobre-nosotros|about|careers?|jobs?|work-with",
    re.I,
)
CAREER_RE = re.compile(
    r"trabaj|empleo|rrhh|talento|carrera|candidate|candidato|postul|reclutamiento|seleccion|laboral|careers?|jobs?",
    re.I,
)
COMMON_PATHS = ["/contacto", "/contactenos", "/contact", "/trabaja-con-nosotros"]
MAX_PAGES = 7
MAX_LINKS = 4
MAX_HTML_CHARS = 2_000_000
FETCH_TIMEOUT = 12
FREE_MAIL_DOMAINS = {"gmail.com", "hotmail.com", "outlook.com", "yahoo.com"}


def registrable(host: str) -> str:
    host = (host or "").lower().split(":")[0].strip(".")
    bits = host.split(".")
    if len(bits) >= 3 and bits[-2] in {"com", "net", "org", "gob", "edu", "co"}:
        return ".".join(bits[-3:])
    return ".".join(bits[-2:]) if len(bits) >= 2 else host


def apex_of(host: str) -> str:
    host = (host or "").lower().split(":")[0].strip(".")
    return host[4:] if host.startswith("www.") else host


def decode_cfemail(html: str):
    out = []
    for hexstr in re.findall(r'data-cfemail="([0-9a-fA-F]+)"', html):
        try:
            key = int(hexstr[:2], 16)
            email = "".join(chr(int(hexstr[i:i + 2], 16) ^ key) for i in range(2, len(hexstr), 2))
            if "@" in email:
                out.append(email)
        except ValueError:
            continue  # hex mal formado: se saltea esa dirección
    return out


def visible_text(html: str) -> str:
    s = re.sub(r"<script\b[^>]*>[\s\S]*?</script[^>]*>", " ", html, flags=re.I)
    s = re.sub(r"<style\b[^>]*>[\s\S]*?</style[^>]*>", " ", s, flags=re.I)
    s = re.sub(r"<!--.*?-->", " ", s, flags=re.S)
    s = re.sub(r"<[^>]+>", " ", s)
    return html_lib.unescape(s)


def extract_emails(html: str):
    """[(correo, origen)] sin repetidos: origen = mailto | text | cfemail."""
    found = {}

    def add(raw, source):
        try:
            email = urllib.parse.unquote(raw).strip().strip(".,;:()[]<>\"'").lower()
        except Exception:
            return
        if email.endswith("."):
            email = email[:-1]
        if not EMAIL_RE.match(email):
            return
        if JUNK_EMAIL.search(email) or JUNK_LOCAL.match(email):
            return
        local, _, domain = email.partition("@")
        if domain in JUNK_DOMAINS or any(domain.endswith("." + d) for d in JUNK_DOMAINS):
            return
        if len(local) > 40 or re.search(r"\d{6,}", local):
            return
        if domain.count(".") > 4:
            return
        # El mailto es la señal más fuerte: si ya estaba por texto, sube.
        if email not in found or source == "mailto":
            found[email] = source

    text_html = html_lib.unescape(html)
    for x in re.findall(r'href=["\']mailto:([^"\'?]+)', text_html, flags=re.I):
        add(x, "mailto")
    for x in EMAIL_FIND.findall(visible_text(html)):
        add(x, "text")
    for x in EMAIL_FIND.findall(text_html):
        add(x, "text")
    for x in decode_cfemail(html):
        add(x, "cfemail")
    return list(found.items())


def classify(email: str, base_domain: str):
    """(kind de salida, prioridad interna). El kind nunca lleva el sufijo «-externo»."""
    local, _, domain = email.partition("@")
    same = registrable(domain) == registrable(base_domain)
    if ROLE_LOCAL.match(local):
        internal, prio = ("rrhh" if same else "rrhh-externo"), (6 if same else 5)
    elif GENERIC_LOCAL.match(local):
        internal, prio = ("generico" if same else "generico-externo"), (4 if same else 1)
    elif domain in FREE_MAIL_DOMAINS:
        internal, prio = "personal", 2
    else:
        internal, prio = ("otro" if same else "otro-externo"), (3 if same else 1)
    kind = internal.replace("-externo", "")
    return kind, prio


class SiteAnalyzer:
    def __init__(self, fetcher, target):
        self.fetcher = fetcher
        self.target_id = str(target.get("id") or "")
        url = str(target.get("url") or "").strip()
        if url and not re.match(r"^https?://", url, re.I):
            url = "https://" + url
        parsed = urllib.parse.urlparse(url)
        host = (parsed.hostname or "").lower()
        if not host and self.target_id:
            host = self.target_id.lower()
        self.host = apex_of(host)
        self.base_domain = registrable(self.host)
        self.target_url = url
        self.seen_urls = set()
        self.pages = 0
        self.errors = []
        self.found = {}  # correo -> {kind, priority, source_url, source}
        self.link_candidates = []

    def fetch(self, url: str):
        try:
            r = self.fetcher.get(
                url,
                timeout=FETCH_TIMEOUT,
                retries=0,
                follow_redirects=True,
                stealthy_headers=True,
                impersonate="chrome",
            )
            return r, None
        except Exception as exc:  # red, TLS, timeout: este sitio no, la tanda sigue
            return None, str(exc)[:200]

    def visit(self, url: str, label: str):
        if url in self.seen_urls or self.pages >= MAX_PAGES:
            return None
        self.seen_urls.add(url)
        r, err = self.fetch(url)
        if r is None:
            self.errors.append(err)
            return None
        if getattr(r, "status", 200) >= 400:
            return None
        self.pages += 1
        html = (r.html_content or "")[:MAX_HTML_CHARS]
        final = str(getattr(r, "url", url))
        for email, source in extract_emails(html):
            kind, prio = classify(email, self.base_domain)
            info = self.found.get(email)
            if info is None:
                self.found[email] = {
                    "address": email, "kind": kind, "priority": prio,
                    "source_url": final, "source": source,
                }
            elif source == "mailto" and info["source"] != "mailto":
                info["source"] = "mailto"
                info["source_url"] = final
        parsed_final = urllib.parse.urlparse(final)
        if registrable(parsed_final.netloc) != self.base_domain:
            return r
        if label == "home":
            try:
                anchors = r.css("a")
            except Exception:
                anchors = []
            for a in anchors:
                try:
                    href = a.attrib.get("href") or ""
                except Exception:
                    href = ""
                if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
                    continue
                try:
                    text = " ".join(a.get_all_text())[:120]
                except Exception:
                    text = ""
                full = urllib.parse.urljoin(final, href)
                pp = urllib.parse.urlparse(full)
                if registrable(pp.netloc) != self.base_domain:
                    continue
                hay = f"{href} {text}"
                if CONTACT_LINK_RE.search(hay):
                    score = 2 if CAREER_RE.search(hay) else (1 if re.search(r"contact", hay, re.I) else 0)
                    if score:
                        self.link_candidates.append((score, full.split("#")[0]))
        return r

    def run(self):
        if not self.host or "." not in self.host:
            return {
                "id": self.target_id, "ok": False, "email": None,
                "candidates": [], "pages": 0,
                "error": f"host inválido: {self.host or self.target_id!r}",
            }
        starts = []
        if self.target_url:
            p = urllib.parse.urlparse(self.target_url)
            if p.scheme and p.netloc:
                starts.append(f"{p.scheme}://{p.netloc}")
        starts += [f"https://{self.host}", f"https://www.{self.host}"]
        starts = list(dict.fromkeys(starts))

        home_url = None
        for candidate in starts:
            r = self.visit(candidate, "home")
            if r is not None:
                home_url = str(getattr(r, "url", candidate))
                break

        uniq = []
        for _score, u in sorted(self.link_candidates, key=lambda x: -x[0]):
            u = u.split("#")[0]
            if u not in uniq and u.rstrip("/") not in starts:
                uniq.append(u)
        for u in uniq[:MAX_LINKS]:
            self.visit(u, "link")

        if not self.found:
            root = f"https://{self.host}"
            if home_url:
                pp = urllib.parse.urlparse(home_url)
                root = f"{pp.scheme}://{pp.netloc}"
            for path in COMMON_PATHS:
                self.visit(root + path, "path")

        ranked = sorted(self.found.values(), key=lambda x: (-x["priority"], x["address"]))
        # Utilizable: prioridad >= 2 (un genérico/otro externo nunca es el mejor).
        usable = [x for x in ranked if x["priority"] >= 2]
        best = usable[0] if usable else None
        email = None
        if best:
            email = {
                "address": best["address"],
                "kind": best["kind"],
                "source_url": best["source_url"],
                "source": best["source"],
            }
        candidates = [
            {
                "address": x["address"], "kind": x["kind"],
                "source_url": x["source_url"], "source": x["source"],
                "priority": x["priority"],
            }
            for x in ranked
        ]
        return {
            "id": self.target_id, "ok": True, "email": email,
            "candidates": candidates, "pages": self.pages, "error": None,
        }


def load_fetcher():
    from scrapling.fetchers import Fetcher

    # Scrapling sube su logger a INFO al importarse; el worker solo quiere el
    # JSON de stdout, no una línea por página en el log del scrapeo.
    logging.getLogger("scrapling").setLevel(logging.ERROR)
    return Fetcher


def analyze_target(fetcher, target):
    try:
        return SiteAnalyzer(fetcher, target).run()
    except Exception as exc:
        return {
            "id": str(target.get("id") or ""), "ok": False, "email": None,
            "candidates": [], "pages": 0, "error": str(exc)[:200],
        }


def main():
    default_workers = int(os.environ.get("JOBIT_CONTACT_WORKERS") or 8)
    ap = argparse.ArgumentParser(description="Busca correos de contacto (RRHH) en sitios de empresas.")
    ap.add_argument("--workers", type=int, default=default_workers)
    args = ap.parse_args()

    try:
        payload = json.loads(sys.stdin.read() or "{}")
    except Exception as exc:
        print(f"contact_email: stdin inválido: {exc}", file=sys.stderr)
        print(json.dumps({"results": []}, ensure_ascii=False))
        return

    targets = payload.get("targets") if isinstance(payload, dict) else None
    if not isinstance(targets, list):
        targets = []

    try:
        fetcher = load_fetcher()
    except Exception as exc:
        print(f"contact_email: scrapling no disponible: {exc}", file=sys.stderr)
        results = [
            {
                "id": str(t.get("id") or "") if isinstance(t, dict) else "",
                "ok": False, "email": None, "candidates": [], "pages": 0,
                "error": f"scrapling no disponible: {exc}"[:200],
            }
            for t in targets
        ]
        print(json.dumps({"results": results}, ensure_ascii=False))
        return

    workers = max(1, args.workers)
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {
            ex.submit(analyze_target, fetcher, t if isinstance(t, dict) else {}): t
            for t in targets
        }
        for fut in concurrent.futures.as_completed(futs):
            try:
                results.append(fut.result())
            except Exception as exc:  # red de seguridad: un sitio nunca aborta la tanda
                t = futs[fut] if isinstance(futs[fut], dict) else {}
                results.append({
                    "id": str(t.get("id") or ""), "ok": False, "email": None,
                    "candidates": [], "pages": 0, "error": str(exc)[:200],
                })
    # Orden estable: el del pedido.
    order = {str(t.get("id") or ""): i for i, t in enumerate(targets) if isinstance(t, dict)}
    results.sort(key=lambda r: order.get(r.get("id", ""), len(order)))
    print(json.dumps({"results": results}, ensure_ascii=False))


if __name__ == "__main__":
    main()
