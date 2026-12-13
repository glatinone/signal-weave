/* Signal Weave state machine; each crew plays one call-and-response route. */
(function(root){
  'use strict';
  function createRound(card, relaxed=false) {
    if(!card || !Array.isArray(card.beats) || card.beats.length!==5 || card.beats.some(x=>!Number.isInteger(x)||x<0||x>3)) throw Error('Five pad IDs required');
    return {card:card.id, beats:card.beats.slice(), phase:'intro', side:0, at:0, hits:[0,0], attempts:[[],[]], timeout:[false,false], relaxed:!!relaxed,activeAt:0,limit:0,elapsed:[0,0],serial:0};
  }
  function expected(s){return s.side===0?s.beats.slice(0,3):s.beats.slice()}
  function preview(s){return s.side===0?s.beats.slice(0,3):s.beats.slice(3)}
  function next(s, now){
    if(s.phase==='intro'||s.phase==='handoff'){s.phase='show';s.serial++;return true}
    if(s.phase==='show'){s.phase='input';s.at=0;s.activeAt=now;s.limit=s.relaxed?Infinity:now+((s.side===0?14:20)*1000);s.serial++;return true}
    return false;
  }
  function finish(s,now){
    s.elapsed[s.side]=Math.min((now-s.activeAt)/1000,s.relaxed?Infinity:(s.side===0?14:20));
    if(s.side===0){s.side=1;s.at=0;s.phase='handoff'}else{s.phase='result'}
    s.limit=0;s.serial++
  }
  function expire(s,now){ if(s.phase!=='input'||now<s.limit)return false;s.timeout[s.side]=true;finish(s,now);return true }
  function press(s,k,now){
    if(s.phase!=='input'||!Number.isInteger(k)||k<0||k>3||expire(s,now))return false;
    const exp=expected(s);s.attempts[s.side].push(k);if(exp[s.at]===k)s.hits[s.side]++;s.at++;
    if(s.at===exp.length)finish(s,now);return true;
  }
  function points(s){return 10*(s.hits[0]+s.hits[1])+(s.phase==='result'&&s.hits[0]===3&&s.hits[1]===5?20:0)}
  const L={createRound,expected,preview,next,press,expire,points}; if(typeof module!=='undefined')module.exports=L;else root.BoothEngine=L
})(typeof window==='undefined'?globalThis:window);
