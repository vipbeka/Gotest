import { useGlobalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { Ground } from '@/components/Ground';
import { employees } from '@/data/seed';
import { BAR, useEdges } from '@/edges';
import { useMyOrders } from '@/store/mine';
import { isOpen, useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import { radius } from '@/theme';
import type { Order } from '@/types';

const HEIGHT = 36;

const lastMove = ({ events }: Order) => events[events.length - 1]!.at;

/** Whoever is on the other end of the order on screen, or else of the open one that moved last. */
function useOtherEnd(): string {
  const { order: onScreen } = useGlobalSearchParams<{ order?: string }>();
  const { role, customerId, employeeId } = useSession();
  const orders = useOrders((s) => s.orders);
  const mine = useMyOrders();
  const inHand =
    mine.find(({ id }) => id === onScreen) ??
    mine.filter(isOpen).sort((a, b) => lastMove(b) - lastMove(a))[0];

  if (role === 'employee') return inHand?.customerId ?? customerId;
  if (!inHand) return employeeId;
  if (inHand.employeeId) return inHand.employeeId;
  // Nobody has taken it yet, so it goes to someone who can.
  const isFree = (id: string) => !orders.some((order) => order.employeeId === id && isOpen(order));
  return isFree(employeeId) ? employeeId : (employees.find(({ id }) => isFree(id))?.id ?? employeeId);
}

/**
 * Plays the other side of the same order without signing out. Only there while developing. A long press
 * offers to put the whole demo back to its first minute.
 */
export function DemoSwitch() {
  const { top } = useEdges();
  const { role, splashDone, signIn, restart: restartSession } = useSession();
  const restartOrders = useOrders((s) => s.restart);
  const otherEnd = useOtherEnd();
  const [asking, setAsking] = useState(false);
  if (!role || !splashDone) return null;

  // Black is the customer and yellow is the employee, as in the two app icons (p.19).
  const other = role === 'customer' ? 'employee' : 'customer';
  const close = () => setAsking(false);

  return (
    <>
      <View style={[styles.place, { top: top + (BAR - HEIGHT) / 2 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityHint="اضغط مطوّل عشان ترجع التجربة لبدايتها"
          hitSlop={8}
          onPress={() => signIn(other, otherEnd)}
          onLongPress={() => setAsking(true)}>
          <Ground name={other === 'employee' ? 'yellow' : 'asphalt'} style={styles.pill}>
            <AppText variant="note">{other === 'employee' ? 'بدّل للموظف' : 'بدّل للعميل'}</AppText>
          </Ground>
        </Pressable>
      </View>
      {asking && (
        <Dialog title="نرجع للبداية؟" onClose={close}>
          <AppText>كل الطلبات ترجع مثل أول مرة، وتختار عميل ولا موظف من جديد.</AppText>
          <Button
            label="إيه، من البداية"
            onPress={() => {
              close();
              restartOrders();
              restartSession();
            }}
          />
          <Button kind="quiet" label="لا، خلّها" onPress={close} />
        </Dialog>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  // In the middle of the top bar, between the button and the logo, where every screen is empty.
  place: { position: 'absolute', start: 0, end: 0, alignItems: 'center', pointerEvents: 'box-none' },
  pill: { height: HEIGHT, justifyContent: 'center', paddingHorizontal: 16, borderRadius: radius.button },
});
