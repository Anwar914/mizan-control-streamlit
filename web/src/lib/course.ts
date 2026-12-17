// Single source of truth: the same JSON files the Streamlit app reads.
import courseRaw from '../../../course.json?raw'
import termsRaw from '../../../terms.json?raw'

const parse = (s: string) => JSON.parse(s.replace(/^﻿/, ''))

export interface Block { kind: string; text: string }
export interface Lesson { number: number; title: string; blocks: Block[] }
export interface Question { q: string; options: string[]; correct: number; explanation: string }

export const course = parse(courseRaw) as { lessons: Lesson[]; questions: Question[] }
export const terms = parse(termsRaw) as [ar: string, de: string, meaning: string][]

/** Strip the leading emoji from lesson titles. */
export const lessonTitle = (t: string) => t.replace(/^[^\p{L}\p{N}]+/u, '').trim()

export const STAGES: { name: string; lessons: number[] }[] = [
  { name: 'البداية وفكرة التحكم', lessons: [1, 2] },
  { name: 'لغة النمذجة الرياضية', lessons: [3, 4, 5] },
  { name: 'من P إلى PID', lessons: [6, 7] },
  { name: 'من النموذج إلى التطبيق', lessons: [8, 9] },
]

export const toArabicDigits = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])
