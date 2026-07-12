# Pinframe

Ein erster Produktprototyp für Pinterest-Nischen- und Affiliate-Content. Das Studio sammelt Nische, Zielgruppe, Amazon-Produkte und visuelle Referenzen und übersetzt sie in drei ausgewogene Pin-Konzepte.

## Lokal starten

```bash
npm install
cp .env.example .env.local
npm run dev
```

Danach ist die App unter [http://localhost:3000](http://localhost:3000) erreichbar.

## OpenAI konfigurieren

`OPENAI_API_KEY` aktiviert die echte Konzeptgenerierung im Route Handler. Ohne Key verwendet die App bewusst lokale Demo-Konzepte, damit der Workflow sofort testbar bleibt.

```env
OPENAI_API_KEY=sk-...
OPENAI_TEXT_MODEL=gpt-5.4-mini
OPENAI_IMAGE_MODEL=gpt-image-2
```

Die Bildgenerierung ist als nächster Schritt vorbereitet, wird im aktuellen Prototyp aber noch nicht automatisch ausgelöst. So entstehen beim Ausprobieren keine unbeabsichtigten API-Kosten.

## Befehle

```bash
npm run dev
npm run lint
npm run build
```
