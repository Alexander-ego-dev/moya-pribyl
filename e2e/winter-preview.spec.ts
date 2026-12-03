import {test,expect} from '@playwright/test';
test('демонстрация зимнего варианта 2',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});await page.goto('./');await page.getByRole('heading',{name:'Обзор',exact:true}).waitFor();
 await page.evaluate(async()=>{
  const database=await new Promise<IDBDatabase>((resolve,reject)=>{const request=indexedDB.open('moya-pribyl');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
  const transaction=database.transaction(['operations','goals'],'readwrite');const store=transaction.objectStore('operations');const stamp=new Date().toISOString();
  for(const [day,income,expense] of [[2,8500,1200],[4,12000,1800],[5,0,3500],[7,6500,600],[9,15000,2300],[11,9000,1200],[12,0,4200],[14,11000,1500],[16,7500,800],[18,16000,2200],[20,9500,1000],[23,12500,1700],[25,0,2800],[26,14000,2500],[28,10000,1200],[30,8500,900]]){
   for(const [type,amount] of [['income',income],['expense',expense]] as const){if(!amount)continue;store.put({id:`demo-${day}-${type}`,date:`2026-11-${String(day).padStart(2,'0')}`,type,amountKopecks:amount*100,categoryId:type==='income'?'income-0':'expense-0',comment:type==='income'?'Сеанс татуировки':'Материалы для работы',createdAt:stamp,updatedAt:stamp});}
  }
  transaction.objectStore('goals').put({id:'demo-goal',year:2026,month:11,targetAmountKopecks:15000000,createdAt:stamp,updatedAt:stamp});
  await new Promise<void>((resolve,reject)=>{transaction.oncomplete=()=>resolve();transaction.onerror=()=>reject(transaction.error);});database.close();
 });
 await page.reload();await page.getByLabel('Выбрать месяц',{exact:true}).fill('2026-11');
 await expect(page.getByRole('heading',{name:'Обзор',exact:true})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('winter-v2-home.png')});
 const calendar=page.getByRole('region',{name:'Календарь прибыли'});await calendar.scrollIntoViewIfNeeded();
 await page.setViewportSize({width:390,height:1100});await calendar.scrollIntoViewIfNeeded();await calendar.screenshot({path:testInfo.outputPath('winter-v2-calendar.png')});await page.setViewportSize({width:390,height:844});
 await calendar.getByRole('button',{name:/2026-11-18:/}).click();
 await expect(page.getByRole('dialog')).toBeVisible();await expect(page.locator('.sheet')).toHaveCSS('opacity','1');await page.screenshot({path:testInfo.outputPath('winter-v2-day.png')});
 await page.getByRole('dialog').getByRole('button',{name:/Татуировки/}).click();
 await expect(page.getByLabel('Сумма, ₽',{exact:true})).toHaveValue('16000');
});
