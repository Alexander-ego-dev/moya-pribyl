import {expect,test,type Page} from '@playwright/test';

const sourceDate='2026-07-04';
const today='2026-07-14';
const sourceComment='Оригинал: расход на материалы';

async function seed(page:Page){
 await page.clock.setFixedTime(new Date(today+'T12:00:00Z'));
 await page.goto('./');
 await page.getByRole('button',{name:'Расход',exact:true}).click();
 await page.getByLabel('Сумма, ₽',{exact:true}).fill('3400,25');
 await page.getByLabel('Дата',{exact:true}).fill(sourceDate);
 await page.getByRole('combobox',{name:'Категория',exact:true}).selectOption({label:'Материалы'});
 await page.getByLabel('Комментарий').fill(sourceComment);
 await page.getByRole('button',{name:'Сохранить операцию',exact:true}).click();
 await page.getByRole('button',{name:'История',exact:true}).click();
}

const day=(page:Page,date:string)=>page.locator('.history-row').filter({has:page.getByText(date,{exact:true})});
const repeat=(page:Page)=>page.getByRole('button',{name:/^Повторить операцию: Материалы/});
const close=(page:Page)=>page.getByRole('button',{name:'Закрыть',exact:true});

test('из истории открывается новый черновик с сегодняшней датой; сохранение не переписывает оригинал',async({page})=>{
 await seed(page);
 await day(page,'04.07').click();
 await expect(page.getByRole('heading',{name:'04.07.2026',exact:true})).toBeVisible();
 await repeat(page).click();
 const form=page.getByRole('dialog');
 await expect(form.getByRole('heading',{name:'Повторить операцию',exact:true})).toBeVisible();
 await expect(form.getByRole('combobox',{name:'Тип операции',exact:true})).toHaveValue('expense');
 await expect(form.getByRole('combobox',{name:'Категория',exact:true})).toHaveValue('expense-0');
 await expect(form.getByLabel('Сумма, ₽',{exact:true})).toHaveValue('3400.25');
 await expect(form.getByLabel('Дата',{exact:true})).toHaveValue(today);
 await expect(form.getByLabel('Комментарий')).toHaveValue(sourceComment);
 await expect(form.getByRole('button',{name:'Удалить операцию'})).toHaveCount(0);

 await form.getByLabel('Сумма, ₽',{exact:true}).fill('3900,75');
 await form.getByLabel('Комментарий').fill('Новая запись');
 await form.getByRole('button',{name:'Сохранить операцию',exact:true}).click();
 await expect(page.locator('.history-row')).toHaveCount(2);
 await expect(day(page,'04.07')).toContainText('3 400,25');
 await expect(day(page,'14.07')).toContainText('3 900,75');
 await day(page,'04.07').click();
 await expect(page.getByRole('button',{name:/^Материалы.*Оригинал/})).toBeVisible();
 await close(page).click();
 await day(page,'14.07').click();
 await expect(page.getByRole('button',{name:/^Материалы.*Новая запись/})).toBeVisible();
});

test('закрытие и обновление страницы с черновиком не сохраняют повтор',async({page})=>{
 await seed(page);
 await day(page,'04.07').click();
 await repeat(page).click();
 await page.getByLabel('Сумма, ₽',{exact:true}).fill('1');
 await close(page).click();
 await expect(page.locator('.history-row')).toHaveCount(1);
 await expect(day(page,'04.07')).toContainText('3 400,25');

 await day(page,'04.07').click();
 await repeat(page).click();
 await expect(page.getByRole('dialog').getByLabel('Дата',{exact:true})).toHaveValue(today);
 await page.reload();
 await page.getByRole('button',{name:'История',exact:true}).click();
 await expect(page.locator('.history-row')).toHaveCount(1);
 await expect(day(page,'14.07')).toHaveCount(0);
 await day(page,'04.07').click();
 await expect(page.getByRole('button',{name:/^Материалы.*Оригинал/})).toBeVisible();
});
