import { Message } from '@/components/Message';
import { useOrders } from '@/store/orders';
import { useSession } from '@/store/session';

/** Stands in until phase 3. It shows that the gate opened the right side and kept what was typed. */
export default function CustomerHome() {
  const { customerId, signOut } = useSession();
  const customer = useOrders((s) => s.customers.find(({ id }) => id === customerId)!);
  const { model, year, color, plate } = customer.vehicles[0]!;
  return (
    <Message
      title={`هلا ${customer.name.split(' ')[0]}`}
      body={`دخلت كعميل، وسيارتك ${model} ${year}، ${color}، لوحتها ${plate}.\n\nالرئيسية تجي في المرحلة 3.`}
      action="خروج"
      onAction={signOut}
    />
  );
}
