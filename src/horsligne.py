#!/usr/bin/env python3
"""Fabrique sw.js : la liste de tout ce que le téléphone garde pour marcher sans réseau. À lancer après referencement.py."""
import hashlib, json, re
from pathlib import Path
SRC=Path(__file__).resolve().parent; RACINE=SRC.parent; LG=['fr','en','es','it','pt','ru','zh','ko','ar']
MOTS={'fr':["Pas de connexion","Cette page n’est pas encore enregistrée sur ton appareil. Ouvre-la une fois avec internet, et elle marchera ensuite partout.","Retour"],
'en':["No connection","This page is not saved on your device yet. Open it once with internet, and it will then work anywhere.","Back"],
'es':["Sin conexión","Esta página aún no está guardada en tu dispositivo. Ábrela una vez con internet y después funcionará en todas partes.","Volver"],
'it':["Nessuna connessione","Questa pagina non è ancora salvata sul tuo dispositivo. Aprila una volta con internet e poi funzionerà ovunque.","Indietro"],
'pt':["Sem conexão","Esta página ainda não está salva no seu aparelho. Abra-a uma vez com internet e depois ela funcionará em qualquer lugar.","Voltar"],
'ru':["Нет соединения","Эта страница ещё не сохранена на твоём устройстве. Открой её один раз с интернетом, и потом она будет работать везде.","Назад"],
'zh':["没有网络","这个页面还没有保存到你的设备上。联网打开一次，之后在哪里都能用。","返回"],
'ko':["연결 없음","이 페이지는 아직 기기에 저장되지 않았어요. 인터넷에 연결해 한 번 열면 그다음부터 어디서나 쓸 수 있어요.","돌아가기"],
'ar':["لا يوجد اتصال","لم تُحفظ هذه الصفحة على جهازك بعد. افتحها مرة واحدة مع الإنترنت، وستعمل بعدها في كل مكان.","رجوع"]}
def main():
    from referencement import pages_du_site
    A=re.search(r'style\.css\?v=(\w+)',(RACINE/'index.html').read_text('utf-8'))[1]
    P=pages_du_site(); fr=[u for u in P if u.split('/')[0] not in LG[1:]]
    for l in LG[1:]: assert {l+'/'+u for u in fr}=={u for u in P if u.split('/')[0]==l},l
    commun=[f'/assets/{f.name}?v={A}' for f in sorted((RACINE/'assets').iterdir()) if not re.match(r'langue-|dossier(-en)?\.js|dossier-(donnees|site)',f.name)]
    commun+=['/'+str(f.relative_to(RACINE)) for d in ('icons','fonts') for f in sorted((RACINE/d).glob('*.*')) if f.suffix in ('.png','.woff2')]
    h=hashlib.sha256()
    for f in [RACINE/u/'index.html' for u in P]+sorted((RACINE/'assets').iterdir())+[RACINE/x.split('?')[0].lstrip('/') for x in commun]+sorted(RACINE.glob('**/manifest.webmanifest')): h.update(f.read_bytes())
    s=(SRC/'js/sw.modele.txt').read_text('utf-8'); h.update(s.encode()); J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
    for k,v in {'@V@':h.hexdigest()[:10],'@A@':A,'@LANGUES@':J(LG),'@PAGES@':J(fr),'@COMMUN@':J(commun),'@MOTS@':J(MOTS)}.items(): s=s.replace(k,v)
    (RACINE/'sw.js').write_text(s,'utf-8'); print('hors connexion :',len(fr),'pages et',len(commun),'fichiers communs par langue')
if __name__=='__main__': main()
