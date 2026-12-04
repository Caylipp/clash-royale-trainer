# Stand: Elixier-Trainer

Stand 2026-12-04.

## Was funktioniert
- Elixier-Trainer (Seed-Simulation, Match-/Doppel-/Dreifach-Phasen, Spiegel, Sammler, Lernhilfe), Serie und Tagesziel.
- Übungsmodus „Ein Zug“ mit Rechenweg.
- NEU: Übung „Karten-Zyklus“ (`src/app/cycle.tsx`, `src/lib/cycle.ts`): 3 Stufen, ohne Zeitdruck, deterministisch per Seed.
- NEU: Statistik mit Verlauf (`src/app/stats.tsx`, `src/lib/stats.ts`): 14-Tage-Säulen, Kennzahlen, Trend, Auswertung nach Stufe. Zugang über „Dein Stand“ auf dem Trainer-Tab.
- NEU: Tägliche Herausforderung (`src/app/daily.tsx`, `src/lib/daily.ts`): 3 Zyklus-Aufgaben (Stufe 1–3) pro Tag, Seed aus lokalem Datum (FNV-1a + mulberry32), eine Runde pro Tag, Ergebnis lokal im Store (`daily`, AsyncStorage), Anzeige „heute schon gespielt“ + Serie (Tage in Folge, Bestwert). Zugang über den Trainer-Tab.
  Solange der Speicher noch lädt, zeigt die Seite nur „Lädt …“, damit eine schon gespielte Runde nicht erneut spielbar erscheint.
- NEU: Elixier-Trade-Quiz (`src/app/trade.tsx`, `src/lib/trade.ts`): Gegner spielt Karte X, du konterst mit Y; Antwort positiv/neutral/negativ plus Betrag (bei neutral ohne Betrag), Rechenweg nach jeder Antwort, ohne Zeitdruck, Karten aus `src/data/cards.ts` (ohne Spiegel), Zufall per `createRng`. Keine Speicherung, nur Zähler der Sitzung. Zugang über den Trainer-Tab.
- Zufallsdeck, Deck-Finder mit Meta-Decks (offline kuratiert), Worker-Code für den Proxy.
- `npm run check` grün (Typecheck, Lint, 81 Tests). Nichts davon braucht die Live-API.

## Nächste Schritte
- Sobald der API-Key da ist: Worker deployen, Pfade `/health`, `/cards`, `/players/:tag`, `/meta/decks` gegen die echte API prüfen (bisher nur Mocks).
- Auf dem iPhone testen: Tempo und Bewertung, Lesbarkeit des neuen Zyklus- und Trade-Bildschirms und des Diagramms (nur Unit-Tests, kein Gerät/Simulator in dieser Sitzung).
- Optional: Zyklus- und Trade-Ergebnisse in die Statistik aufnehmen.

## Offene Fragen an Philipp
- Supercell-API-Key: schon eingetroffen? Ohne ihn bleiben Profil, Kartenbilder und Live-Meta aus.
- Gerätetest: Kannst du die neuen Übungen auf dem iPhone ausprobieren (Stufe 3 des Zyklus eher zu schwer oder passend)?
- Soll die Statistik künftig auch Übungsmodus und Zyklus-Treffer zählen?
- Weitere offene Punkte (Supercell-Rückfrage, Apple): `docs/OFFEN.md`.
