/**
 * The GoSpot brand book v1.0 in code. Page numbers point at 01 Guidelines/GoSpot Brand Guidelines.pdf.
 */
import type { TextStyle } from 'react-native';

/** The four brand colours (p.11), then the supporting values from 05 Colors/gospot-tokens.json. */
export const colors = {
  asphalt: '#16191D',
  yellow: '#FFC21A',
  sand: '#F3EDE2',
  coral: '#EE6238',

  white: '#FFFFFF',
  road: '#2C333B',
  sandDark: '#DDD3C1',
} as const;

export interface GroundColors {
  fill: string;
  /** Text, icon strokes and the logo. */
  ink: string;
  /** Second line under a title. */
  softInk: string;
  /** The dot in the logo and in every icon. */
  dot: string;
  /** Thin rules between rows. */
  line: string;
}

/**
 * Colour pairs come from the ground, never from the screen. That keeps the pairs the book forbids
 * (p.12: white on coral, yellow on white) and a hidden dot on yellow (p.10) from ever being written.
 */
export const grounds = {
  asphalt: { fill: colors.asphalt, ink: colors.white, softInk: '#D9D5CC', dot: colors.yellow, line: colors.road },
  sand: { fill: colors.sand, ink: colors.asphalt, softInk: colors.asphalt, dot: colors.yellow, line: colors.sandDark },
  white: { fill: colors.white, ink: colors.asphalt, softInk: colors.asphalt, dot: colors.yellow, line: colors.sandDark },
  yellow: { fill: colors.yellow, ink: colors.asphalt, softInk: colors.asphalt, dot: colors.white, line: colors.asphalt },
  coral: { fill: colors.coral, ink: colors.asphalt, softInk: colors.asphalt, dot: colors.yellow, line: colors.asphalt },
} as const satisfies Record<string, GroundColors>;

export type GroundName = keyof typeof grounds;

/** One family, four weights (p.13). The weight lives in the family name, so never set fontWeight. */
export const fonts = {
  regular: 'Rubik_400Regular',
  medium: 'Rubik_500Medium',
  bold: 'Rubik_700Bold',
  extraBold: 'Rubik_800ExtraBold',
} as const;

/**
 * Always right aligned (p.14). `start` is the one value that lands on the right in Text and in
 * TextInput on both platforms: under forced RTL, `right` flips to the left in Text.
 */
const start = { textAlign: 'start' } as const satisfies TextStyle;

/** Weights and line heights from p.14; sizes measured from 11 App Screens. Nothing goes under 14. */
export const type = {
  hero: { ...start, fontFamily: fonts.extraBold, fontSize: 33, lineHeight: 40 },
  title: { ...start, fontFamily: fonts.extraBold, fontSize: 29, lineHeight: 35 },
  subtitle: { ...start, fontFamily: fonts.bold, fontSize: 19, lineHeight: 26 },
  body: { ...start, fontFamily: fonts.regular, fontSize: 17, lineHeight: 27 },
  button: { ...start, fontFamily: fonts.extraBold, fontSize: 19, lineHeight: 26 },
  label: { ...start, fontFamily: fonts.bold, fontSize: 16, lineHeight: 22 },
  note: { ...start, fontFamily: fonts.medium, fontSize: 14, lineHeight: 21 },
} as const satisfies Record<string, TextStyle>;

export type TypeName = keyof typeof type;

export const radius = { card: 20, sheet: 34, button: 999 } as const;

export const space = { page: 24, gap: 12 } as const;

/** Main button height in the book's screens. Fields match it. */
export const controlHeight = 60;

/** Placeholder text on white, at 4.9:1. */
export const placeholderColor = '#6F7073';
