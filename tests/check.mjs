import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const base = process.env.SITE || 'http://127.0.0.1:8050/';
const browser = await chromium.launch({channel:'chrome'});
const errors=[];
await mkdir('previews',{recursive:true});

try {
  for (const [width,height] of [[1440,880],[390,844],[320,640]]) {
    const page = await browser.newPage({viewport:{width,height}, reducedMotion: 'reduce'});
    page.on('pageerror', error=>errors.push(error.message));
    page.setDefaultTimeout(8500);
    const response=await page.goto(base,{waitUntil:'networkidle'});
    assert.equal(response.status(),200);
    await page.waitForSelector('#poster[hidden]',{state:'attached'});
    assert.ok(await page.evaluate(()=>Array.from(document.images).every(img=>img.naturalWidth>0)));
    for(let i=0;i<=4;i++){
      await page.locator('nav button').nth(i).click();
      await page.waitForSelector('#stage[data-index="'+i+'"]');
      const step=page.locator('section:not([inert])');
      assert.equal(await step.count(),1);
      const box=await step.boundingBox();
      assert.ok(box.x>=0 && box.y>=0 && box.x+box.width<=width && box.y+box.height<=height,JSON.stringify(box));
      console.log(width,i,'Text area',box);
      await page.screenshot({path:'previews/'+width+'-'+i+'.jpg',quality:88});
      if(i)await step.locator('.effect').click();
      if(i===2)await page.getByText('Clear the sky').click();
    }
    await page.locator('.again').click();
    await page.waitForSelector('#stage[data-index="0"]');
    await page.locator('#menu').click();
    await page.locator('#motion').click();
    assert.ok(await page.locator('#chapters').isVisible());
    await page.locator('#close').click();
    await page.keyboard.press('ArrowDown');
    await page.waitForSelector('#stage[data-index="1"]');
    await page.waitForFunction(()=>Number(document.querySelector('section:not([inert])').style.opacity)>.98);
    await page.locator('#menu').click();
    await page.locator('.list button').nth(3).click();
    await page.waitForSelector('#stage[data-index="3"]');
    await page.waitForFunction(()=>Number(document.querySelector('section:not([inert])').style.opacity)>.98);
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally {
  await browser.close();
}
