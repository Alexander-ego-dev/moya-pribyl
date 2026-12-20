import {readFile} from 'node:fs/promises';
import {test,expect,devices} from '@playwright/test';
test('достижения, сливовая тема и данные после перезагрузки', async ({ page, context }, testInfo) => {
 await page.goto('./');
 await page.getByRole('button', { name: 'Настройки', exact: true }).click();
 await page.getByRole('combobox', { name: 'Тема', exact: true }).selectOption('plum');
 await expect(page.locator('html')).toHaveAttribute('data-theme', 'plum');
 await expect(page.getByText(/^M&M · \d+\.\d+\.\d+$/)).toBeVisible();
 await expect(page.getByText('Обновление без удаления', { exact: true })).toBeVisible();
 await page.getByRole('button', { name: 'Закрыть', exact: true }).click();
 await expect(page.getByRole('region', { name: 'Прибыль и цель месяца' })).toBeVisible();
 await page.getByRole('button', { name: /Открыть достижения/ }).click();
 await expect(page.locator('.achievement-item')).toHaveCount(4);
 await expect(page.getByText('Получено', { exact: true })).toHaveCount(0);
 await page.getByRole('button', { name: 'Закрыть', exact: true }).click();
 await page.getByRole('button', { name: 'Изменить цель месяца' }).click();
 await page.getByLabel('Сумма, ₽', { exact: true }).fill('10000');
 await page.getByRole('button', { name: 'Сохранить цель' }).click();
 await page.getByRole('button', { name: 'Доход', exact: true }).click();
 await page.getByLabel('Сумма, ₽', { exact: true }).fill('20000');
 await page.getByRole('combobox', { name: 'Категория', exact: true }).selectOption({ label: 'Татуировки' });
 await page.getByRole('button', { name: 'Сохранить операцию' }).click();
 await page.getByRole('button', { name: /Открыть достижения: получено 4 из 4/ }).click();
 await expect(page.getByText('Получено', { exact: true })).toHaveCount(4);
 await expect(page.getByRole('heading', { name: 'Ультра Буся', exact: true })).toBeVisible();
 await expect(page.locator('.sheet')).toHaveCSS('opacity', '1');
 await page.screenshot({ path: testInfo.outputPath('halloween-achievements.png') });
 await page.getByRole('button', { name: 'Закрыть', exact: true }).click();
 await page.evaluate(async () => { await navigator.serviceWorker.ready; });
 await page.reload();
 await expect(page.getByRole('heading', { name: '20 000 ₽' })).toBeVisible();
 await expect(page.locator('html')).toHaveAttribute('data-theme', 'plum');
 await page.screenshot({ path: testInfo.outputPath('halloween-home.png'), fullPage: true });
 await page.locator('.badge-strip').screenshot({ path: testInfo.outputPath('busya-badges.png') });
 await page.setViewportSize({ width: 320, height: 568 });
 expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
 await page.getByRole('button', { name: /Открыть достижения: получено 4 из 4/ }).click();
 expect(await page.evaluate(() => document.querySelector('dialog')!.scrollWidth)).toBeLessThanOrEqual(320);
 await page.getByRole('button', { name: 'Закрыть', exact: true }).click();
 await context.setOffline(true);
 await page.reload();
 await expect(page.getByRole('heading', { name: '20 000 ₽' })).toBeVisible();
 await page.getByRole('button', { name: /Открыть достижения: получено 4 из 4/ }).click();
 await expect(page.getByText('Получено', { exact: true })).toHaveCount(4);
});
test('маленький экран, категории и архив',async({page})=>{await page.setViewportSize({width:320,height:568});await page.goto('./');await page.getByRole('button',{name:'Настройки',exact:true}).click();await page.getByLabel('Новая категория').fill('Консультация');await page.getByRole('button',{name:'Добавить категорию'}).click();await expect(page.getByText('Консультация',{exact:true})).toBeVisible();await page.locator('.category-row').filter({hasText:'Консультация'}).getByRole('button',{name:'В архив',exact:true}).click();await expect(page.getByText('Консультация · архив',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Закрыть',exact:true}).click();await page.getByRole('button',{name:'Доход',exact:true}).click();await expect(page.locator('select[name=category] option').filter({hasText:'Консультация'})).toHaveCount(0);await page.getByRole('button',{name:'Закрыть',exact:true}).click();await page.getByRole('button',{name:'История',exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);});
test('операции, цель, редактирование, удаление и перезапуск',async({page},testInfo)=>{
 await page.goto('./');await expect(page.getByRole('heading',{name:'Обзор',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Доход',exact:true}).click();await page.getByLabel('Сумма, ₽',{exact:true}).fill('12000,50');await page.getByRole('combobox',{name:'Категория',exact:true}).selectOption({label:'Татуировки'});await page.getByLabel('Комментарий').fill('Сеанс');await page.getByRole('button',{name:'Сохранить операцию'}).click();await expect(page.getByRole('heading',{name:'12 000,50 ₽'})).toBeVisible();
 await page.getByRole('button',{name:'Расход',exact:true}).click();await page.getByLabel('Сумма, ₽',{exact:true}).fill('2000,25');await page.getByRole('combobox',{name:'Категория',exact:true}).selectOption({label:'Материалы'});await page.getByRole('button',{name:'Сохранить операцию'}).click();await expect(page.getByRole('heading',{name:'10 000,25 ₽'})).toBeVisible();
 await page.getByRole('button',{name:'Изменить цель месяца'}).click();await page.getByLabel('Сумма, ₽',{exact:true}).fill('20000');await page.getByRole('button',{name:'Сохранить цель'}).click();expect(Number(await page.getByRole('progressbar').getAttribute('aria-valuenow'))).toBeCloseTo(50.00125);
 await page.reload();await expect(page.getByRole('heading',{name:'10 000,25 ₽'})).toBeVisible();await page.screenshot({path:testInfo.outputPath('home-mobile.png'),fullPage:true});
 await page.getByRole('button',{name:'История',exact:true}).click();await expect(page.getByRole('heading',{name:'История',exact:true})).toBeVisible();await page.locator('.history-row').click();await page.getByRole('button',{name:/^Татуировки/}).click();await page.getByLabel('Сумма, ₽',{exact:true}).fill('15000');await page.getByRole('button',{name:'Сохранить операцию'}).click();
 await page.getByRole('button',{name:'Главная',exact:true}).click();await expect(page.getByRole('heading',{name:'12 999,75 ₽'})).toBeVisible();await page.getByRole('button',{name:/Материалы/}).click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Удалить операцию'}).click();await expect(page.getByRole('heading',{name:'15 000 ₽'})).toBeVisible();
 await page.getByRole('button',{name:'Аналитика',exact:true}).click();await expect(page.getByRole('heading',{name:'Ритм месяца'})).toBeVisible();await expect(page.locator('body')).toHaveJSProperty('scrollWidth',390);
});
test('экспорт, подтверждение импорта и тема',async({page})=>{await page.goto('./');await page.getByRole('button',{name:'Настройки',exact:true}).click();await page.getByRole('combobox',{name:'Тема',exact:true}).selectOption('dark');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');const wait=page.waitForEvent('download');await page.getByRole('button',{name:'Сохранить JSON'}).click();const file=await wait;expect(file.suggestedFilename()).toMatch(/\.json$/);const backup={version:1,exportedAt:new Date().toISOString(),categories:[{id:'c',name:'Работа',type:'income',archived:false}],operations:[{id:'o',date:new Date().toLocaleDateString('sv-SE'),type:'income',amountKopecks:770000,categoryId:'c',comment:'Импорт',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}],goals:[]};await page.getByLabel('Восстановить JSON').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await expect(page.getByText('Все текущие данные будут заменены.')).toBeVisible();await page.getByRole('button',{name:'Подтвердить замену данных'}).click();await expect(page.getByRole('heading',{name:'7 700 ₽'})).toBeVisible();await page.reload();await expect(page.getByRole('heading',{name:'7 700 ₽'})).toBeVisible();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');});
test('PWA работает после отключения сети',async({page,context})=>{await page.goto('./');await page.getByRole('button',{name:'Аналитика',exact:true}).click();await expect(page.getByRole('heading',{name:'Ритм месяца'})).toBeVisible();await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();await expect(page.getByRole('heading',{name:'Обзор',exact:true})).toBeVisible();await context.setOffline(true);await page.reload();await expect(page.getByRole('heading',{name:'Обзор',exact:true})).toBeVisible();await page.getByRole('button',{name:'Аналитика',exact:true}).click();await expect(page.getByRole('heading',{name:'Ритм месяца'})).toBeVisible();});

test('скачанная копия восстанавливается в отдельном профиле и читается офлайн', async ({page, browser, baseURL}) => {
  // Hosted WebKit reached the verified offline summary at 59 seconds; the final History check needs headroom.
  test.setTimeout(90_000);
  const overview = (p: typeof page) => p.getByRole('region', {name:'Прибыль и цель месяца'});
  const close = (p: typeof page) => p.getByRole('button', {name:'Закрыть',exact:true}).click();
  const settings = (p: typeof page) => p.getByRole('button', {name:'Настройки',exact:true}).click();
  async function add(p: typeof page, kind: 'Доход' | 'Расход', amount: string, category: string) {
    await p.getByRole('button', {name:kind,exact:true}).click();
    await p.getByLabel('Сумма, ₽', {exact:true}).fill(amount);
    await p.getByRole('combobox', {name:'Категория',exact:true}).selectOption({label:category});
    await p.getByRole('button', {name:'Сохранить операцию',exact:true}).click();
    await expect(p.locator('dialog')).toHaveCount(0);
  }

  await page.goto('./');
  await add(page, 'Доход', '9000,25', 'Татуировки');
  await add(page, 'Расход', '1000,25', 'Материалы');
  await expect(overview(page).getByRole('heading', {name:'8 000 ₽'})).toBeVisible();
  await page.getByRole('button', {name:'Изменить цель месяца'}).click();
  await page.getByLabel('Сумма, ₽', {exact:true}).fill('16000');
  await page.getByRole('button', {name:'Сохранить цель'}).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow','50');

  await settings(page);
  const event = page.waitForEvent('download');
  await page.getByRole('button', {name:'Сохранить JSON',exact:true}).click();
  const download = await event;
  const path = await download.path();
  if (!path) throw new Error('Выгруженный файл недоступен');
  const bytes = await readFile(path);
  const backup = JSON.parse(bytes.toString('utf8'));
  expect(backup.operations).toHaveLength(2);
  expect(backup.goals).toHaveLength(1);

  const {viewport, userAgent, deviceScaleFactor, isMobile, hasTouch} = devices['iPhone 13'];
  const other = await browser.newContext({baseURL, timezoneId:'UTC', viewport, userAgent, deviceScaleFactor, isMobile, hasTouch});
  let offline = false;
  try {
    const restored = await other.newPage();
    await restored.goto('./');
    await add(restored, 'Доход', '500', 'Татуировки');
    await expect(overview(restored).getByRole('heading', {name:'500 ₽'})).toBeVisible();
    const choose = (buffer: Buffer) => restored.getByLabel('Восстановить JSON').setInputFiles({
      name:'test-backup.json',mimeType:'application/json',buffer,
    });

    await test.step('Отклонить повреждённую копию', async () => {
      await settings(restored);
      await choose(Buffer.from('{"version":1,"operations":[]}'));
      await expect(restored.getByRole('alert')).toBeVisible();
      await expect(restored.getByRole('button', {name:'Подтвердить замену данных'})).toHaveCount(0);
      await close(restored);
      await expect(overview(restored).getByRole('heading', {name:'500 ₽'})).toBeVisible();

    });
    await test.step('Отменить замену существующих данных', async () => {
      await settings(restored);
      await choose(bytes);
      await expect(restored.getByText('Все текущие данные будут заменены.')).toBeVisible();
      await restored.getByRole('button', {name:'Отмена',exact:true}).click();
      await close(restored);
      await expect(overview(restored).getByRole('heading', {name:'500 ₽'})).toBeVisible();

    });
    await test.step('Восстановить скачанный файл', async () => {
      await settings(restored);
      await choose(bytes);
      await restored.getByRole('button', {name:'Подтвердить замену данных'}).click();
      await expect(overview(restored).getByRole('heading', {name:'8 000 ₽'})).toBeVisible();
      await expect(restored.getByRole('progressbar')).toHaveAttribute('aria-valuenow','50');
    });
    await test.step('Прочитать восстановленные данные без сети', async () => {
      await expect.poll(() => restored.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated');
      await restored.reload();
      await expect.poll(() => restored.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
      await other.setOffline(true);
      offline = true;
      await restored.reload();
      await expect(overview(restored).getByRole('heading', {name:'8 000 ₽'})).toBeVisible();
      await expect(restored.getByRole('progressbar')).toHaveAttribute('aria-valuenow','50');
      await restored.getByRole('button', {name:'История',exact:true}).click();
      await expect(restored.locator('.history-row')).toBeVisible();
      await restored.locator('.history-row').click();
      await expect(restored.getByRole('button', {name:/^Татуировки/})).toBeVisible();
      await expect(restored.getByRole('button', {name:/^Материалы/})).toBeVisible();
    });
  } finally {
    try {
      if (offline) await other.setOffline(false);
    } finally {
      await other.close();
    }
  }
});
