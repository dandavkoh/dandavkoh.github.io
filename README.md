# Infoseite: https://dandavkoh.github.io

Kleine Website für alle Apps und Spiele: je App eine eigene Seite mit Datenschutzerklärung, dazu ein gemeinsames Impressum und eine gemeinsame `app-ads.txt` (für Google AdMob). GitHub Pages veröffentlicht alles, was hier im Zweig `main` liegt, automatisch.

## Aufbau

| Datei / Ordner | Was | Woher |
|---|---|---|
| `site.config.json` | **Einstellungen:** Titel, Anbieter (Impressum), Zeilen für `app-ads.txt`, Liste der Apps (ID, Name, Beschreibung DE/EN, Links), Weiterleitungen alter Adressen | von Hand |
| `build.mjs` | baut aus den Einstellungen die Seiten unten | – |
| `index.html` | Startseite mit allen Apps | `build.mjs` |
| `impressum.html` | Impressum, gilt für alle Apps | `build.mjs` |
| `app-ads.txt` | eine Zeile je Werbekonto, gilt für alle Apps | `build.mjs` |
| `<app-id>/index.html` | Seite der App | `build.mjs` |
| `<app-id>/privacy.html` | Datenschutzerklärung der App | **aus dem Projekt der App**, z. B. Lockscreen: `npm run site -- ..\dandavkoh.github.io` |
| `privacy.html` | Weiterleitung auf `lockscreen/privacy.html` (alte Adresse) | `build.mjs` |

## Adressen für Stores und AdMob

- Datenschutzerklärung einer App: `https://dandavkoh.github.io/<app-id>/privacy.html`, z. B. `https://dandavkoh.github.io/lockscreen/privacy.html`
- Website des Entwicklers (Google Play, für `app-ads.txt`): immer `https://dandavkoh.github.io`

## Eine App hinzufügen

1. In `site.config.json` unter `apps` einen Eintrag ergänzen (ID nur aus Kleinbuchstaben, Ziffern und `-`).
2. Den Ordner `<app-id>/` mit der Datei `privacy.html` der App anlegen.
3. Nutzt die App ein anderes Werbekonto oder Werbenetzwerk: dessen Zeile unter `adsTxt` ergänzen. Mit demselben AdMob-Konto ändert sich nichts.
4. Bauen, prüfen, hochladen:

```powershell
node build.mjs
```

```powershell
git add -A
```

```powershell
git commit -m "Neue App"
```

```powershell
git push
```

Nach 1–2 Minuten ist die Änderung unter https://dandavkoh.github.io zu sehen.

## Achtung

Alles hier ist **öffentlich**, auch der Name und die Adresse im Impressum. Keine Passwörter, Schlüssel oder privaten Daten in diesen Ordner legen.
