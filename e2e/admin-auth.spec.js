import { expect, test } from '@playwright/test'
import { signInForTest } from './admin-auth-helper'

test('login gates connected administration; logout and reload clear memory without affecting public boards', async ({ page }, testInfo) => {
  await page.route('**/api/airports', route => route.fulfill({ json: [] }))
  await page.goto('/management/airports')
  await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Add airport', exact: true })).toHaveCount(0)
  await page.setViewportSize({ width: 320, height: 900 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const screenshot = testInfo.outputPath('admin-login-320.png')
  await page.screenshot({ path: screenshot, fullPage: true })
  await testInfo.attach('admin-login-320', { path: screenshot, contentType: 'image/png' })
  await signInForTest(page)
  await expect(page.getByRole('heading', { name: 'Manage airports' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
  await signInForTest(page)
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
  await page.getByRole('link', { name: 'Arrivals', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Arrivals', exact: true })).toBeVisible()
})

test('invalid credentials and an empty unauthorized response allow sign-in retry', async ({ page }) => {
  let failure = true
  await page.route('**/api/auth/login', route => failure ? route.fulfill({ status: 401 }) : route.fulfill({ json: { accessToken: 'isolated-token', tokenType: 'Bearer', expiresIn: 900 } }))
  await page.route('**/api/airports', route => route.fulfill({ status: 401 }))
  await page.goto('/management/airports')
  await page.getByLabel('Administrator password').fill('wrong-fixture-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Invalid administrator credentials.')
  await expect(page.getByLabel('Administrator password')).toHaveValue('')
  failure = false
  await page.getByLabel('Administrator password').fill('isolated-fixture-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
})
