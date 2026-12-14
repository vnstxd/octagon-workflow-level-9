import { db } from '../../utils/database'
import type { DirectoryEntry } from '../../../shared/types/api'

export async function listCustomers() {
  return (await (await db()).query<DirectoryEntry>('SELECT id,name FROM customers ORDER BY id')).rows
}
