"""Ricrea cenere-antica.html e wiki-cenere-antica.html dai sorgenti."""
import base64
import json
from pathlib import Path

QUI = Path(__file__).parent


def leggi(p):
    return (QUI / p).read_text(encoding='utf8')


def scrivi(nome, testo):
    with open(QUI / nome, 'w', encoding='utf8', newline='\n') as f:
        f.write(testo)
    print(nome, len(testo) // 1024, 'KB')


# gioco: i file si uniscono in ordine alfabetico, 0_shell.html apre la pagina
js = ''.join(f.read_text(encoding='utf8') + '\n' for f in sorted((QUI / 'src').glob('*.js')))
# I campioni restano nel file unico anche in assenza di rete.
audio = {p.stem: base64.b64encode(p.read_bytes()).decode('ascii')
         for p in sorted((QUI / 'src/audio').glob('*.mp3'))}
banca = 'const AUDIO_DATA=' + json.dumps(audio, separators=(',', ':')) + ';\n'
scrivi('cenere-antica.html', leggi('src/0_shell.html') + js + banca + '</script></body></html>\n')

# wiki: mappa e foto finiscono dentro la pagina
wiki = leggi('wiki/wiki.src.html').replace('@MAPPA@', leggi('wiki/mappa.txt').strip())
for foto in sorted((QUI / 'wiki/img').glob('*.jpg')):
    dati = base64.b64encode(foto.read_bytes()).decode()
    wiki = wiki.replace(f'@{foto.stem.upper()}@', 'data:image/jpeg;base64,' + dati)
scrivi('wiki-cenere-antica.html', wiki)
