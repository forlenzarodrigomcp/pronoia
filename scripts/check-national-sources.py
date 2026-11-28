"""Sondea fuentes públicas y genera una cola de verificación reproducible."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
HEADERS = {"User-Agent": "Pronoia documentary link check/1.0"}


def probe(source):
    url = source["url"]
    output = {"id": source["id"], "host": urlsplit(url).hostname}
    if urlsplit(url).scheme != "https":
        return {**output, "status": "esquema inválido"}
    req = Request(url, headers=HEADERS)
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


def archive(source, directory):
    """Guarda PDFs públicos por huella de contenido fuera de la aplicación."""
    with NamedTemporaryFile(dir=directory, suffix=".tmp", delete=False) as staged:
        path = Path(staged.name)
        try:
            with urlopen(Request(source["url"], headers=HEADERS), timeout=20) as response:
                first = response.read(262_144)
                if not first.startswith(b"%PDF-"):
                    raise ValueError("la respuesta no es un PDF")
                checksum = hashlib.sha256()
                size = 0
                chunk = first
                while chunk:
                    checksum.update(chunk)
                    staged.write(chunk)
                    size += len(chunk)
                    chunk = response.read(262_144)
            staged.close()
            final = directory / (checksum.hexdigest() + ".pdf")
            if not final.exists():
                path.replace(final)
            return {"id": source["id"], "sha256": checksum.hexdigest(), "bytes": size}
        finally:
            staged.close()
            path.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--archive", nargs="+", metavar="ID")
    parser.add_argument("--directory", type=Path)
    args = parser.parse_args()
    data = json.loads((ROOT / "data/gestion-nacional.json").read_text(encoding="utf-8"))
    ids = [source["id"] for source in data["sources"]]
    urls = [source["url"] for source in data["sources"]]
    if len(ids) != len(set(ids)) or len(urls) != len(set(urls)):
        raise SystemExit("Hay identificadores o enlaces duplicados en el inventario.")
    if args.archive:
        if not args.directory:
            parser.error("--archive requiere --directory")
        destination = args.directory.resolve()
        if destination.is_relative_to(ROOT):
            parser.error("El archivo de originales debe estar fuera del repositorio.")
        by_id = {source["id"]: source for source in data["sources"]}
        unknown = set(args.archive) - by_id.keys()
        if unknown:
            parser.error("Identificadores desconocidos: " + ", ".join(sorted(unknown)))
        destination.mkdir(parents=True, exist_ok=True)
        manifest = destination / "manifest.json"
        previous = json.loads(manifest.read_text(encoding="utf-8")) if manifest.exists() else {}
        for identifier in dict.fromkeys(args.archive):
            existing = previous.get(identifier)
            if existing and (destination / (existing["sha256"] + ".pdf")).is_file():
                print(f"{identifier}: PDF ya archivado")
                continue
            try:
                previous[identifier] = archive(by_id[identifier], destination)
                print(f"{identifier}: {previous[identifier]['bytes']} bytes")
            except (HTTPError, URLError, OSError, ValueError) as error:
                print(f"{identifier}: {type(error).__name__} durante la descarga")
        temporary = manifest.with_suffix(".tmp")
        temporary.write_text(json.dumps(previous, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temporary.replace(manifest)
        return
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
