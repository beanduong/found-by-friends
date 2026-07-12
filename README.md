# foundbyfriends

Ein erster Produktprototyp für Pinterest-Nischen- und Affiliate-Content. Das Studio verbindet einen kuratierten Editorial-Lifestyle-Basisprompt mit dynamischen Produktangaben.

## Lokal starten

```bash
npm install
cp .env.example .env.local
npm run dev
```

Danach ist die App unter [http://localhost:3000](http://localhost:3000) erreichbar.

## OpenAI konfigurieren

`OPENAI_API_KEY` aktiviert die Bild- und Textgenerierung. GPT Image 2 erzeugt die 4:5-Motive aus den hochgeladenen Produktreferenzen; GPT-5.6 Terra erstellt mit niedrigem Reasoning-Aufwand die Kampagnen- und Pinterest-Texte. Die Modelleinstellungen liegen zentral in `src/lib/openai-config.ts`.

```env
OPENAI_API_KEY=sk-...
```

## Bild-Prompt

Die kanonische Vorlage liegt in [`prompts/BASE_IMAGE_GENERATION_PROMPT.md`](prompts/BASE_IMAGE_GENERATION_PROMPT.md). Sie wird unverändert als System-Instruktion an die Responses API gesendet. `buildProductContextMessage` in `src/lib/image-generation-prompt.ts` erstellt die zusätzliche User-Nachricht aus Produkttyp und optionalen Informationen. Ein bis vier Produktbilder werden als weitere Image-Inputs derselben Nachricht übergeben.

## Generierung

Die UI sendet Produkttyp, Produktbilder, optionale Informationen, Bildanzahl und Affiliate-Link als `multipart/form-data` an `/api/images`. Der Affiliate-Link wird validiert, aber unverändert in jeden Pin-Output übernommen. Die Produktbilder werden temporär mit dem Zweck `vision` hochgeladen und nach der Anfrage wieder gelöscht. Die Route wartet auf die vollständige Responses-API-Antwort und gibt anschließend das fertige Bild zusammen mit den Pin-Daten als JSON zurück. Die Bilder werden aktuell als Base64-Daten direkt an den Browser zurückgegeben und noch nicht dauerhaft gespeichert.

## Befehle

```bash
npm run dev
npm run lint
npm run build
```
