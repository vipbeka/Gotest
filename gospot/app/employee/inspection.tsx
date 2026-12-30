import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/brand/Icon';
import { Button } from '@/components/Button';
import { Camera } from '@/components/Camera';
import { Chips } from '@/components/Chips';
import { FactRow } from '@/components/FactRow';
import { Field, FieldGroup, Input } from '@/components/Field';
import { IssueTags } from '@/components/IssueTags';
import { PhotoSlot, Strip } from '@/components/PhotoStrip';
import { Refusal } from '@/components/Refusal';
import { Screen } from '@/components/Screen';
import { withJob } from '@/components/withOrder';
import { commonRepairs } from '@/data/seed';
import { money, plateOf } from '@/format';
import { jobs } from '@/status';
import { useOrders } from '@/store/orders';
import { digitsOnly } from '@/text';
import { controlHeight, space } from '@/theme';
import type { Moment, Order } from '@/types';

/** A line as it is being typed. The price stays text until it is sent. */
interface Line {
  key: number;
  label: string;
  amount: string;
  /** When its photo was taken. */
  photo?: Moment;
}

const { title, body, next } = jobs.inspecting;
const quick = commonRepairs.map(({ label }) => label);

/** What the workshop found and what it costs. Sending it hands the decision to the customer. */
function InspectionForm({ order }: { order: Order }) {
  const router = useRouter();
  const move = useOrders((s) => s.move);
  const [lines, setLines] = useState<Line[]>([]);
  const [transport, setTransport] = useState(String(order.transportFee));
  const [check, setCheck] = useState(String(order.inspectionFee));
  const [summary, setSummary] = useState('');
  const [refusal, setRefusal] = useState<string | null>(null);
  const [shooting, setShooting] = useState<Line | null>(null);

  // A line that was added and never filled in is not a mistake worth stopping for.
  const lineItems = lines
    .filter(({ label, amount }) => label.trim() || amount)
    .map(({ label, amount }) => ({ label: label.trim(), amount: Number(amount) }));
  const named = lines.filter(({ label }) => label.trim());
  const total = lineItems.reduce((sum, { amount }) => sum + amount, Number(transport) + Number(check));

  const change = (update: Line[]) => {
    setLines(update);
    setRefusal(null);
  };
  const add = (label = '', amount = '') =>
    change([...lines, { key: (lines[lines.length - 1]?.key ?? 0) + 1, label, amount }]);
  const edit = (key: number, patch: Partial<Line>) =>
    change(lines.map((line) => (line.key === key ? { ...line, ...patch } : line)));

  /** A common repair brings its price and its sentence with it, and takes both away again. */
  const toggle = (name: string) => {
    const { label, amount, finding } = commonRepairs.find((repair) => repair.label === name)!;
    if (lines.some((line) => line.label === label)) {
      change(lines.filter((line) => line.label !== label));
      setSummary(summary.replace(finding, '').replace(/\s+/g, ' ').trim());
    } else {
      add(label, String(amount));
      setSummary(`${summary} ${finding}`.trim());
    }
  };

  const send = () =>
    setRefusal(
      move(order.id, next!.to, {
        inspection: {
          summary: summary.trim(),
          lineItems,
          transportFee: Number(transport),
          inspectionFee: Number(check),
        },
        photos: named.flatMap(({ label, photo }) => (photo ? [{ spot: label.trim(), at: photo }] : [])),
      }),
    );

  return (
    <Screen
      ground="yellow"
      title={title}
      subtitle={body}
      onBack={() => router.dismissTo('/employee/queue')}
      footer={
        <>
          <Refusal reason={refusal} />
          <FactRow title="المجموع" value={money(total)} />
          <Button label={next!.label} sends={lineItems.length > 0 && !!summary.trim()} onPress={send} />
        </>
      }>
      <View style={styles.car}>
        <AppText variant="label">
          {order.vehicle.model}، {plateOf(order.vehicle)}
        </AppText>
        <IssueTags order={order} />
      </View>
      <FieldGroup label="البنود والسعر بالريال">
        <Chips multiple options={quick} selected={lines.map(({ label }) => label)} onPress={toggle} />
        {lines.map(({ key, label, amount }, i) => (
          <FieldGroup key={key}>
            <View style={styles.line}>
              <Input
                accessibilityLabel={`البند ${i + 1}`}
                value={label}
                onChangeText={(text) => edit(key, { label: text })}
                placeholder="اسم البند"
                style={styles.label}
              />
              <Input
                accessibilityLabel={`سعر البند ${i + 1}`}
                value={amount}
                onChangeText={(text) => edit(key, { amount: digitsOnly(text, 5) })}
                placeholder="السعر"
                keyboardType="number-pad"
                style={styles.amount}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`احذف البند ${i + 1}`}
                onPress={() => change(lines.filter((line) => line.key !== key))}
                style={styles.remove}>
                <Icon name="reject" />
              </Pressable>
            </View>
          </FieldGroup>
        ))}
        <Button kind="quiet" label="أضف بند ثاني" onPress={() => add()} />
      </FieldGroup>
      {named.length > 0 && (
        <Strip title="صوّر اللي لقيته">
          {named.map((line) => (
            <PhotoSlot
              key={line.key}
              spot={line.label.trim()}
              taken={!!line.photo}
              onTake={() => setShooting(line)}
            />
          ))}
        </Strip>
      )}
      {shooting && (
        <Camera
          spot={shooting.label.trim()}
          onShoot={() => {
            edit(shooting.key, { photo: Date.now() });
            setShooting(null);
          }}
          onClose={() => setShooting(null)}
        />
      )}
      <FieldGroup label="وش لقيت؟">
        <Input
          accessibilityLabel="وش لقيت؟"
          value={summary}
          onChangeText={(text) => {
            setSummary(text);
            setRefusal(null);
          }}
          placeholder="اكتبها للعميل بكلام واضح"
          multiline
          style={styles.summary}
        />
      </FieldGroup>
      <FieldGroup>
        <View style={styles.fees}>
          <View style={styles.half}>
            <Field
              label="النقل"
              value={transport}
              onChangeText={(text) => setTransport(digitsOnly(text, 4))}
              keyboardType="number-pad"
            />
          </View>
          <View style={styles.half}>
            <Field
              label="الفحص"
              value={check}
              onChangeText={(text) => setCheck(digitsOnly(text, 4))}
              keyboardType="number-pad"
            />
          </View>
        </View>
      </FieldGroup>
    </Screen>
  );
}

export default withJob('inspection', InspectionForm);

const styles = StyleSheet.create({
  car: { gap: 8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { flex: 1, minWidth: 0 },
  amount: { width: 92, textAlign: 'center', paddingHorizontal: 8 },
  remove: { width: 36, height: controlHeight, alignItems: 'center', justifyContent: 'center' },
  summary: { height: 120, paddingTop: 14, paddingBottom: 14, textAlignVertical: 'top' },
  fees: { flexDirection: 'row', gap: space.gap },
  half: { flex: 1 },
});
