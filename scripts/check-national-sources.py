"""Sondea fuentes públicas y genera una cola de verificación reproducible."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]


def probe(source):
    url = source["url"]
    output = {"id": source["id"], "host": urlsplit(url).hostname}
    if urlsplit(url).scheme != "https":
        return {**output, "status": "esquema inválido"}
    req = Request(url, headers={"User-Agent": "Pronoia documentary link check/1.0"})
    try:
        with urlopen(req, timeout=10) as response:
            kind = response.headers.get_content_type()
            prefix = response.read(2048)
            return {
                **output, "status": response.status, "type": kind,
                "redirected": response.geturl() != url, "pdf_signature": prefix.startswith(b"%PDF-"),
            }
    except HTTPError as error:
        return {**output, "status": error.code}
    except (URLError, OSError) as error:
        return {**output, "status": type(error).__name__}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    data = json.loads((ROOT / "data/gestion-nacional.json").read_text(encoding="utf-8"))
    ids = [source["id"] for source in data["sources"]]
    urls = [source["url"] for source in data["sources"]]
    if len(ids) != len(set(ids)) or len(urls) != len(set(urls)):
        raise SystemExit("Hay identificadores o enlaces duplicados en el inventario.")
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(probe, data["sources"]))
    pending = [row for row in results if row["status"] not in (200, 206)]
    if args.output:
        args.output.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Enlaces: {len(results)}. Respuesta HTTP exitosa: {len(results) - len(pending)}.")
    for row in pending:
        print(f"{row['id']}: {row['status']} ({row['host']})")


if __name__ == "__main__":
    main()
