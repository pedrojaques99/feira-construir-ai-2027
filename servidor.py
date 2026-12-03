"""Servidor local da Máquina Procedural.

Serve os arquivos da pasta e guarda estilos/layouts em salvos/*.json.
Como a pasta está no Google Drive, todo mundo que sincroniza a pasta vê os mesmos salvos.

Uso: python servidor.py   (ou dois cliques em abrir-maquina.bat)
Remover um salvo pela máquina move o arquivo para salvos/.lixeira/ (nada é apagado de vez).
"""
import http.server
import json
import os
import re
import shutil
import time

RAIZ = os.path.dirname(os.path.abspath(__file__))
SALVOS = os.path.join(RAIZ, "salvos")
LIXEIRA = os.path.join(SALVOS, ".lixeira")
PORTA = 8727


class Maquina(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=RAIZ, **k)

    def end_headers(self):
        # sem isto o Chrome mistura a tela nova com o motor antigo do cache
        if not self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def _json(self, code, obj):
        corpo = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corpo)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        if self.path.split("?")[0] != "/api/salvos":
            return super().do_GET()
        os.makedirs(SALVOS, exist_ok=True)
        itens = []
        for nome in os.listdir(SALVOS):
            if nome.endswith(".json"):
                try:
                    with open(os.path.join(SALVOS, nome), encoding="utf-8") as f:
                        itens.append(json.load(f))
                except (OSError, ValueError):
                    pass  # arquivo pela metade (Drive sincronizando): ignora
        itens.sort(key=lambda i: i.get("criado", 0), reverse=True)
        return self._json(200, itens)

    def do_POST(self):
        if self.path != "/api/salvos":
            return self._json(404, {"erro": "rota"})
        tamanho = int(self.headers.get("Content-Length", 0))
        if tamanho > 2_000_000:
            return self._json(413, {"erro": "grande demais"})
        try:
            item = json.loads(self.rfile.read(tamanho))
        except ValueError:
            return self._json(400, {"erro": "json"})
        ident = re.sub(r"[^a-z0-9-]", "", str(item.get("id", "")).lower())[:80] or str(int(time.time()))
        item["id"] = ident
        os.makedirs(SALVOS, exist_ok=True)
        with open(os.path.join(SALVOS, ident + ".json"), "w", encoding="utf-8") as f:
            json.dump(item, f, ensure_ascii=False, indent=1)
        return self._json(200, item)

    def do_DELETE(self):
        m = re.fullmatch(r"/api/salvos/([a-z0-9-]+)", self.path)
        if not m:
            return self._json(404, {"erro": "rota"})
        arquivo = os.path.join(SALVOS, m.group(1) + ".json")
        if os.path.exists(arquivo):
            os.makedirs(LIXEIRA, exist_ok=True)
            shutil.move(arquivo, os.path.join(LIXEIRA, m.group(1) + ".json"))
        return self._json(200, {"ok": True})

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    print(f"Máquina em http://127.0.0.1:{PORTA}/index.html  (Ctrl+C para parar)")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORTA), Maquina).serve_forever()
