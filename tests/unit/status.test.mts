import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canTransition } from '../../shared/utils/status.ts'

test('status transitions follow the request lifecycle', () => {
  assert.equal(canTransition('Новая','В работе'), true)
  assert.equal(canTransition('Новая','Завершена'), false)
  assert.equal(canTransition('В работе','Завершена'), true)
  assert.equal(canTransition('Завершена','В работе'), true)
  assert.equal(canTransition('Завершена','Новая'), false)
})
