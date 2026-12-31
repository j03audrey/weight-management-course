/* Deterministic educational routing. Not a clinical score or diagnosis. */
const Planner = (() => {
 const modules = [
  {id:'M01',legacy:'W1',category:'基礎',title:'起始評估與小目標',time:10,task:'記錄一天的餐點與生活情境，選出一項想先嘗試的小改變。',prereq:'無；從了解自己的生活開始。',articles:['A01','A02','A04','A19']},
  {id:'M02',legacy:'W2',category:'基礎',title:'飲水與飲料替換',time:10,task:'選一次原本想喝的含糖飲料，換成你能接受的無糖選項，觀察感受。',prereq:'先確認有無醫療人員給你的飲水限制。',articles:['A03']},
  {id:'M03',legacy:'W3',category:'基礎',title:'蛋白質與三餐搭配',time:15,task:'觀察一天三餐的蛋白質食物來源，挑一餐練習均衡搭配。',prereq:'先了解餐盤概念；有腎臟病或飲食限制需個別評估。',articles:['A07','A13']},
  {id:'M04',legacy:'W4',category:'基礎',title:'均衡餐盤與份量',time:15,task:'挑一餐，練習搭配蔬菜、蛋白質食物與主食，記錄可行的調整。',prereq:'了解目標與記錄用途，不需先會計算熱量。',articles:['A06','A08','A09','A14','A15']},
  {id:'M05',legacy:'W5',category:'生活',title:'外食選擇與準備',time:10,task:'為最忙的一天選一家方便取得的店，預先想好一餐的搭配。',prereq:'先閱讀均衡餐盤的重點。',articles:['A10','A08']},
  {id:'M06',legacy:'W6',category:'生活',title:'睡眠與作息安排',time:10,task:'記錄三天睡眠與食慾情境，選一個與工作相容的作息錨點。',prereq:'輪班者依自己的睡眠時段安排；睡眠呼吸困擾需專業評估。',articles:['A05']},
  {id:'M07',legacy:'W7',category:'生活',title:'壓力與飲食覺察',time:10,task:'記錄一次想吃東西時的情境，試一個你願意使用的支持方式。',prereq:'分辨一般想吃與失控進食；造成困擾時先尋求協助。',articles:['A16','A11']},
  {id:'M08',legacy:'W8',category:'卡關',title:'進食困擾與專業支持',time:10,task:'整理想和專業人員討論的問題；不以少吃或補償運動處理困擾。',prereq:'有催吐、瀉藥使用或反覆失控進食時，不進行自動減重安排。',articles:['A16','A20']},
  {id:'M09',legacy:'W9',category:'卡關',title:'日常活動與肌力',time:15,task:'在無待確認運動限制下，選一個適合自己的日常活動，安排一次練習。',prereq:'先確認身體狀況與運動限制；初學者從可行程度開始。',articles:['A12','A13']},
  {id:'M10',legacy:'W10',category:'卡關',title:'進度回顧與卡關調整',time:10,task:'回顧飲食、作息與活動紀錄，選一項可調整的因素，必要時找營養師討論。',prereq:'需先累積紀錄；不由單日體重或固定週數決定飲食處方。',articles:['A19','A20']},
  {id:'M11',legacy:'W11',category:'維持',title:'聚餐與彈性安排',time:10,task:'為一次聚餐規劃可行的餐點與作息安排，之後恢復平常生活節奏。',prereq:'先了解均衡餐盤與偏離後恢復。',articles:['A10','A20']},
  {id:'M12',legacy:'W12',category:'維持',title:'長期維持與恢復計畫',time:15,task:'寫下兩個想保留的習慣、一個中斷後的恢復方法與可聯繫的支持對象。',prereq:'回顧已練習的行動，不以體重數字作唯一成果。',articles:['A17','A18','A20']}
 ];
 const byId = Object.fromEntries(modules.map(m=>[m.id,m]));
 const preference = {drink:'M02',plate:'M04',outside:'M05',sleep:'M06',stress:'M07',activity:'M09',maintain:'M12'};
 function route(a) {
  if(a.adult==='no') return {status:'age',reasons:['此版本為成人衛教設計；未滿18歲需另行安排適合的家庭與專業支持。']};
  const keys=['adult','condition','medicine','life','restriction','loss','compensation','acute'];
  const missing=keys.filter(k=>!a[k]||['unknown','skip'].includes(a[k]));
  if(a.acute==='now') return {status:'urgent',reasons:['你表示目前有胸痛、昏厥或嚴重呼吸困難。請先立即尋求醫療協助。']};
  const reasons=[];
  const labels={condition:'已知疾病或健康狀況',medicine:'正在使用藥物或減重針劑',life:'懷孕、哺乳或備孕',restriction:'飲食、飲水或運動的醫療限制',loss:'反覆失控進食且造成困擾',compensation:'補償進食的行為',acute:'近期身體不適',change:'體重有非預期變化'};
  for(const k of Object.keys(labels)) if(a[k]==='yes') reasons.push(labels[k]);
  if(missing.length) reasons.push('部分安全資訊尚未確認：請和專業人員補問。');
  if(reasons.length) return {status:'review',reasons};
  return {status:'ready',reasons:[]};
 }
 function recommend(a) {
  const map=new Map();
  const add=(id,reason)=>{if(!map.has(id))map.set(id,{id,reasons:[]});map.get(id).reasons.push(reason);};
  const n=k=> a[k]!==''&&a[k]!=null?Number(a[k]):NaN;
  if(n('drink')>0)add('M02','你最近有喝含糖飲料，飲料替換可作為小行動。');
  if(n('outside')>0)add('M05','你的生活包含外食，可以練習方便取得的搭配。');
  if(n('protein')<7)add('M03','你表示蛋白質食物搭配尚未每天出現，可先了解三餐來源。');
  if(n('veg')<7||n('miss')>0||a.skill==='learning')add('M04','可先練習均衡餐盤與忙碌時的餐點安排。');
  if(n('sleep')<7||a.shift==='yes'||a.sleepProblem==='yes')add('M06','你提到睡眠或作息需求，可優先處理生活安排。');
  if(n('stress')>0)add('M07','你提到情緒與進食情境，可以練習覺察與支持方式。');
  if(n('activity')<2||(a.goals||[]).includes('strength'))add('M09','日常活動或肌力是你可探索的方向。');
  if((a.goals||[]).includes('maintain'))add('M12','你希望維持成果，可以提早練習恢復與支持計畫。');
  const picked=preference[a.priority];
  if(picked) {add(picked,'這是你選擇想先處理的主題。');const item=map.get(picked);map.delete(picked);return [item,...map.values()];}
  if(!map.size)add('M04','先從一餐的均衡搭配開始，再依回顧調整。');
  return [...map.values()];
 }
 function build(a) {
  const safety=route(a); if(safety.status!=='ready')return {safety,candidates:[],weeks:[]};
  const candidates=recommend(a);
  const ids=candidates.map(c=>c.id);
  for(const id of ['M04','M05','M06','M07','M03','M09','M02','M11'])if(!ids.includes(id))ids.push(id);
  const slots=[0,1,1,2,3,4,4,5,6];
  const weeks=[{week:1,id:'M01',reason:'先建立基線與確認第一個小目標。'}];
  for(let i=0;i<9;i++){const id=ids[slots[i]];weeks.push({week:i+2,id,reason:[4,8].includes(i+2)?'回顧並繼續練習；需要時縮小任務。':(candidates.find(c=>c.id===id)?.reasons.join(' ')||'補足生活技能；可在回顧時改成更需要的主題。')});}
  weeks.push({week:11,id:'M11',reason:'將已練習的技能用在聚餐與社交情境。'},{week:12,id:'M12',reason:'回顧成果，安排中斷後恢復與後續支持。'});
  return {safety,candidates,weeks};
 }
 return {modules,byId,route,recommend,build};
})();
if(typeof module!=='undefined')module.exports=Planner;
