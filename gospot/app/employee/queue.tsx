import { Message } from '@/components/Message';
import { useSession } from '@/store/session';

/** Stands in until phase 4. It shows that the gate opened the right side. */
export default function EmployeeQueue() {
  const signOut = useSession((s) => s.signOut);
  return (
    <Message
      title="حياك الله"
      body={'دخلت كموظف.\n\nقائمة الطلبات تجي في المرحلة 4.'}
      action="خروج"
      onAction={signOut}
    />
  );
}
