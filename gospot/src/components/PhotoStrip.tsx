import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/brand/Icon';
import { CarPhoto } from '@/components/CarPhoto';
import { Ground } from '@/components/Ground';
import { colors, space } from '@/theme';
import type { Photo } from '@/types';

const SIDE = 112;
const THUMB = 64;

/** Tiles in a row that runs to both edges of the screen, so it is clear there is more to see. */
export function Strip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <AppText variant="subtitle">{title}</AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
        contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
    </View>
  );
}

function Frame({ size, children }: { size: number; children: ReactNode }) {
  return (
    <Ground name="white" style={[styles.frame, { width: size, height: size }]}>
      {children}
    </Ground>
  );
}

/** One photo with its name under it. */
function PhotoTile({ spot }: { spot: string }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={spot} style={styles.tile}>
      <Frame size={SIDE}>
        <CarPhoto spot={spot} size={SIDE} />
      </Frame>
      <AppText variant="note" center numberOfLines={1}>
        {spot}
      </AppText>
    </View>
  );
}

/** The place for a photo that is not taken yet, and the photo once it is. */
export function PhotoSlot({ spot, taken, onTake }: { spot: string; taken: boolean; onTake: () => void }) {
  if (taken) return <PhotoTile spot={spot} />;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`صوّر ${spot}`} onPress={onTake} style={styles.tile}>
      <Frame size={SIDE}>
        <Icon name="camera" size={40} />
      </Frame>
      <AppText variant="note" center numberOfLines={1}>
        {spot}
      </AppText>
    </Pressable>
  );
}

/** Small ones without names, to sit beside the words that explain them. */
export function PhotoThumbs({ photos }: { photos: Photo[] }) {
  return (
    <View style={styles.thumbs}>
      {photos.map(({ spot }, i) => (
        <View key={i} accessible accessibilityRole="image" accessibilityLabel={spot}>
          <Frame size={THUMB}>
            <CarPhoto spot={spot} size={THUMB} />
          </Frame>
        </View>
      ))}
    </View>
  );
}

/** The photos of one stage, in the order they were taken. */
export function PhotoStrip({ title, photos }: { title: string; photos: Photo[] }) {
  return (
    <Strip title={title}>
      {photos.map(({ spot }, i) => (
        <PhotoTile key={i} spot={spot} />
      ))}
    </Strip>
  );
}

const styles = StyleSheet.create({
  group: { gap: 10 },
  strip: { marginHorizontal: -space.page },
  content: { gap: 10, paddingHorizontal: space.page },
  tile: { width: SIDE, gap: 6 },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 8 },
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.sandDark,
    overflow: 'hidden',
  },
});
