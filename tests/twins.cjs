const {test} = require('node:test'), assert = require('node:assert/strict');
const E = require('../src/engine.js'), T = require('../src/twins.js');
const deck = JSON.parse(require('node:fs').readFileSync(
  require('node:path').join(__dirname, '../src/routes.js'),'utf8'
).split(' = ')[1].trim().slice(0,-1));
function turn(s, xs){ E.next(s,0);E.next(s,1);xs.forEach(k=>E.press(s,k,2)); }
test('all 8 cards keep both interpretations hidden until the receipt',()=>{
  for(const c of deck) {
    const s=E.createRound(c); assert.equal(T.debrief(s,deck),null);
    turn(s,c.beats.slice(0,3)); assert.equal(T.debrief(s,deck),null);
    turn(s,c.beats); const r=T.debrief(s,deck);
    assert.equal(r.gap,null); assert.equal(E.points(s),100);
    assert.ok(r.call.split(' ').every((k,i)=>k!==r.other.split(' ')[i]));
    assert.equal(r.tail,c.beats.slice(3).map(k=>k+1).join(' '));
  }
});
test('next crew excludes the whole prior pair, keeping the next tail ambiguous',()=>{
  for(const c of deck){
    const drawn=new Set(Array.from({length:6},(_,i)=>T.choose(deck,c,()=>i/6)));
    assert.equal(drawn.size,6);
    assert.ok([...drawn].every(x=>x.beats.slice(3).join()!==c.beats.slice(3).join()));
  }
});
test('a missed entry marks the first divergent position without assigning blame',()=>{
  const c=deck[0],s=E.createRound(c);turn(s,c.beats.slice(0,3));
  const a=c.beats.slice(); a[1]=(a[1]+1)%4;turn(s,a);
  assert.equal(T.debrief(s,deck).gap,2); assert.equal(E.points(s),70);
});
test('timeout leaves a visible first missing tap',()=>{
  const c=deck[0],s=E.createRound(c);turn(s,[]);E.expire(s,15000);
  turn(s,c.beats.slice(0,2));E.expire(s,21000);
  assert.equal(T.debrief(s,deck).gap,3);assert.equal(E.points(s),20);
});
