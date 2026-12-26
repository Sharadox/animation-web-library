"use client";
import { motion, useTransform } from "motion/react";
import type { ScrollWordProperties } from "@sharadox/animation-web-library/scroll-word/word/type";

/**
 * One word that brightens when scroll progress reaches its place in the sentence. The sentence is spread over
 * `count - 1 + span` words' worth of progress, so the last word is fully lit when progress reaches 1. With a
 * `variable`, the word's progress (0 to 1) goes to that CSS custom property instead of its opacity.
 */
export function ScrollWord({ word, index, count, progress, opacity, span, variable }: ScrollWordProperties) {
  const length = count - 1 + span;
  const value = useTransform(progress, [index / length, (index + span) / length], variable ? [0, 1] : [...opacity]);
  return <motion.span style={variable ? { [variable]: value } : { opacity: value }}>{word} </motion.span>;
}
