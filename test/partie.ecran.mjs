import { expect, test } from '@playwright/test'

async function jouer(page) {
  await page.click('#start')
  for (let i = 0; i < 11 && (await page.locator('.gauge').count()); i++) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await page.waitForTimeout(400)
    await page.locator('.opts button').nth(i % 4).click()
  }
  await expect(page.locator('.res')).toBeVisible()
}

test('une partie va jusqu’au débrief et compte dans les réflexes', async ({ page }) => {
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  await page.goto('/jeu.html')
  await jouer(page)
  await page.locator('[data-go=stats]').first().click()
  await expect(page.locator('.head')).toContainText('1 client rencontré')
  expect(erreurs).toEqual([])
})

test('une partie en cours reprend après fermeture', async ({ page }) => {
  await page.goto('/jeu.html')
  await page.click('#start')
  const phrase = await page.locator('.bub').innerText()
  await page.reload()
  await expect(page.locator('.bub')).toHaveText(phrase)
})

test('le jeu fonctionne sans connexion', async ({ page, context }) => {
  await page.goto('/jeu.html')
  await expect(page.locator('#off')).toHaveText('Prêt à jouer sans connexion.')
  await context.setOffline(true)
  await page.reload()
  await jouer(page)
})

test('les quatre réponses tiennent à l’écran d’un iPhone dans Safari', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto('/jeu.html')
  let vus = 0, visibles = 0
  for (let partie = 0; partie < 6; partie++) {
    await page.click('#start')
    await page.waitForTimeout(400)
    for (let i = 0; i < 2 && (await page.locator('.gauge').count()); i++) {
      vus++
      const bas = await page.locator('.opts button').last().evaluate((b) => b.getBoundingClientRect().bottom)
      if (bas <= 664) visibles++
      await page.locator('.opts button').first().click()
      await page.waitForTimeout(400)
    }
    await page.evaluate(() => document.querySelector('[data-go=home]').click())
  }
  expect(visibles / vus).toBeGreaterThanOrEqual(0.9)
})

test('le bilan s’accorde avec une cliente', async ({ page }) => {
  await page.goto('/jeu.html')
  await page.evaluate(() => {
    const g = ENGINE.newGame({ level: 'ouvert', force: ['commission', 0, 'presse'], precise: true, event: null }, () => 0.1)
    g.f = 1; g.name = 'Mme Roux'
    while (!g.over) ENGINE.play(g, g.opts.findIndex((o) => o.x === 'pression') < 0 ? 0 : g.opts.findIndex((o) => o.x === 'pression'), () => 0.1)
    localStorage.setItem('face-au-client.v1', JSON.stringify({ cur: g, view: 'end' }))
  })
  await page.reload()
  await expect(page.locator('body')).toContainText('Elle compare avec une agence en ligne')
  await expect(page.locator('body')).toContainText('Caractère pressé :')
  await expect(page.locator('body')).toContainText('Elle disait :')
})

test('un client raté revient quelques parties plus tard', async ({ page }) => {
  await page.goto('/jeu.html')
  await page.evaluate(() => {
    const who = { o: 'cher', r: 1, c: 'bavard', f: 1, name: 'Mme Roux', age: 50, look: 3, what: 'visite une maison', due: 4, miss: 1 }
    localStorage.setItem('face-au-client.v1', JSON.stringify({ side: 'a', count: 4, redo: [who] }))
  })
  await page.reload()
  await expect(page.locator('body')).toContainText('1 client pas encore convaincu va revenir')
  await page.click('#start')
  await expect(page.locator('.top')).toContainText('Mme Roux, 50 ans')
  await expect(page.locator('body')).toContainText('Elle te redonne une chance')
})
