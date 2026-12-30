import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { Ground } from '@/components/Ground';
import { PickupMap } from '@/components/PickupMap';
import { Refusal } from '@/components/Refusal';
import { TopPill } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { fees, issues, places } from '@/data/seed';
import { BAR, useEdges } from '@/edges';
import { money, plateOf } from '@/format';
import { useCustomer, useMyOrders } from '@/store/mine';
import { isOpen, useOrders } from '@/store/orders';
import { radius, space } from '@/theme';
import type { IssueTag, Place, Vehicle } from '@/types';

const tags = issues.map(({ label }) => label);
const UNSURE: IssueTag = 'ما أدري';

/** ما أدري stands alone. Naming anything else replaces it. */
function toggle(chosen: IssueTag[], tag: IssueTag): IssueTag[] {
  if (chosen.includes(tag)) return chosen.filter((other) => other !== tag);
  return tag === UNSURE ? [tag] : [...chosen.filter((other) => other !== UNSURE), tag];
}

interface CarChoiceProps {
  car: Vehicle;
  checked: boolean;
  busy: boolean;
  onPress: () => void;
}

function CarChoice({ car, checked, busy, onPress }: CarChoiceProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={styles.cell}>
      <Ground name={checked ? 'yellow' : 'white'} style={[styles.car, busy && styles.busy]}>
        <AppText variant="label">{car.model}</AppText>
        <AppText variant="note">{busy ? 'لها طلب مفتوح' : plateOf(car)}</AppText>
      </Ground>
    </Pressable>
  );
}

/** The map stays in place while the questions scroll, so dragging the dot never scrolls the page. */
export default function RequestPickup() {
  const router = useRouter();
  const { top, bottom } = useEdges();
  const { height } = useWindowDimensions();
  const { vehicles } = useCustomer();
  const open = useMyOrders().filter(isOpen);
  const request = useOrders((s) => s.request);
  const isBusy = (car: Vehicle) => open.some((order) => order.vehicle.id === car.id);

  const [pickup, setPickup] = useState<Place>(places[0]);
  const [issueTags, setIssueTags] = useState<IssueTag[]>([]);
  const [carId, setCarId] = useState(() => (vehicles.find((car) => !isBusy(car)) ?? vehicles[0]!).id);
  const [needsFlatbed, setNeedsFlatbed] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);

  const mapHeight = Math.round(height * 0.36);
  const fee = (needsFlatbed ? fees.flatbed : fees.transport) + fees.inspection;

  const send = () => {
    const vehicle = vehicles.find(({ id }) => id === carId)!;
    const refused = request({ vehicle, pickup, needsFlatbed, issueTags });
    if (refused) {
      setRefusal(refused);
      return;
    }
    const { id } = useOrders.getState().orders[0]!;
    router.replace({ pathname: '/customer/tracking', params: { order: id } });
  };

  return (
    <Ground name="asphalt" style={styles.fill}>
      <StatusBar style="light" />
      <PickupMap
        place={pickup}
        onMove={setPickup}
        height={mapHeight}
        covered={{ top: top + BAR, bottom: radius.sheet }}
      />
      <View style={[styles.back, { top }]}>
        <TopPill label="رجوع" onPress={() => router.dismissTo('/customer/home')} />
      </View>
      <Ground name="sand" style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
          <View>
            <AppText variant="note">نستلمها من هنا، واسحب النقطة لو مكانك غير</AppText>
            <AppText variant="label" accessibilityLiveRegion="polite">
              {pickup.address}
            </AppText>
          </View>
          <View style={styles.group}>
            <AppText variant="title" accessibilityRole="header">
              وش فيها سيارتك؟
            </AppText>
            <Chips
              multiple
              options={tags}
              selected={issueTags}
              onPress={(tag) => {
                setIssueTags(toggle(issueTags, tag));
                setRefusal(null);
              }}
            />
          </View>
          <View style={styles.cars} accessibilityRole="radiogroup">
            {vehicles.map((car) => (
              <CarChoice
                key={car.id}
                car={car}
                checked={car.id === carId}
                busy={isBusy(car)}
                onPress={() => setCarId(car.id)}
              />
            ))}
          </View>
          <View style={styles.drives}>
            <AppText variant="subtitle">تمشي؟</AppText>
            <Segmented
              options={['تمشي', 'أبي سطحة']}
              selected={needsFlatbed ? 'أبي سطحة' : 'تمشي'}
              onSelect={(answer) => setNeedsFlatbed(answer === 'أبي سطحة')}
            />
          </View>
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: bottom }]}>
          <Refusal reason={refusal} />
          <AppText variant="note">
            النقل والفحص {money(fee)}، وما نصلّح شي إلا بموافقتك.
          </AppText>
          {/* With nothing chosen there is nothing to send, so the reason shows at once. */}
          <Button label="تعالوا خذوها" sends={issueTags.length > 0} onPress={send} />
        </View>
      </Ground>
    </Ground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  back: { position: 'absolute', start: space.page },
  sheet: {
    flex: 1,
    marginTop: -radius.sheet,
    borderTopStartRadius: radius.sheet,
    borderTopEndRadius: radius.sheet,
    overflow: 'hidden',
  },
  form: { paddingHorizontal: space.page, paddingTop: 22, paddingBottom: 16, gap: 22 },
  group: { gap: 12 },
  cars: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexGrow: 1, flexBasis: '40%' },
  car: { minHeight: 64, justifyContent: 'center', paddingHorizontal: 18, borderRadius: radius.card },
  busy: { opacity: 0.5 },
  drives: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footer: { paddingHorizontal: space.page, paddingTop: 10, gap: 10 },
});
