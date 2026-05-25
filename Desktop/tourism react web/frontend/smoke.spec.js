import { test } from '@playwright/test'

const routes = [
  '/',
  '/about',
  '/packages',
  '/gallery',
  '/blog',
  '/contact',
  '/booking',
  '/admin/login',
]

for (const route of routes) {
  test(`smoke ${route}`, async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })

    await page.goto(`http://127.0.0.1:5173${route}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2500)
    await page.mouse.wheel(0, 900)
    await page.waitForTimeout(1000)

    if (errors.length) {
      throw new Error(`${route}\n${errors.join('\n')}`)
    }
  })
}
