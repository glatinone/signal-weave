const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js');
const c={id:'demo',beats:[0,1,2,3,2]}, mk=(r=false)=>E.createRound(c,r),start=(s,n=100)=>{E.next(s,n);E.next(s,n)};
test('wrong-length deck rejected',()=>assert.throws(()=>E.createRound({beats:[0]})));
test('rejects pre-input actions',()=>{let s=mk();assert.equal(E.press(s,0,1),false);E.next(s,1);assert.equal(E.press(s,0,1),false)});
test('first player sees prefix and second sees suffix only',()=>{let s=mk();assert.deepEqual(E.preview(s),[0,1,2]);start(s);[0,1,2].forEach(k=>E.press(s,k,200));assert.equal(s.phase,'handoff');assert.deepEqual(E.preview(s),[3,2]);assert.equal(E.press(s,1,200),false)});
test('perfect round and conserved 100 cap',()=>{let s=mk();start(s);c.beats.slice(0,3).forEach(k=>E.press(s,k,200));start(s,800);c.beats.forEach(k=>E.press(s,k,900));assert.deepEqual(s.hits,[3,5]);assert.equal(s.phase,'result');assert.equal(E.points(s),100);assert.equal(E.press(s,2,1000),false)});
test('a wrong entry consumes one slot not all',()=>{let s=mk();start(s);[3,1,2].forEach(k=>E.press(s,k,200));assert.deepEqual(s.hits,[2,0]);assert.equal(E.points(s),20)});
test('timeout is absolute, preserves hits; repeat timeout ignored',()=>{let s=mk();start(s);E.press(s,0,14099);assert.equal(E.press(s,1,14100),false);assert.equal(s.phase,'handoff');assert.deepEqual(s.hits,[1,0]);assert.equal(E.expire(s,14102),false);start(s,20000);E.expire(s,40000);assert.equal(s.phase,'result')});
test('relaxed mode, invalid input, independent rounds',()=>{let a=mk(true);start(a);assert.equal(E.expire(a,1e12),false);assert.equal(E.press(a,'0',1e12),false);E.press(a,0,1e12);let b=mk();assert.deepEqual(b.hits,[0,0]);assert.equal(E.points(b),0)});
