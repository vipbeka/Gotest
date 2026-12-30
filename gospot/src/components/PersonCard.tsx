import { useState } from 'react';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DemoNote } from '@/components/DemoNote';
import { Dialog } from '@/components/Dialog';
import { RowCard } from '@/components/RowCard';
import type { Person } from '@/types';

/**
 * Whoever is on the other side of the order. The call button never dials: the sample numbers could
 * belong to someone.
 */
export function PersonCard({ person, note }: { person: Person; note: string }) {
  const [calling, setCalling] = useState(false);
  const hangUp = () => setCalling(false);
  return (
    <>
      <RowCard
        icon="account"
        title={person.name}
        note={note}
        action="اتصل"
        button
        onPress={() => setCalling(true)}
      />
      {calling && (
        <Dialog title={person.name} onClose={hangUp}>
          <AppText>{person.phone}</AppText>
          <DemoNote>ما يطلع اتصال حقيقي.</DemoNote>
          <Button label="تمام" onPress={hangUp} />
        </Dialog>
      )}
    </>
  );
}
