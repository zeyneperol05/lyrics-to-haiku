import { test, expect } from '@playwright/test';

const demo = 'http://127.0.0.1:39171/';
const local = 'http://127.0.0.1:39170/';

for (const width of [320,390,1280]) {
  test('sample navigation at width ' + width, async ({page,context}) => {
    await page.setViewportSize({width,height:width===1280 ? 900 : 844});
    const requests: string[] = [];
    await page.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith(demo) && !url.endsWith('/ready')) return route.continue();
      requests.push(url);
      return route.abort();
    });
    await context.grantPermissions(['clipboard-write','clipboard-read']);
    await page.goto(demo);
    await expect(page.locator('#search')).toBeHidden();
    await page.getByText('Türkçe').click();
    await expect(page.locator('#poem')).toContainText('Son trende');
    await page.getByText('Copy poem').click();
    await expect(page.getByText('Copied ✓')).toBeVisible();
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('Son trende');
    await page.getByRole('button',{name:'Play melody'}).click();
    await page.getByRole('button',{name:'Stop melody'}).click();
    await page.locator('nav button').nth(1).click();
    await page.getByText('Italiano').click();
    await expect(page.locator('#poem')).toContainText('Sale sulle mani');
    await page.locator('nav button').nth(2).click();
    await expect(page.locator('#languages')).toBeHidden();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(requests).toEqual([]);
    if (process.env.PREVIEW && width !== 320) {
      await page.locator('nav button').first().click();
      await page.screenshot({path:width===1280?'../sample.png':'../mobile.png',fullPage:true});
    }
  });
}

test('local mode explains the missing key', async ({page}) => {
  await page.goto(local);
  await page.getByText('Search songs').click();
  await page.getByLabel('Artist').fill('Example');
  await page.getByLabel('Song title').fill('Rain');
  await page.getByText('Generate haiku').click();
  await expect(page.locator('#notice')).toContainText('OPENAI_API_KEY');
});

test('local mode displays the poem even when the preview fails', async ({page}) => {
  await page.route('**/ready',r=>r.fulfill({json:{ready:true}}));
  await page.route('https://api.lyrics.ovh/**',r=>r.fulfill({json:{lyrics:'rain'}}));
  await page.route('https://itunes.apple.com/**',r=>r.abort());
  await page.route('**/generate-haiku',r=>r.fulfill({json:{
    haiku_english:'rain',haiku_original:'yağmur',emotions:{calm:.6}
  }}));
  await page.goto(local);
  await page.getByText('Search songs').click();
  await page.getByLabel('Artist').fill('Example');
  await page.getByLabel('Song title').fill('Rain');
  await page.getByText('Generate haiku').click();
  await expect(page.locator('#poem')).toHaveText('rain');
  await page.getByText('Original').click();
  await expect(page.locator('#poem')).toHaveText('yağmur');
  await expect(page.locator('#play')).toBeHidden();
});
