import { expect } from '@playwright/test'

const prepared = new WeakSet()
// Isolated fixtures only: never use a real administrator password/token in CI.
export async function signInForTest(page) {
  if (!prepared.has(page)) {
    prepared.add(page)
    await page.route('**/api/**', async route => {
      const request = route.request()
      if (new URL(request.url()).pathname.endsWith('/auth/login')) {
        return route.fulfill({ json: { accessToken: 'isolated-test-token', tokenType: 'Bearer', expiresIn: 900 } })
      }
      if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) expect(request.headers().authorization).toBe('Bearer isolated-test-token')
      return route.fallback()
    })
  }
  if (new URL(page.url()).pathname.startsWith('/management/')) {
    await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
    await page.getByLabel('Administrator password').fill('isolated-fixture-password')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
  }
}
