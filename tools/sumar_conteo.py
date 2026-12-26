#!/usr/bin/env python3
"""Agrega /conteo.js a las páginas de los libros que todavía no lo tienen. Se puede correr las veces que haga falta.

Uso: python3 sumar_conteo.py carpeta-del-repo [otra ...]        (con --ver, solo lista las que faltan)
Correrlo después de sumar páginas nuevas (r/, g/, ejercicios/, intensifica/, evaluaciones/).
"""
import pathlib, re, sys

CARPETAS = ("r", "g", "ejercicios", "intensifica", "evaluaciones")
CHARSET = re.compile(r'<meta charset="utf-8">', re.I)
TITULO = re.compile(r"</title>", re.I)


def paginas(repo):
    if (repo / "reels.json").exists():
        yield repo / "index.html"
    for c in CARPETAS:
        yield from sorted((repo / c).glob("**/index.html"))


def main():
    ver = "--ver" in sys.argv
    for repo in (pathlib.Path(a) for a in sys.argv[1:] if a != "--ver"):
        n = 0
        for p in paginas(repo):
            t = p.read_bytes().decode("utf-8")
            if "/conteo.js" in t:
                continue
            # En las páginas que redirigen no puede ir con defer (se irían antes de contar) y va después del título.
            redirige = 'http-equiv="refresh"' in t
            m = (TITULO if redirige else CHARSET).search(t)
            if not m:
                sys.exit(f"Sin meta charset o sin título: {p}")
            espera = "" if redirige else " defer"
            n += 1
            if ver:
                print(p)
            else:
                p.write_bytes((t[:m.end()] + f'<script src="/conteo.js"{espera}></script>' + t[m.end():]).encode("utf-8"))
        print(f"{repo}: {n} páginas {'sin conteo' if ver else 'actualizadas'}")


main()
