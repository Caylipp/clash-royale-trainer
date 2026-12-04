/** Tägliche Herausforderung: pro Tag dieselben drei Zyklus-Aufgaben für alle, eine Runde pro Tag, ohne Zeitdruck. */

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CardTile } from '../components/CardTile';
import { Button, Card } from '../components/ui';
import { card } from '../data/cards';
import { CYCLE_LEVELS, gradeCycle, HAND_SIZE, nextOf } from '../lib/cycle';
import { dailyStreak, dailyTasks, dateKey, gradeDaily } from '../lib/daily';
import { createRng, shuffle } from '../lib/random';
import { hapticResult } from '../platform/haptics';
import { useStore } from '../state/store';
import { colors } from '../theme/colors';

export default function DailyScreen() {
  const { loaded, settings, daily, saveDaily } = useStore();
  const [today] = useState(() => dateKey(Date.now()));
  const tasks = useMemo(() => dailyTasks(today), [today]);
  const [index, setIndex] = useState(0);
  const [memorized, setMemorized] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [selections, setSelections] = useState<string[][]>([]);

  const saved = daily[today];
  const streak = dailyStreak(daily, today);
  const task = tasks[index];
  const cfg = CYCLE_LEVELS[task.level];
  const need = task.question === 'next' ? 1 : HAND_SIZE;
  const expected = task.question === 'next' ? [nextOf(task.end)] : task.end.slice(0, HAND_SIZE);
  const options = useMemo(() => shuffle(createRng(index * 7919 + 13), task.start), [task, index]);
  const hidden = !cfg.showOrder && memorized;

  const toggle = (key: string) => {
    if (checked) return;
    setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : need === 1 ? [key] : p.length < need ? [...p, key] : p));
  };

  const check = () => {
    setChecked(true);
    if (settings.haptics) hapticResult(gradeCycle(task, picked).correct);
  };

  const next = () => {
    const all = [...selections, picked];
    if (index + 1 < tasks.length) {
      setSelections(all);
      setIndex(index + 1);
      setMemorized(false);
      setPicked([]);
      setChecked(false);
    } else {
      saveDaily(today, gradeDaily(tasks, all));
    }
  };

  const header = (
    <View style={styles.topBar}>
      <Pressable onPress={() => router.back()} accessibilityLabel="Herausforderung beenden" hitSlop={12}>
        <Ionicons name="close" size={28} color={colors.muted} />
      </Pressable>
      <Text style={styles.title}>Tägliche Herausforderung</Text>
      <View style={{ minWidth: 28 }} />
    </View>
  );

  // Erst nach dem Laden des Speichers entscheiden: sonst erscheint eine schon gespielte Runde als neu.
  if (!loaded) {
    return (
      <SafeAreaView style={styles.safe}>
        {header}
        <View style={styles.page}>
          <Text style={styles.hint}>Lädt …</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (saved) {
    return (
      <SafeAreaView style={styles.safe}>
        {header}
        <ScrollView contentContainerStyle={styles.page}>
          <Card style={{ gap: 8, alignItems: 'center' }}>
            <Ionicons name="checkmark-circle-outline" size={40} color={colors.good} />
            <Text style={styles.big}>
              Heute: {saved.right} von {saved.total} richtig
            </Text>
            <Text style={styles.small}>Die nächste Herausforderung gibt es morgen. Für alle dieselben Aufgaben.</Text>
          </Card>
          <Card style={{ gap: 4 }}>
            <Text style={styles.label}>Serie</Text>
            <Text style={styles.step}>
              {streak.current} {streak.current === 1 ? 'Tag' : 'Tage'} in Folge, Bestwert {streak.best}
            </Text>
          </Card>
          <Button label="Zurück" icon="arrow-back" onPress={() => router.back()} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const grade = checked ? gradeCycle(task, picked) : null;

  return (
    <SafeAreaView style={styles.safe}>
      {header}
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.hint}>
          Aufgabe {index + 1} von {tasks.length}: {cfg.label}. {cfg.hint}. Kein Zeitdruck.
        </Text>
        {streak.current > 0 && (
          <Text style={styles.small}>
            Serie: {streak.current} {streak.current === 1 ? 'Tag' : 'Tage'} in Folge
          </Text>
        )}

        <Card style={{ gap: 10 }}>
          <Text style={styles.label}>Zyklus des Gegners zu Beginn</Text>
          {hidden ? (
            <Text style={styles.step}>Die Reihenfolge ist jetzt verdeckt. Merke dir, was du gesehen hast.</Text>
          ) : (
            <View style={styles.row}>
              {task.start.map((k, i) => (
                <CardTile key={k} cardKey={k} size="sm" badge={i === HAND_SIZE ? 'Vorschau' : i < HAND_SIZE ? 'Hand' : undefined} />
              ))}
            </View>
          )}
          <Text style={styles.small}>Hand: die ersten vier. Danach folgt die Vorschaukarte, dann die übrigen drei.</Text>
        </Card>

        {!cfg.showOrder && !memorized ? (
          <Button label="Gemerkt, weiter" icon="eye-off-outline" variant="primary" onPress={() => setMemorized(true)} />
        ) : (
          <>
            <Card style={{ gap: 8 }}>
              <Text style={styles.label}>Er spielt nacheinander</Text>
              <View style={styles.row}>
                {task.plays.map((k, i) => (
                  <View key={i} style={styles.playItem}>
                    <Text style={styles.small}>{i + 1}.</Text>
                    <CardTile cardKey={k} size="sm" />
                  </View>
                ))}
              </View>
            </Card>
            <Text style={styles.question}>
              {task.question === 'next' ? 'Welche Karte ist jetzt die Vorschaukarte?' : `Welche ${HAND_SIZE} Karten hat er jetzt auf der Hand?`}
            </Text>
            <View style={[styles.row, { justifyContent: 'center' }]}>
              {options.map((k) => {
                const sel = picked.includes(k);
                const mark = checked ? (expected.includes(k) ? 'richtig' : sel ? 'falsch' : undefined) : sel ? 'gewählt' : undefined;
                return (
                  <CardTile
                    key={k}
                    cardKey={k}
                    size="sm"
                    dimmed={!sel && !checked ? false : !sel && !expected.includes(k)}
                    badge={mark}
                    onPress={() => toggle(k)}
                  />
                );
              })}
            </View>
            {!checked ? (
              <Button label={`Prüfen (${picked.length}/${need})`} icon="checkmark" variant="primary" disabled={picked.length !== need} onPress={check} />
            ) : (
              <Card style={{ gap: 8 }}>
                <View style={styles.row}>
                  <Ionicons name={grade?.correct ? 'checkmark-circle' : 'close-circle'} size={28} color={grade?.correct ? colors.good : colors.bad} />
                  <Text style={[styles.revealTitle, { color: grade?.correct ? colors.good : colors.bad }]}>
                    {grade?.correct ? 'Richtig!' : 'Fast, kein Problem'}
                  </Text>
                </View>
                {!grade?.correct && <Text style={styles.step}>Gesucht: {expected.map((k) => card(k).name).join(', ')}</Text>}
                <Button
                  label={index + 1 < tasks.length ? 'Nächste Aufgabe' : 'Ergebnis speichern'}
                  icon={index + 1 < tasks.length ? 'arrow-forward' : 'checkmark'}
                  variant="primary"
                  onPress={next}
                />
              </Card>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  title: { color: colors.text, fontSize: 16, fontWeight: '800' },
  page: { padding: 16, gap: 14, paddingBottom: 40 },
  hint: { color: colors.muted, fontSize: 13 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  step: { color: colors.text, fontSize: 15 },
  small: { color: colors.muted, fontSize: 12 },
  big: { color: colors.text, fontSize: 20, fontWeight: '900', textAlign: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  playItem: { alignItems: 'center', gap: 4 },
  question: { color: colors.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  revealTitle: { fontSize: 20, fontWeight: '900', flex: 1 },
});
