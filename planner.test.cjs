const assert=require('node:assert/strict');
const p=require('./planner.js');
const base={adult:'yes',condition:'no',medicine:'no',life:'no',restriction:'no',loss:'no',compensation:'no',acute:'no',change:'no',priority:'outside',drink:'0',outside:'5',protein:'7',veg:'7',miss:'0',stress:'0',sleep:'8',activity:'3'};
assert.equal(p.route(base).status,'ready');
for(const key of ['condition','medicine','life','restriction','loss','compensation','acute','change']){
 assert.equal(p.build({...base,[key]:'yes'}).weeks.length,0,key);
}
for(const key of ['adult','condition','medicine','life','restriction','loss','compensation','acute']){
 assert.equal(p.route({...base,[key]:'unknown'}).status,'review',key);
 const missing={...base};delete missing[key];assert.equal(p.route(missing).status,'review',key);
}
assert.equal(p.route({...base,adult:'no'}).status,'age');
assert.equal(p.route({...base,acute:'now'}).status,'urgent');
const a=p.build(base),b=p.build({...base,priority:'sleep',sleep:'5',shift:'yes'});
assert.equal(a.weeks.length,12);assert.equal(a.weeks[0].id,'M01');
assert.equal(a.weeks[1].id,'M05');assert.equal(b.weeks[1].id,'M06');
assert.equal(a.weeks[3].id,a.weeks[2].id);assert.equal(a.weeks[11].id,'M12');
assert.equal(p.build({...base,weight:'',height:''}).weeks.length,12);
assert(!p.recommend({...base,priority:'unsure',outside:'',protein:'',veg:'',activity:'',sleep:''}).some(c=>c.id==='M03'));
for(const w of a.weeks)assert(p.byId[w.id]);
console.log('PASS: safety, unknown/missing answers, age, urgent, distinct priorities, 12 weeks, repeat practice, optional measurements.');
