import { db, type MaterialFormat, type MaterialRecord } from '../db'
import { countWords } from '../learning/material-lesson'

export interface MaterialInput {
  title: string
  fileName?: string
  format: MaterialFormat
  text: string
}

export async function listMaterials(): Promise<MaterialRecord[]> {
  return db.materials.orderBy('updatedAt').reverse().toArray()
}

/** Keeps uploaded material on this device so another lesson can be drafted from it later. */
export async function saveMaterial(input: MaterialInput): Promise<MaterialRecord> {
  const now = new Date().toISOString()
  const text = input.text.trim()
  const record: MaterialRecord = {
    id: `mat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    title: input.title.trim().slice(0, 120) || input.fileName?.trim() || 'Untitled material',
    fileName: input.fileName?.trim() ?? '',
    format: input.format,
    text,
    wordCount: countWords(text),
    createdAt: now,
    updatedAt: now,
  }
  await db.materials.put(record)
  return record
}

export async function deleteMaterial(id: string): Promise<void> {
  await db.materials.delete(id)
}
