import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { ScaleReadout } from '@/components/scale-readout';
import { Stamp } from '@/components/stamp';
import { Txt } from '@/components/txt';
import { formatEuro, formatGrams, formatNumber2, parseDecimal } from '@/domain/format';
import { ALLOYS, CATEGORIES, COINS, DEFAULT_ALLOY, type CategoryId } from '@/domain/metals';
import { pricePosition, type PositionInput } from '@/domain/pricing';
import { useScale } from '@/scale/use-scale';
import { usePurchase } from '@/state/purchase';
import { color, radius, space, tabular, type as t } from '@/theme/tokens';

const OTHER = -1;
const METAL_NAME = { gold: 'Gold', silber: 'Silber', platin: 'Platin' } as const;

export function PositionForm({ compact }: { compact: boolean }) {
  const { spot, add } = usePurchase();
  const scale = useScale();

  const [cat, setCat] = useState<CategoryId>('gold');
  const [alloy, setAlloy] = useState<number>(585);
  const [customFineness, setCustomFineness] = useState('');
  const [weight, setWeight] = useState('');
  const [deduction, setDeduction] = useState('');
  const [coin, setCoin] = useState(COINS[0].id);
  const [count, setCount] = useState('1');
  const [label, setLabel] = useState('');
  const [fixed, setFixed] = useState('');
  const [discount, setDiscount] = useState('18');

  const category = CATEGORIES.find((c) => c.id === cat)!;
  const isMetal = cat === 'gold' || cat === 'silber' || cat === 'platin';

  useEffect(() => {
    setDiscount(String(category.defaultDiscount));
    if (isMetal) setAlloy(DEFAULT_ALLOY[cat]);
  }, [cat]); // eslint-disable-line react-hooks/exhaustive-deps

  const fineness = alloy === OTHER ? parseDecimal(customFineness) : alloy;
  const disc = parseDecimal(discount);

  let input: PositionInput;
  let title: string;
  let detail: string;
  if (isMetal) {
    const g = parseDecimal(weight);
    const d = parseDecimal(deduction);
    input = { kind: 'metal', metal: category.metal!, grossGrams: g, deductionGrams: Number.isFinite(d) ? d : 0, finenessPermille: fineness, discountPercent: disc };
    title = `${METAL_NAME[cat]} ${Number.isFinite(fineness) ? Math.round(fineness) : '–'}`;
    detail = Number.isFinite(d) && d > 0 ? `${formatGrams(g)} abzgl. ${formatGrams(d)}` : formatGrams(Number.isFinite(g) ? g : 0);
  } else if (cat === 'muenze') {
    const c = COINS.find((x) => x.id === coin)!;
    const n = parseDecimal(count);
    input = { kind: 'coin', metal: c.metal, fineGramsEach: c.fineGrams, count: n, discountPercent: disc };
    title = c.label;
    detail = `${Number.isFinite(n) ? Math.floor(n) : 0} Stück`;
  } else {
    input = { kind: 'fixed', priceEuro: parseDecimal(fixed) };
    title = label.trim() || 'Sonstiges';
    detail = 'Pauschalpreis';
  }
  const preview = pricePosition(input, spot);
  const canAdd = preview.offerCents > 0;

  const submit = () => {
    add({ title, detail, input, metal: input.kind === 'fixed' ? null : input.metal });
    setWeight(''); setDeduction(''); setCount('1'); setLabel(''); setFixed('');
  };

  return (
    <View style={styles.wrap}>
      {isMetal ? (
        <ScaleReadout
          compact={compact}
          state={scale.state}
          demo={scale.demo}
          hardwareSupported={scale.hardwareSupported}
          onConnect={scale.connect}
          onConnectDemo={scale.connectDemo}
          onTare={() => void scale.tare()}
          onTake={(g) => setWeight(formatNumber2(g))}
        />
      ) : null}

      <Group title="Was wird angekauft?">
        <View style={styles.stamps} accessibilityRole="radiogroup">
          {CATEGORIES.map((c) => <Stamp key={c.id} wide label={c.label} selected={c.id === cat} onPress={() => setCat(c.id)} />)}
        </View>
      </Group>

      {isMetal ? (
        <>
          <Group title="Feingehalt">
            <View style={styles.stamps} accessibilityRole="radiogroup">
              {ALLOYS[cat].map((a) => <Stamp key={a} label={String(a)} selected={alloy === a} onPress={() => setAlloy(a)} />)}
              <Stamp wide label="Anderer" selected={alloy === OTHER} onPress={() => setAlloy(OTHER)} />
            </View>
            {alloy === OTHER ? (
              <Field label="Eigener Feingehalt" suffix="‰" width={200} inputMode="numeric" placeholder="583" value={customFineness} onChangeText={setCustomFineness} hint="Wie gestempelt oder nach Prüfung" autoFocus />
            ) : null}
          </Group>
          {compact ? (
            <>
              <Field label="Gewicht" suffix="g" inputMode="decimal" placeholder="0,00" value={weight} onChangeText={setWeight} />
              <View style={styles.fields}>
                <Field label="Abzug Steine" suffix="g" inputMode="decimal" placeholder="0,00" value={deduction} onChangeText={setDeduction} />
                <Field label="Abschlag" suffix="%" inputMode="decimal" value={discount} onChangeText={setDiscount} />
              </View>
            </>
          ) : (
            <View style={styles.fields}>
              <Field label="Gewicht" suffix="g" inputMode="decimal" placeholder="0,00" value={weight} onChangeText={setWeight} />
              <Field label="Abzug Steine, Feder" suffix="g" inputMode="decimal" placeholder="0,00" value={deduction} onChangeText={setDeduction} />
              <Field label="Abschlag" suffix="%" width={150} inputMode="decimal" value={discount} onChangeText={setDiscount} />
            </View>
          )}
        </>
      ) : null}

      {cat === 'muenze' ? (
        <>
          <Group title="Münze oder Barren">
            <View style={styles.stamps} accessibilityRole="radiogroup">
              {COINS.map((c) => <Stamp key={c.id} wide label={c.label} selected={c.id === coin} onPress={() => setCoin(c.id)} />)}
            </View>
          </Group>
          <View style={styles.fields}>
            <Field label="Stück" inputMode="numeric" width={140} value={count} onChangeText={setCount} />
            <Field label="Abschlag" suffix="%" width={150} inputMode="decimal" value={discount} onChangeText={setDiscount} />
          </View>
        </>
      ) : null}

      {cat === 'frei' ? (
        <View style={styles.fields}>
          <Field label="Bezeichnung" placeholder="z. B. Herrenuhr, Stahl" value={label} onChangeText={setLabel} />
          <Field label="Ankaufspreis" suffix="€" width={200} inputMode="decimal" value={fixed} onChangeText={setFixed} />
        </View>
      ) : null}

      <View style={styles.offer}>
        <View style={{ flexShrink: 1, gap: 2 }}>
          <Txt variant="label" tone="inkMuted">Angebot für dieses Teil</Txt>
          <Txt style={[t.display, tabular, { color: color.ink }]}>{formatEuro(preview.offerCents)}</Txt>
          {input.kind !== 'fixed' ? (
            <Txt variant="small" tone="goldText">
              Schmelzwert {formatEuro(preview.meltValueCents)}, {formatGrams(preview.fineGrams)} fein. Nur für dich sichtbar.
            </Txt>
          ) : null}
        </View>
        <Button label="Teil hinzufügen" size="l" disabled={!canAdd} onPress={submit} />
      </View>
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space.s }}>
      <Txt variant="heading">{title}</Txt>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xl },
  stamps: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  offer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.l, backgroundColor: color.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: color.line, padding: space.xl },
});
