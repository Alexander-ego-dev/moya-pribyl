import {expect,test} from '@playwright/test';

test('FROST LUXE is opt-in and its charts use only recorded operations',async ({page,context},testInfo)=>{
 await page.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
 await page.goto('./');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const add=async(type:string,amount:string,date:string,category:string)=>{
  await button(type).click();
  const form=page.getByRole('dialog');
  await form.getByLabel('Сумма, ₽',{exact:true}).fill(amount);
  await form.getByLabel('Дата',{exact:true}).fill(date);
  await form.getByRole('combobox',{name:'Категория',exact:true}).selectOption({label:category});
  await button('Сохранить операцию').click();
  await expect(form).toHaveCount(0);
 };
 await expect(page.locator('html')).toHaveAttribute('data-theme','winter');
 await add('Доход','72000','2026-12-20','Дизайн');
 await add('Расход','15000','2026-12-20','Материалы');
 await add('Расход','8500','2026-12-20','Аренда');
 await add('Расход','400','2026-11-20','Материалы');
 await button('Настройки').click();
 await page.getByRole('combobox',{name:'Тема',exact:true}).selectOption('frost');
 await button('Закрыть').click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','frost');
 await expect(page.locator('.brand')).toHaveText('FROST LUXE');
 await expect(page.getByRole('heading',{name:'48 500 ₽',exact:true})).toBeVisible();
 for(const w of [320,390]){
  await page.setViewportSize({width:w,height:820});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(w);
 }
 await page.screenshot({path:testInfo.outputPath('frost-overview.png')});
 await button('Аналитика').click();
 const ice=page.getByRole('region',{name:'Ice Crystal Chart'});
 await expect(ice.getByRole('button',{name:/декабрь 2026: 48.*500/})).toHaveAttribute('aria-pressed','true');
 await ice.getByRole('button',{name:/ноябрь 2026: -400/}).click();
 await expect(ice.getByRole('button',{name:/ноябрь 2026: -400/})).toHaveAttribute('aria-pressed','true');
 await expect(ice.locator('.frost-chart-selection')).toContainText('-400');
 const ring=page.locator('.frost-ring');
 await expect(ring.locator('.frost-ring-value')).toContainText(/23\s500/);
 await page.screenshot({path:testInfo.outputPath('frost-analytics.png'),fullPage:true});
 await expect(ring.locator('.frost-ring-legend button')).toHaveCount(2);
 await ring.getByRole('button',{name:/Материалы/}).click();
 await expect(ring.locator('.frost-ring-value')).toContainText(/15\s000/);
 await expect(ring.locator('.frost-ring-value')).toContainText('Материалы');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 await page.reload();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await context.setOffline(true);
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','frost');
 await expect(page.getByRole('heading',{name:'48 500 ₽',exact:true})).toBeVisible();
 await button('Аналитика').click();
 await expect(ice).toBeVisible();
 await button('Настройки').click();
 await page.getByRole('combobox',{name:'Тема',exact:true}).selectOption('holiday');
 await button('Закрыть').click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','holiday');
 await expect(ice).toHaveCount(0);
});
