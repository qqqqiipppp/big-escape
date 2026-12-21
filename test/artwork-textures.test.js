import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadArtworkTexture, waitForArtworkTextures } from '../src/artwork-textures.js';

test('달팽이 새 PNG가 원본 그림과 같은 1188×1200 치수',async()=>{
  const png=await readFile(new URL('../assets/exhibits/the-snail.png',import.meta.url));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),1188);assert.equal(png.readUInt32BE(20),1200);
  const webp=await readFile(new URL('../assets/exhibits/the-snail.webp',import.meta.url));
  assert.equal(webp.subarray(8,12).toString(),'WEBP');
  assert.ok(webp.length>1000);
});

test('그림 텍스처 성공 시 재요청 없이 반환, 실패 시 대체 형식 재시도',async()=>{
  const marks=[],texture={id:'snail'};
  const result=await loadArtworkTexture(['snail.png','snail.webp'],url=>{
    marks.push(url); if(url.endsWith('png')) throw new Error('decode failed');return Promise.resolve(texture);
  },80);
  assert.equal(result,texture);assert.deepEqual(marks,['snail.png','snail.webp']);
  const result2=await loadArtworkTexture(['good','unused'],url=>{assert.equal(url,'good');return Promise.resolve(texture);},80);
  assert.equal(result2,texture);
});

test('응답이 오래 멈춰도 대체 파일로 넘어가며 최종 실패 시 로딩 창에 갇히지 않음',async()=>{
  let lateResolve,disposed=false;
  const delayed=new Promise(resolve=>{lateResolve=resolve;});
  const result=await loadArtworkTexture(['stalled','alt'],url=>url==='stalled'?delayed:Promise.resolve('ok'),10);
  assert.equal(result,'ok');
  lateResolve({dispose(){disposed=true;}});
  await Promise.resolve();await Promise.resolve();
  assert.equal(disposed,true);
  assert.equal(await loadArtworkTexture(['fail'],()=>Promise.reject(new Error()),10),null);
  await waitForArtworkTextures([new Promise(()=>{})],10);
});
