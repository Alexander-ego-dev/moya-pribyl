import {expect,test} from '@playwright/test';

test('старая новогодняя настройка переходит на «Королевский сапфир», остальные темы сохранены',async ({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
 await page.goto('./');
 const root=page.locator('html');
 await expect(root).toHaveAttribute('data-theme','winter');
 await page.evaluate(()=>{
  localStorage.setItem('theme','holiday');
  localStorage.setItem('winter-edition','1');
 });
 await page.reload();
 await expect(root).toHaveAttribute('data-theme','frost');
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem('theme'))).toBe('frost');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 await button('Настройки').click();
 const theme=page.getByRole('combobox',{name:'Тема',exact:true});
 await expect(theme).toHaveValue('frost');
 await expect(theme.locator('option[value=frost]')).toHaveText('Королевский сапфир');
 await expect(theme.locator('option[value=holiday]')).toHaveCount(0);
 await theme.selectOption('plum');
 await button('Закрыть').click();
 await page.reload();
 await expect(root).toHaveAttribute('data-theme','plum');
 await expect(page.locator('.hero')).not.toHaveCSS('background-image',/frost-tree/);
});
