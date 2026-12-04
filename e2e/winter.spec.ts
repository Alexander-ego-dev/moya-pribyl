import {test,expect} from '@playwright/test';
test('зимний календарь, записи после перезапуска и экспорт PNG',async({page},testInfo)=>{
 await page.goto('./');
 await expect(page.locator('html')).toHaveAttribute('data-theme','winter');
 for(const [kind,amount,category] of [['Доход','12000','Татуировки'],['Расход','2000','Материалы']]){
  await page.getByRole('button',{name:kind,exact:true}).click();
  await page.getByLabel('Сумма, ₽',{exact:true}).fill(amount);
  await page.getByRole('combobox',{name:'Категория',exact:true}).selectOption({label:category});
  await page.getByRole('button',{name:'Сохранить операцию'}).click();
 }
 const calendar=page.getByRole('region',{name:'Календарь прибыли'});
 const day=calendar.getByRole('button',{name:/прибыль 10 000/});
 await expect(day).toHaveCount(1);await day.click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByRole('dialog').getByText('+12 000 ₽',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Закрыть',exact:true}).click();
 const downloadEvent=page.waitForEvent('download');
 await page.getByRole('button',{name:'Сохранить итог картинкой'}).click();
 const download=await downloadEvent;expect(download.suggestedFilename()).toMatch(/moya-pribyl-\d{4}-\d{2}\.png/);
 await download.saveAs(testInfo.outputPath('winter-month.png'));
 await page.reload();await expect(calendar.getByRole('button',{name:/прибыль 10 000/})).toHaveCount(1);
 await page.screenshot({path:testInfo.outputPath('winter-overview.png'),fullPage:true});
 await page.setViewportSize({width:320,height:568});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
 await page.screenshot({path:testInfo.outputPath('winter-320.png'),fullPage:true});
});
