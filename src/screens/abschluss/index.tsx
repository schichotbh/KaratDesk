import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { SignaturePad } from '@/components/signature-pad';
import { Stamp } from '@/components/stamp';
import { Txt } from '@/components/txt';
import { formatEuro } from '@/domain/format';
import type { Customer, Payment, Signature } from '@/domain/receipt';
import { nextReceiptNumber, saveReceipt } from '@/state/ledger';
import { usePurchase } from '@/state/purchase';
import { breakpoint, color, font, radius, space, tabular } from '@/theme/tokens';

export function AbschlussScreen() {
  const { positions, totals, setLastReceipt } = usePurchase();
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= breakpoint.wide;

  const [customerOpen, setCustomerOpen] = useState(false);
  const [customer, setCustomer] = useState<Customer>({});
  const [signature, setSignature] = useState<Signature | null>(null);
  const [payKind, setPayKind] = useState<Payment['kind']>('bar');
  const [iban, setIban] = useState('');
  const [holder, setHolder] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k: keyof Customer) => (v: string) => setCustomer((c) => ({ ...c, [k]: v }));
  const transferOk = payKind === 'bar' || (iban.replace(/\s/g, '').length >= 15 && holder.trim().length > 1);
  const missing = !signature ? 'Es fehlt noch die Unterschrift.' : !transferOk ? 'Für die Überweisung IBAN und Kontoinhaber eintragen.' : '';

  const finish = async () => {
    setBusy(true);
    try {
      const receipt = {
        number: await nextReceiptNumber(),
        issuedAt: new Date().toISOString(),
        lines: positions.map((p) => ({ title: p.title, detail: p.detail, offerCents: p.result.offerCents })),
        totalCents: totals.offerCents,
        payment: (payKind === 'bar' ? { kind: 'bar' } : { kind: 'ueberweisung', iban: iban.trim(), holder: holder.trim() }) as Payment,
        customer,
        signature,
      };
      await saveReceipt(receipt);
      setLastReceipt(receipt);
      router.replace('/beleg');
    } finally {
      setBusy(false);
    }
  };

  if (!positions.length) {
    return (
      <View style={[styles.root, styles.center]}>
        <Txt variant="title">Kein offener Ankauf</Txt>
        <Button label="Zur Erfassung" onPress={() => router.replace('/')} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.strip}>
        <Button label="Zurück" kind="onStone" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <View style={{ alignItems: 'flex-end' }}>
          <Txt variant="small" style={{ color: color.inkOnStoneMuted }}>{positions.length === 1 ? '1 Teil' : `${positions.length} Teile`} · Auszahlung</Txt>
          <Txt style={[styles.stripSum, tabular]}>{formatEuro(totals.offerCents)}</Txt>
        </View>
      </View>
      <ScrollView contentContainerStyle={[styles.page, { paddingHorizontal: wide ? space.xxl : space.l }]} keyboardShouldPersistTaps="handled">
        <View style={[styles.cols, !wide && { flexDirection: 'column' }]}>
          <View style={[styles.col, wide && { flex: 1 }]}>
            <Section title="Unterschrift des Kunden">
              <SignaturePad value={signature} onChange={setSignature} />
            </Section>

            <Section title="Auszahlung">
              <View style={styles.stamps} accessibilityRole="radiogroup">
                <Stamp wide minWidth={140} label="Bar" selected={payKind === 'bar'} onPress={() => setPayKind('bar')} />
                <Stamp wide minWidth={140} label="Überweisung" selected={payKind === 'ueberweisung'} onPress={() => setPayKind('ueberweisung')} />
              </View>
              {payKind === 'ueberweisung' ? (
                <View style={styles.fields}>
                  <Field label="IBAN" autoCapitalize="characters" placeholder="AT.. oder DE.." value={iban} onChangeText={setIban} />
                  <Field label="Kontoinhaber" value={holder} onChangeText={setHolder} />
                </View>
              ) : null}
            </Section>
          </View>

          <View style={[styles.col, wide && { flex: 1 }]}>
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <View style={{ flexShrink: 1 }}>
                  <Txt variant="heading">Angaben zum Verkäufer</Txt>
                  <Txt variant="small" tone="inkMuted">Freiwillig. Erscheinen auf dem Beleg und im Ankaufsbuch.</Txt>
                </View>
                {!customerOpen ? <Button label="Erfassen" kind="secondary" onPress={() => setCustomerOpen(true)} /> : null}
              </View>
              {customerOpen ? (
                <View style={{ gap: space.m }}>
                  <Field label="Name" value={customer.name ?? ''} onChangeText={set('name')} autoFocus />
                  <Field label="Anschrift" value={customer.address ?? ''} onChangeText={set('address')} />
                  <View style={styles.fields}>
                    <Field label="Geburtsdatum" placeholder="TT.MM.JJJJ" value={customer.birthDate ?? ''} onChangeText={set('birthDate')} />
                    <Field label="Ausweisnummer" autoCapitalize="characters" value={customer.idNumber ?? ''} onChangeText={set('idNumber')} />
                  </View>
                  <View style={styles.fields}>
                    <Field label="Ausweis gültig bis" placeholder="MM.JJJJ" value={customer.idValidUntil ?? ''} onChangeText={set('idValidUntil')} />
                    <Field label="E-Mail für den Beleg" inputMode="email" autoCapitalize="none" value={customer.email ?? ''} onChangeText={set('email')} />
                  </View>
                </View>
              ) : null}
            </View>

            <View style={styles.card}>
              {positions.map((p) => (
                <View key={p.id} style={styles.line}>
                  <Txt variant="bodyStrong" style={{ flex: 1 }}>{p.title} <Txt tone="inkMuted">· {p.detail}</Txt></Txt>
                  <Txt variant="bodyStrong" style={tabular}>{formatEuro(p.result.offerCents)}</Txt>
                </View>
              ))}
              <Button label={busy ? 'Wird gespeichert …' : 'Ankauf abschließen'} size="l" disabled={!!missing || busy} onPress={finish} />
              {missing ? <Txt variant="small" tone="warn">{missing}</Txt> : null}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space.m }}>
      <Txt variant="title">{title}</Txt>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.paper },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.l },
  strip: { backgroundColor: color.stone, paddingHorizontal: space.xl, paddingVertical: space.m, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stripSum: { fontFamily: font.bold, fontSize: 26, lineHeight: 30, color: color.inkOnStone },
  page: { paddingVertical: space.xl, paddingBottom: space.xxxl },
  cols: { flexDirection: 'row', gap: space.xxl, alignItems: 'flex-start' },
  col: { width: '100%', gap: space.xxl, flexShrink: 1 },
  stamps: { flexDirection: 'row', gap: space.s },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  card: { backgroundColor: color.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: color.line, padding: space.xl, gap: space.l },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.m },
  line: { flexDirection: 'row', gap: space.m, paddingBottom: space.s, borderBottomWidth: 1, borderBottomColor: color.line },
});
