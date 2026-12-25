import { expect, test } from '@playwright/test'

async function jouer(page) {
  await page.click('#start')
  for (let i = 0; i < 9 && (await page.locator('.gauge').count()); i++) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await page.waitForTimeout(400)
    await page.locator('.opts button').nth(i % 4).click()
  }
  await expect(page.locator('.res')).toBeVisible()
}

test('une partie va jusqu’au débrief et compte dans les réflexes', async ({ page }) => {
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  await page.goto('/')
  await jouer(page)
  await page.locator('[data-go=stats]').first().click()
  await expect(page.locator('.head')).toContainText('1 client rencontré')
  expect(erreurs).toEqual([])
})

test('une partie en cours reprend après fermeture', async ({ page }) => {
  await page.goto('/')
  await page.click('#start')
  const phrase = await page.locator('.bub').innerText()
  await page.reload()
  await expect(page.locator('.bub')).toHaveText(phrase)
})

test('le jeu fonctionne sans connexion', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.locator('#off')).toHaveText('Prêt à jouer sans connexion.')
  await context.setOffline(true)
  await page.reload()
  await jouer(page)
})
