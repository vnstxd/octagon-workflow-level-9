import { db } from '../../utils/database'
import type { DirectoryEntry } from '../../../shared/types/api'

export async function listUsers() {
  return (await (await db()).query<DirectoryEntry>("SELECT id,name FROM workflow_users WHERE active AND role='Agent' ORDER BY name")).rows
}
