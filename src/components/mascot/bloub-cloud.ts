/**
 * Cloud shape definitions, expressions, and configuration for the Bloub Cloud Mascot.
 * Based on the 'nuage' shape and facial expressions from jeremy-prt/bloub.
 */

import {
  HeadGaze,
  normalizeProfile,
  unionOfCirclesProfile,
} from "./bloub-math";

export const RAYON = 100;
export const DEMI_VIEWBOX = 158;

/** The 5 circular lobes defining the authentic 'nuage' (cloud) shape from bloub */
export const CLOUD_CIRCLES = [
  { x: -0.44, y: 0.2, r: 0.54 },
  { x: 0.46, y: 0.2, r: 0.5 },
  { x: 0.02, y: 0.3, r: 0.6 },
  { x: -0.24, y: -0.3, r: 0.48 },
  { x: 0.3, y: -0.24, r: 0.44 },
];

/** 64 normalized radial samples for the cloud contour */
export const CLOUD_RADII: number[] = normalizeProfile(
  unionOfCirclesProfile(CLOUD_CIRCLES),
  1.02
);

export interface MascotEyeConfig {
  w: number;
  h: number;
  open: number;
  tilt?: number;
}

export interface MascotExpressionConfig {
  id: "idle" | "happy" | "wink" | "thinking" | "talking" | "surprised";
  gaze: HeadGaze;
  split: number;
  eyes: [MascotEyeConfig, MascotEyeConfig];
}

export const MASCOT_EXPRESSIONS: Record<
  MascotExpressionConfig["id"],
  MascotExpressionConfig
> = {
  idle: {
    id: "idle",
    gaze: { yaw: 0, pitch: 8, roll: -3 },
    split: 15.46,
    eyes: [
      { w: 0.186, h: 0.412, open: 1, tilt: 0 },
      { w: 0.186, h: 0.412, open: 1, tilt: 0 },
    ],
  },
  happy: {
    id: "happy",
    gaze: { yaw: 0, pitch: 12, roll: 0 },
    split: 17.0,
    eyes: [
      { w: 0.28, h: 0.18, open: 1, tilt: 14 },
      { w: 0.28, h: 0.18, open: 1, tilt: -14 },
    ],
  },
  wink: {
    id: "wink",
    gaze: { yaw: -6, pitch: 7, roll: 5 },
    split: 16.2,
    eyes: [
      { w: 0.22, h: 0.44, open: 1, tilt: 0 },
      { w: 0.42, h: 0.09, open: 1, tilt: 0 },
    ],
  },
  thinking: {
    id: "thinking",
    gaze: { yaw: -14, pitch: 22, roll: -7 },
    split: 16.5,
    eyes: [
      { w: 0.19, h: 0.38, open: 1, tilt: -6 },
      { w: 0.19, h: 0.38, open: 1, tilt: 6 },
    ],
  },
  talking: {
    id: "talking",
    gaze: { yaw: 0, pitch: 6, roll: 0 },
    split: 15.6,
    eyes: [
      { w: 0.21, h: 0.42, open: 1, tilt: 0 },
      { w: 0.21, h: 0.42, open: 1, tilt: 0 },
    ],
  },
  surprised: {
    id: "surprised",
    gaze: { yaw: 0, pitch: -2, roll: 0 },
    split: 18.5,
    eyes: [
      { w: 0.36, h: 0.45, open: 1, tilt: 0 },
      { w: 0.36, h: 0.45, open: 1, tilt: 0 },
    ],
  },
};

/**
 * Natural center offset for the cloud shape so the eyes comfortably align
 * with the cloud silhouette without clipping.
 */
export const CLOUD_EYE_OFFSET = { x: 0, y: -0.04 };
