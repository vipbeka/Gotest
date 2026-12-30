import { useRouter } from 'expo-router';

import { Message } from '@/components/Message';

export default function NotFound() {
  const router = useRouter();
  return (
    <Message
      title="ما لقينا هالصفحة"
      body="يمكن الرابط قديم. ارجع للبداية وكمّل من هناك."
      action="رجّعني للبداية"
      onAction={() => router.replace('/')}
    />
  );
}
