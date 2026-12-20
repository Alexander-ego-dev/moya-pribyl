import { expect,test } from '@playwright/test';

test('белая новогодняя тема включается вручную, не закрывает суммы и не меняет записи',async ({page},testInfo)=>{
 await page.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
 await page.goto('./');
 const root=page.locator('html');
 const header=page.locator('header');
 const calendar=page.getByRole('region',{name:'Календарь прибыли'});
 const summary=page.getByRole('region',{name:'Прибыль и цель месяца'});
 const settings=()=>page.getByRole('button',{name:'Настройки',exact:true}).click();
 const close=()=>page.getByRole('button',{name:'Закрыть',exact:true}).click();
 const theme=page.getByRole('combobox',{name:'Тема',exact:true});

 await expect(root).toHaveAttribute('data-theme','winter');
 await expect(page.locator('.holiday-edition')).toHaveCount(0);

 await page.getByRole('button',{name:'Доход',exact:true}).click();
 await page.getByLabel('Сумма, ₽',{exact:true}).fill('48500');
 await page.getByRole('combobox',{name:'Категория',exact:true}).selectOption({label:'Дизайн'});
 await page.getByRole('button',{name:'Сохранить операцию',exact:true}).click();
 const profit=summary.getByRole('heading',{name:'48 500 ₽',exact:true});
 await expect(profit).toBeVisible();

 await settings();
 await theme.selectOption({label:'Новогодняя'});
 await close();
 await expect(root).toHaveAttribute('data-theme','holiday');
 await expect(page.locator('.holiday-edition')).toHaveText('✦ НОВЫЙ ГОД');
 await expect(root).toHaveCSS('background-color','rgb(255, 255, 255)');
 await expect(profit).toHaveCSS('color','rgb(18, 41, 78)');
 await expect(calendar).toHaveCSS('background-color','rgb(255, 255, 255)');
 await expect(header).toHaveCSS('background-image',/holiday-garland.*\.svg/);
 await expect(summary).toHaveCSS('background-image',/holiday-baubles.*\.svg/);
 for (const viewport of [{width:320,height:780},{width:390,height:844},{width:1440,height:950}]){
  await page.setViewportSize(viewport);
  const geometry=await summary.evaluate(card=>{
   const style=getComputedStyle(card);
   const amount=card.querySelector('.amount')!;
   const reserve=parseFloat(style.getPropertyValue('--holiday-corner-space'));
   const cardRect=card.getBoundingClientRect();
   const amountRect=amount.getBoundingClientRect();
   return {pageWidth:document.documentElement.scrollWidth,innerWidth:window.innerWidth,amountRight:amountRect.right,artLeft:cardRect.right-reserve-6};
  });
  expect(geometry.pageWidth).toBe(geometry.innerWidth);
  expect(geometry.amountRight).toBeLessThan(geometry.artLeft);
  await expect(profit).toBeVisible();
 }

 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:testInfo.outputPath('overview.png')});
 await calendar.scrollIntoViewIfNeeded();
 await calendar.screenshot({path:testInfo.outputPath('calendar.png')});
 await page.reload();
 await expect(root).toHaveAttribute('data-theme','holiday');
 await expect(profit).toBeVisible();

 await page.getByRole('button',{name:'История',exact:true}).click();
 const row=page.locator('.history-row').first();
 await expect(row).toContainText('48 500 ₽');
 await row.click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByRole('dialog').getByText('Дизайн',{exact:true})).toBeVisible();
 await close();
 await settings();
 await theme.selectOption({label:'Светлая'});
 await close();
 await expect(root).toHaveAttribute('data-theme','light');
 await expect(header).toHaveCSS('background-image','none');
 await expect(page.locator('.holiday-edition')).toHaveCount(0);
 await expect(row).toContainText('48 500 ₽');
});
