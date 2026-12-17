import test from 'node:test'
import assert from 'node:assert/strict'
import {collection,recommend,changedFacts,views,library,suggestLens,applicationLink} from './library.mjs'

test('suggests a combined lens for matched roles',()=>{
 const matched=recommend('AI agents and knowledge architecture').filter(r=>r.hits.length)
 assert.equal(suggestLens(matched),'ai-systems')
 assert.equal(suggestLens([]),'all')
})
test('application links preserve selection order and omit private fields',()=>{
 const url=applicationLink('https://heyraman.com/curate.html','?job=private&lens=creative&picks=engineering-stories,process-mining','abc')
 assert.equal(url,'https://heyraman.com/work.html?lens=creative&picks=engineering-stories%2Cprocess-mining&ref=abc')
})

test('all lens combinations lead to valid, distinct case studies',()=>{
 assert.equal(Object.keys(views).length,7)
 for(const lens in views){
  const {order}=collection(new URLSearchParams({lens}))
  assert.ok(order.length>=3&&order.every(i=>library[i]))
  assert.equal(new Set(order).size,order.length)
 }
})
test('custom selection keeps requested order and ignores invalid and duplicate projects',()=>{
 const {order}=collection(new URLSearchParams('lens=systems&picks=buyer-research,bad,ai-editor,buyer-research'))
 assert.deepEqual(order.map(i=>library[i].slug),['buyer-research','ai-editor'])
 assert.equal(collection(new URLSearchParams('lens=constructor&picks=bad')).custom,false)
})
test('matches whole keywords without treating plain text as AI experience',()=>{
 assert.equal(recommend('plain text').flatMap(r=>r.hits).length,0)
 assert.equal(library[recommend('Taxonomy, metadata and AI')[0].i].slug,'knowledge-architecture')
})
test('detects lost deadlines and changed obligations without flagging format-only edits',()=>{
 const source='You must file by Friday at 5 PM.'
 assert.deepEqual(changedFacts(source,'You must file by Friday at 5pm.'),{removed:[],added:[]})
 assert.deepEqual(changedFacts(source,'You may file by Monday.'),{removed:['must','friday','5pm'],added:['may','monday']})
})
test('showcase flags a changed weekday while allowing a shorter edit',()=>{
 const original='Please submit the form by Friday at 5 PM.'
 assert.deepEqual(changedFacts(original,'Submit by Monday at 5 PM.'),{removed:['friday'],added:['monday']})
 assert.deepEqual(changedFacts(original,'Submit by Friday at 5 PM.'),{removed:[],added:[]})
})
