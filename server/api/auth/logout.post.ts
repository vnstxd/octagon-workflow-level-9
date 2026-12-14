import { clearWorkflowSession } from '../../domains/auth/session'
export default defineEventHandler(async event => {
  await clearWorkflowSession(event)
  setResponseStatus(event, 204)
})

