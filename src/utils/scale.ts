import { Dimensions, Platform, PixelRatio } from 'react-native';

const { width, height } = Dimensions.get('window');

// Base sizes based on a common device (iPhone 11)
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

// Clamp ratios to reduce extreme differences between devices
const widthRatio = clamp(width / guidelineBaseWidth, 0.9, 1.2);
const heightRatio = clamp(height / guidelineBaseHeight, 0.9, 1.2);

export const scale = (size: number) => widthRatio * size;
export const verticalScale = (size: number) => heightRatio * size;
export const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Normalize font sizes against user font scaling and platform
// Keep a unified factor across platforms to avoid iOS/Android drift
const defaultMsFactor = 0.45;

export const ms = (size: number, factor: number = defaultMsFactor) => {
  const fontScale = PixelRatio.getFontScale();
  const normalized = size / fontScale; // avoid oversized text when user increases system font
  return moderateScale(normalized, factor);
};


