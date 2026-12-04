/** Elixier-Trade-Quiz: positiv, neutral oder negativ, und um wie viel? Ohne Zeitdruck, mit kurzer Erklärung. */

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CardTile } from '../components/CardTile';
import { Button, Card } from '../components/ui';
import { card } from '../data/cards';
import { createRng, randomSeed } from '../lib/random';
import { createTradeTask, explainTrade, gradeTrade, TRADE_KIND_LABEL, TradeKind } from '../lib/trade';
import { hapticResult } from '../platform/haptics';
import { useStore } from '../state/store';
import { colors } from '../theme/colors';

const KINDS: TradeKind[] = ['positive', 'neutral', 'negative'];
const AMOUNTS = [1, 2, 3, 4, 5, 6, 7];

export default function TradeScreen() {
  const { settings } = useStore();
  const [rng] = useState(() => createRng(randomSeed()));
  const [task, setTask] = useState(() => createTradeTask(rng));
  const [kind, setKind] = useState<TradeKind | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [right, setRight] = useState(0);
  const [played, setPlayed] = useState(0);

  const ready = kind !== null && (kind === 'neutral' || amount !== null);
  const grade = checked && kind ? gradeTrade(task, kind, amount ?? 0) : null;

  const check = () => {
    if (!kind) return;
    const g = gradeTrade(task, kind, amount ?? 0);
    setChecked(true);
    setPlayed((n) => n + 1);
    if (g.correct) setRight((n) => n + 1);
    if (settings.haptics) hapticResult(g.correct);
  };

  const next = () => {
    setTask(createTradeTask(rng));
    setKind(null);
    setAmount(null);
    setChecked(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Trade-Quiz beenden" hitSlop={12}>
          <Ionicons name="close" size={28} color={colors.muted} />
        </Pressable>
        <Text style={styles.title}>Elixier-Trade-Quiz</Text>
        <Text style={styles.small}>
          {right}/{played}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.hint}>Kein Zeitdruck. Rechne: Kosten des Gegners minus deine Kosten.</Text>

        <Card style={{ gap: 12 }}>
          <View style={styles.scene}>
            <View style={styles.side}>
              <Text style={styles.label}>Gegner spielt</Text>
              <CardTile cardKey={task.opponent} size="sm" />
              <Text style={styles.cost}>{task.opponentCost} Elixier</Text>
            </View>
            <Ionicons name="swap-horizontal" size={28} color={colors.muted} />
            <View style={styles.side}>
              <Text style={styles.label}>Du konterst mit</Text>
              <CardTile cardKey={task.counter} size="sm" />
              <Text style={styles.cost}>{task.counterCost} Elixier</Text>
            </View>
          </View>
        </Card>

        <Text style={styles.question}>Wie ist der Trade für dich?</Text>
        <View style={[styles.row, { justifyContent: 'center' }]}>
          {KINDS.map((k) => (
            <Button
              key={k}
              label={TRADE_KIND_LABEL[k]}
              variant={kind === k ? 'primary' : undefined}
              disabled={checked}
              onPress={() => setKind(k)}
            />
          ))}
        </View>

        {kind && kind !== 'neutral' && (
          <>
            <Text style={styles.question}>Um wie viel Elixier?</Text>
            <View style={[styles.row, { justifyContent: 'center' }]}>
              {AMOUNTS.map((n) => (
                <Button key={n} label={String(n)} variant={amount === n ? 'primary' : undefined} disabled={checked} onPress={() => setAmount(n)} />
              ))}
            </View>
          </>
        )}

        {!checked ? (
          <Button label="Prüfen" icon="checkmark" variant="primary" disabled={!ready} onPress={check} />
        ) : (
          <Card style={{ gap: 8 }}>
            <View style={styles.row}>
              <Ionicons name={grade?.correct ? 'checkmark-circle' : 'close-circle'} size={28} color={grade?.correct ? colors.good : colors.bad} />
              <Text style={[styles.revealTitle, { color: grade?.correct ? colors.good : colors.bad }]}>
                {grade?.correct ? 'Richtig!' : 'Fast, kein Problem'}
              </Text>
            </View>
            <Text style={styles.step}>
              {card(task.opponent).name} gegen {card(task.counter).name}.
            </Text>
            <Text style={styles.step}>{explainTrade(task)}</Text>
            <Button label="Nächste Szene" icon="arrow-forward" variant="primary" onPress={next} />
          </Card>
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
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, textAlign: 'center' },
  step: { color: colors.text, fontSize: 15 },
  small: { color: colors.muted, fontSize: 12, minWidth: 28, textAlign: 'right' },
  cost: { color: colors.text, fontSize: 15, fontWeight: '800' },
  scene: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  side: { alignItems: 'center', gap: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  question: { color: colors.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  revealTitle: { fontSize: 20, fontWeight: '900', flex: 1 },
});
