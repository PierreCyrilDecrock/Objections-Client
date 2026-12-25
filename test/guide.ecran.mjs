import { expect, test } from '@playwright/test'

test('on trouve une objection avec les mots du client', async ({ page }) => {
  await page.goto('/')
  await page.fill('#q', 'on va reflechir')
  await expect(page.locator('#rows a').first()).toContainText('On va réfléchir')
  await page.fill('#q', 'votre commission me paraît énorme')
  await expect(page.locator('#rows a').first()).toContainText('Votre commission')
  await page.fill('#q', 'xyzabc')
  await expect(page.locator('#rows')).toContainText('Aucune objection')
})

test('chaque fiche s’ouvre sans déborder ni laisser de texte manquant', async ({ page }) => {
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  await page.goto('/')
  const ids = await page.locator('#rows a').evaluateAll((l) => l.map((a) => a.hash))
  await page.click('[data-side=a]')
  ids.push(...(await page.locator('#rows a').evaluateAll((l) => l.map((a) => a.hash))))
  expect(ids.length).toBe(33)
  for (const id of [...ids, '#methode']) {
    await page.evaluate((h) => { location.hash = h }, id)
    await expect(page.locator(id === '#methode' ? '#jeu' : '#note')).toBeVisible()
    await page.locator('details').evaluateAll((l) => l.forEach((d) => { d.open = true }))
    expect(await page.locator('body').innerText()).not.toMatch(/undefined|null|\((e|Il|il)\)/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  }
  expect(erreurs).toEqual([])
})

test('le retour garde la place dans la liste', async ({ page }) => {
  await page.goto('/')
  await page.locator('#rows a[href="#discret"]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(100)
  const avant = await page.evaluate(() => scrollY)
  expect(avant).toBeGreaterThan(300)
  await page.click('#rows a[href="#discret"]')
  await expect(page.locator('h1')).toContainText('Je ne veux pas que ça se sache')
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.click('#back')
  await expect(page.locator('#rows a[href="#discret"]')).toBeInViewport()
  expect(Math.abs((await page.evaluate(() => scrollY)) - avant)).toBeLessThan(5)
})

test('la note reste après fermeture, sans toucher aux scores du jeu', async ({ page }) => {
  await page.goto('/#prix')
  await page.evaluate(() => localStorage.setItem('face-au-client.v1', '{"count":4}'))
  await page.fill('#note', 'Ma phrase <b>à moi</b>')
  await page.reload()
  await expect(page.locator('#note')).toHaveValue('Ma phrase <b>à moi</b>')
  expect(await page.evaluate(() => localStorage.getItem('face-au-client.v1'))).toBe('{"count":4}')
})

test('le guide et le jeu s’ouvrent sans connexion', async ({ page, context }) => {
  await page.goto('/#methode')
  await expect(page.locator('#off')).toHaveText('Prêt à être utilisé sans connexion.')
  await context.setOffline(true)
  await page.goto('/#travaux')
  await page.reload()
  await expect(page.locator('h1')).toContainText('Il y a trop de travaux')
  await page.goto('/jeu.html')
  await expect(page.locator('#start')).toBeVisible()
})
