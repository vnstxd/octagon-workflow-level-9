import { db } from '../../utils/database'
import type { DirectoryEntry } from '../../../shared/types/api'

export async function listCategories() {
  return (await (await db()).query<DirectoryEntry>('SELECT id,name FROM categories ORDER BY id')).rows
}
