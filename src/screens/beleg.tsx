import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { Button } from '@/components/button';
import { Txt } from '@/components/txt';
import { COMPANY } from '@/constants/company';
import { formatEuro } from '@/domain/format';
import { receiptHtml } from '@/domain/receipt';
import { usePurchase } from '@/state/purchase';
import { color, font, radius, space, tabular } from '@/theme/tokens';

export function BelegScreen() {
  const { lastReceipt: r, startNew } = usePurchase();
  const [error, setError] = useState('');

  if (!r) {
    return (
      <View style={[styles.root, { gap: space.l }]}>
        <Txt variant="title">Kein Beleg geöffnet</Txt>
        <Button label="Zur Erfassung" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const pdf = async () => {
    setError('');
    const html = receiptHtml(r, COMPANY);
    try {
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Ankaufsbeleg ${r.number}`, UTI: 'com.adobe.pdf' });
      }
    } catch {
      setError('Das PDF konnte nicht erstellt werden. Bitte noch einmal versuchen.');
    }
  };

  const paid = r.payment.kind === 'bar' ? 'Bar auszahlen' : `Überweisung an ${r.payment.holder}`;

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <View style={styles.streak} />
        <Txt variant="small" tone="inkMuted">Ankauf abgeschlossen</Txt>
        <Txt style={styles.number}>{r.number}</Txt>
        <View style={styles.pay}>
          <Txt variant="bodyStrong">{paid}</Txt>
          <Txt style={[styles.sum, tabular]}>{formatEuro(r.totalCents)}</Txt>
        </View>
        <Txt tone="inkMuted">
          Der Beleg ist im Ankaufsbuch gespeichert.{r.customer.email ? ` Senden Sie ihn als PDF an ${r.customer.email}.` : ''}
        </Txt>
        <View style={styles.actions}>
          <Button label={Platform.OS === 'web' ? 'Beleg drucken oder als PDF speichern' : 'Beleg als PDF teilen'} kind="secondary" onPress={pdf} />
          <Button label="Neuer Ankauf" onPress={() => { startNew(); router.replace('/'); }} />
        </View>
        {error ? <Txt variant="small" tone="warn">{error}</Txt> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center', padding: space.l },
  card: { width: '100%', maxWidth: 560, backgroundColor: color.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: color.line, padding: space.xxl, gap: space.m },
  streak: { width: 44, height: 5, borderRadius: 3, backgroundColor: color.streak, transform: [{ skewX: '-20deg' }], marginBottom: space.s },
  number: { fontFamily: font.bold, fontSize: 30, lineHeight: 36, color: color.ink, letterSpacing: -0.3 },
  pay: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: space.m, paddingVertical: space.m, borderTopWidth: 1, borderBottomWidth: 1, borderColor: color.line },
  sum: { fontFamily: font.black, fontSize: 40, lineHeight: 44, color: color.ink },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m, marginTop: space.s },
});
