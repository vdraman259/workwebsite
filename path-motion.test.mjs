import test from 'node:test'
import assert from 'node:assert/strict'
import {pathMotion,worldCenter,milestone,galleryMotion} from './path-motion.mjs'

test('gallery retraces its stagger and settles before the scroll limit',()=>{
 const samples=[.5,.6,.7,.8,.95]
 const forward=samples.map(galleryMotion)
 assert.deepEqual(samples.slice().reverse().map(galleryMotion).reverse(),forward)
 assert.ok(forward[0].posters.every(value=>value===0))
 assert.ok(new Set(forward[2].posters).size===6)
 assert.ok(forward[2].posters[1]>forward[2].title)
 assert.ok(forward[4].posters.every(value=>value===1))
 assert.deepEqual([forward[4].arrival,forward[4].glance,forward[4].title,forward[4].link],[1,0,1,1])
})

test('the selected company stays stable through trackpad jitter in either direction',()=>{
 let current=0
 const steps=[.49,.51,.53,.49,.51,.47].map(value=>current=milestone(value,current))
 assert.deepEqual(steps,[0,0,1,1,1,0])
})

test('slow scroll, pauses and reversals follow the same continuous path',()=>{
 const move=pathMotion(2,6)
 const positions=Array.from({length:401},(_,i)=>2+i/100)
 const track=positions.map(value=>move(value))
 for(let i=1;i<track.length;i++){
  assert.ok(track[i]>=track[i-1]&&track[i]-track[i-1]<.021)
 }
 assert.deepEqual(positions.reverse().map(value=>move(value)),track.reverse())
})

test('both company worlds stay in frame throughout each handoff',()=>{
 for(const small of [true,false])for(let i=0;i<3;i++){
  for(const u of [.25,.5,.75])for(const j of [i,i+1]){
   const x=worldCenter(j,i+u,small)
   assert.ok(x>0&&x<1)
  }
 }
})

test('the first and last milestones release cleanly into adjacent scenes',()=>{
 const move=pathMotion(2,6)
 assert.equal(move(2.1),2)
 assert.equal(move(1.9),1.9)
 assert.equal(move(5.9),6)
 assert.equal(move(6.1),6.1)
})
