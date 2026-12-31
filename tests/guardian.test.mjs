import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signal } from '../lib/guardian.mjs';
import probe from '../api/guardian-probe.js';
import { createHandler as guest } from '../lib/guestbook.mjs';
import { createHandler as subs } from '../lib/subscribers.mjs';
import { createHandler as author } from '../lib/author-help.mjs';
const env = { GUESTBOOK_ADMIN_PASSWORD:'test-secret' };
const origin='https://lorenbarnhart.vercel.app';
const req = (body, o=origin) => new Request(origin+'/api/test',{method:'POST',headers:{origin:o,'content-type':'application/json'},body:JSON.stringify(body)});
test('approved labels only; probes return 404',()=>{
 const events=[];const old=console.warn;console.warn=x=>events.push(JSON.parse(x));
 try {signal('invalid','honeypot');signal('guestbook','bad');assert.equal(probe.fetch().status,404);assert.deepEqual(events,[{component:'guardian',service:'probe',event:'legacy-probe'}]);}finally{console.warn=old;}
});
test('honeypots avoid database access and private logging',async()=>{
 const events=[];const old=console.warn;console.warn=x=>events.push(JSON.parse(x));
 let calls=0;try{for(const f of [guest,subs,author]){assert.equal((await f(async()=>{calls++;throw Error('unexpected DB');},env)(req({website:'bot',email:'private@example.test'}))).status,202);}
 assert.equal(calls,0);assert.equal(events.length,3);assert.ok(events.every(x=>x.event==='honeypot'));assert.ok(!JSON.stringify(events).includes('private'));}finally{console.warn=old;}
});
test('cross-origin POSTs remain blocked',async()=>{
 const events=[];const old=console.warn;console.warn=x=>events.push(JSON.parse(x));
 try{for(const f of [guest,subs,author])assert.equal((await f(async()=>{throw Error('unexpected DB');},env)(req({},'https://invalid.example'))).status,403);assert.equal(events.length,3);assert.ok(events.every(x=>x.event==='origin-rejected'));}finally{console.warn=old;}
});
test('failed login and limits preserve existing response behavior',async()=>{
 const events=[];const old=console.warn;console.warn=x=>events.push(JSON.parse(x));
 try{for(const f of [guest,subs,author])for(const attempts of [1,6]){
 const db=async()=>async strings=>strings.join('').includes('RETURNING attempts')?[{attempts}]:[];
 const res=await f(db,env)(req({action:'login',password:'bad-password'}));assert.equal(res.status,attempts===1?401:429);if(attempts===6)assert.equal(res.headers.get('retry-after'),'900');}
 assert.deepEqual(events.map(x=>x.event),['login-failed','rate-limited','login-failed','rate-limited','login-failed','rate-limited']);assert.ok(!JSON.stringify(events).includes('bad-password'));}finally{console.warn=old;}
});
