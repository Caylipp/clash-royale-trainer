# Stand: Elixier-Trainer

Stand 2026-12-04.

## Was funktioniert
- Elixier-Trainer (Seed-Simulation, Match-/Doppel-/Dreifach-Phasen, Spiegel, Sammler, Lernhilfe), Serie und Tagesziel.
- Übungsmodus „Ein Zug“ mit Rechenweg.
- NEU: Übung „Karten-Zyklus“ (`src/app/cycle.tsx`, `src/lib/cycle.ts`): 3 Stufen, ohne Zeitdruck, deterministisch per Seed.
- NEU: Statistik mit Verlauf (`src/app/stats.tsx`, `src/lib/stats.ts`): 14-Tage-Säulen, Kennzahlen, Trend, Auswertung nach Stufe. Zugang über „Dein Stand“ auf dem Trainer-Tab.
- NEU: Tägliche Herausforderung (`src/app/daily.tsx`, `src/lib/daily.ts`): 3 Zyklus-Aufgaben (Stufe 1–3) pro Tag, Seed aus lokalem Datum (FNV-1a + mulberry32), eine Runde pro Tag, Ergebnis lokal im Store (`daily`, AsyncStorage), Anzeige „heute schon gespielt“ + Serie (Tage in Folge, Bestwert). Zugang über den Trainer-Tab.
- Zufallsdeck, Deck-Finder mit Meta-Decks (offline kuratiert), Worker-Code für den Proxy.
- `npm run check` grün (Typecheck, Lint, 73 Tests). Nichts davon braucht die Live-API.

## Nächste Schritte
- Sobald der API-Key da ist: Worker deployen, Pfade `/health`, `/cards`, `/players/:tag`, `/meta/decks` gegen die echte API prüfen (bisher nur Mocks).
- Auf dem iPhone testen: Tempo und Bewertung, Lesbarkeit des neuen Zyklus-Bildschirms und des Diagramms (nur Unit-Tests, kein Gerät/Simulator in dieser Sitzung).
- Optional: Zyklus-Ergebnisse in die Statistik aufnehmen, Elixier-Trade-Quiz.

## Offene Fragen an Philipp
- Supercell-API-Key: schon eingetroffen? Ohne ihn bleiben Profil, Kartenbilder und Live-Meta aus.
- Gerätetest: Kannst du die neuen Übungen auf dem iPhone ausprobieren (Stufe 3 des Zyklus eher zu schwer oder passend)?
- Soll die Statistik künftig auch Übungsmodus und Zyklus-Treffer zählen?
- Weitere offene Punkte (Supercell-Rückfrage, Apple): `docs/OFFEN.md`.
