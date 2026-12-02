// @vitest-environment node
import type { VocabularyItem } from '@/lib/workbook-schema';

function item(word: string, definition: string): VocabularyItem {
  return { word, definition, thai_definition: 'not-a-clue-marker' };
}

function defOfLength(n: number): string {
  const alpha = 'abcdefghijklmnopqrstuvwxyz';
  let out = '';
  for (let i = 0; i < n; i += 1) {
    out += alpha[i % 26];
  }
  return out;
}

const VOCAB_8: VocabularyItem[] = [
  item('orbit', 'A curved path of an object around a star'),
  item('ROCKET', 'A vehicle that carries people into space'),
  item('Telescope', 'A tube with lenses for viewing far objects'),
  item('asteroid', 'A small rocky body that orbits the sun'),
  item('Planet', 'A large body that moves around a star'),
  item('comet', 'An icy body with a bright tail'),
  item('Star', 'A hot ball of gas that gives off light'),
  item('STONE', 'A small piece of rock from the ground'),
];

const VOCAB_15: VocabularyItem[] = [
  ...VOCAB_8,
  item('Moon', 'A round body that orbits a planet'),
  item('GALAXY', 'A large group of stars and gas'),
  item('Solar', 'Relating to the sun and its system'),
  item('LIGHT', 'Brightness that lets us see things'),
  item('Earth', 'The planet where people live'),
  item('COSMOS', 'The universe seen as an ordered whole'),
  item('Gravity', 'A force that pulls objects together'),
];

function hostile(): VocabularyItem[] {
  const dc = String.fromCharCode(0x00dc);
  const sharpS = String.fromCharCode(0x00df);
  const emoji = String.fromCodePoint(0x1f600);
  return [
    item('', 'empty word definition'),
    item('   ', 'blank word definition'),
    item('ice cream', 'frozen sweet treat definition'),
    item('well-known', 'famous person definition'),
    item("don't", 'contraction definition'),
    item('abc123', 'mixed alphanumeric definition'),
    item('a', 'single letter definition'),
    item('<script>', 'markup tag definition'),
    item(dc + 'ber', 'capitalized transport definition'),
    item('stra' + sharpS + 'e', 'street word definition'),
    item(emoji, 'pictograph definition'),
    item('  star  ', 'first star definition'),
    item('Star', 'second star definition'),
    item('STAR', 'third star definition'),
    item('planet', 'hostile planet definition'),
    item('moon', 'hostile moon definition'),
  ];
}

function vocab500(): VocabularyItem[] {
  const out: VocabularyItem[] = [];
  for (let i = 0; i < 500; i += 1) {
    const a = String.fromCharCode(97 + (Math.floor(i / (26 * 26)) % 26));
    const b = String.fromCharCode(97 + (Math.floor(i / 26) % 26));
    const c = String.fromCharCode(97 + (i % 26));
    out.push(item(a + b + c, 'bulk definition number ' + String(i)));
  }
  return out;
}

export { VOCAB_8, VOCAB_15, defOfLength, hostile, vocab500, item };
