import { expect,test } from '@playwright/test'

test('keyboard can reach and submit the login form', async ({ page }) => {
  await page.goto('/login')
  const email = page.getByLabel('Почта')
  await expect(email).toBeEnabled()
  for (let index=0; index<8 && !(await email.evaluate(element => element === document.activeElement)); index++) await page.keyboard.press('Tab')
  await expect(email).toBeFocused()
  await page.keyboard.type('operator@example.test')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Пароль')).toBeFocused()
  await page.keyboard.type('Workflow-local-2026')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button',{name:'Войти'})).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/dashboard$/)
})
