'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={step:0,answers:{},plan:null,week:1,completed:new Set(),reviews:[],changes:[]};
const unknown=['unknown','不知道／暫不回答'];
const yesno=[['no','沒有'],['yes','有'],unknown];
const steps=[
 {title:'目標與選擇',questions:[
  {id:'consent',label:'我了解這是一般衛教規劃，答案僅用於本次瀏覽器內的安排。',type:'check',required:true,options:[['yes','同意開始本次評估']]},
  {id:'adult',label:'您是否已滿18歲？',required:true,options:[['yes','是'],['no','否'],unknown]},
  {id:'goals',label:'這次希望改善什麼？最多選3項',type:'multi',max:3,required:true,options:[['weight','體重／腰圍'],['strength','肌力／體力'],['habits','飲食習慣'],['sleep','睡眠／作息'],['health','健康指標'],['maintain','長期維持'],['unsure','還不確定']]},
  {id:'priority',label:'最想先處理的一件事？',required:true,options:[['drink','飲料替換'],['plate','餐盤與餐次'],['outside','外食'],['sleep','作息'],['stress','壓力與進食'],['activity','活動與肌力'],['maintain','維持習慣'],['unsure','請協助安排']]},
  {id:'outcome',label:'12週後，什麼生活改變會讓您覺得有幫助？',type:'text',hint:'選填，例如忙碌時也能吃到一餐均衡正餐。'}]},
 {title:'健康與支持',questions:[
  {id:'condition',label:'是否有醫療人員告知的疾病或健康狀況？',hint:'例如糖尿病、腎臟病、心臟病、甲狀腺疾病或進食障礙。',required:true,options:yesno,detail:'可選填想和營養師討論的狀況。'},
  {id:'medicine',label:'是否正在使用處方藥、減重藥或針劑？',required:true,options:yesno,detail:'可選填名稱與是否有醫師追蹤；請勿自行停藥。'},
  {id:'life',label:'是否懷孕、哺乳或備孕？',required:true,options:[['no','沒有／不適用'],['yes','有'],unknown]},
  {id:'restriction',label:'有醫療人員給您的飲食、飲水或運動限制嗎？',required:true,options:yesno,detail:'可選填限制內容。'},
  {id:'loss',label:'近3個月是否反覆覺得進食失去控制，而且造成困擾？',required:true,options:yesno},
  {id:'compensation',label:'是否因擔心體重而催吐、使用瀉藥／利尿劑，或以長時間不吃、過量運動補償進食？',required:true,options:yesno},
  {id:'acute',label:'近期是否有胸痛、昏厥、嚴重呼吸困難或疑似低血糖不適？',required:true,options:[['no','沒有'],['yes','近期曾有，目前沒有'],['now','目前有胸痛、昏厥或嚴重呼吸困難'],unknown]},
  {id:'change',label:'過去3個月體重是否有非預期變化？',options:[['no','沒有'],['yes','有'],unknown],detail:'如有非預期變化，請先與醫療人員討論。'},
  {id:'weight',label:'最近量測的體重（公斤）',type:'number',min:20,max:350,step:0.1,hint:'選填；不知道可留白，不影響一般課程閱讀。'},
  {id:'height',label:'身高（公分）',type:'number',min:100,max:250,hint:'選填；本版不由數值產生熱量或蛋白質處方。'}]},
 {title:'飲食與情境',questions:[
  ...[['drink','喝含糖飲料'],['outside','午餐或晚餐主要靠外食'],['protein','主要餐點包含蛋白質食物'],['veg','主要餐點包含蔬菜'],['miss','因忙碌漏餐，之後吃得比原本想的多'],['stress','因壓力、無聊或難過而吃東西']].map(([id,label])=>({id,label:`最近7天，有幾天${label}？`,type:'days'})),
  {id:'water',label:'平常一天大約喝多少白開水或無糖飲品？（ml）',type:'number',min:0,max:10000,hint:'選填；有飲水限制者由專業人員評估。'},
  {id:'diet',label:'有沒有飲食限制、過敏或需要考量的聚餐情境？',type:'text',hint:'選填，供你自己在計畫中留意，不會自動診斷或推薦保健品。'}]},
 {title:'作息與能力',questions:[
  {id:'sleep',label:'最近7天，平均每天睡幾小時？',type:'number',min:0,max:24,step:0.5,hint:'不知道可留白。'},
  {id:'sleepProblem',label:'是否有難入睡、睡眠中斷或醒來仍疲倦的困擾？',options:yesno},
  {id:'shift',label:'是否輪班或作息經常變動？',options:yesno},
  {id:'activity',label:'最近7天，有幾天做阻力訓練或肌力活動？',type:'days'},
  {id:'barriers',label:'哪些因素讓改變較困難？最多選3項',type:'multi',max:3,options:[['time','時間'],['budget','費用'],['family','家庭／工作'],['pain','疼痛／體力'],['stress','壓力'],['record','紀錄負擔'],['knowledge','資訊難懂'],['none','目前沒有']]},
  {id:'skill',label:'均衡餐盤與外食搭配，目前比較接近哪個狀態？',options:[['learning','想先學觀念'],['practice','懂觀念，需要練習'],['stable','已能穩定做到'],unknown]},
  {id:'experience',label:'過去哪些方法有幫助？哪些難以持續？',type:'text',hint:'選填；保留做得到的方法，不用從頭開始。'}]},
 {title:'可行的第一步',questions:[
  {id:'time',label:'每週願意投入多少學習時間？',required:true,options:[['10','約10分鐘'],['20','約20分鐘'],['30','30分鐘以上'],['unsure','還不確定']]},
  {id:'format',label:'偏好的學習方式？',options:[['text','短文／圖卡'],['video','影片／音訊'],['human','真人討論']]},
  {id:'record',label:'較適合您的紀錄方式？',options:[['check','勾選行動'],['text','文字筆記'],['photo','自行拍照留存'],['none','先不紀錄']]},
  {id:'confidence',label:'對完成一個小行動的信心（0–10）',type:'number',min:0,max:10,hint:'選填；這是對話提示，不是風險分數。'},
  {id:'firstAction',label:'願意先試的一個小行動？',type:'text',hint:'選填，例如週二午餐多搭配一份蔬菜。沒有想法也可以先看推薦。'}]}
];
function renderQuestion(q){
 const value=state.answers[q.id],required=q.required?' <span class="muted">必答</span>':' <span class="muted">選填</span>';
 let body='';
 if(['text','number'].includes(q.type)) body=`<input id="q-${q.id}" name="${q.id}" type="${q.type}" value="${esc(value)}" ${q.type==='number'?`min="${q.min}" max="${q.max}" step="${q.step||1}"`: 'maxlength="500"'} aria-labelledby="label-${q.id}">`;
 else if(q.type==='days')body=`<select name="${q.id}" id="q-${q.id}" aria-labelledby="label-${q.id}"><option value="">不知道／暫不回答</option>${Array.from({length:8},(_,i)=>`<option value="${i}" ${String(value)===String(i)?'selected':''}>${i}天</option>`).join('')}</select>`;
 else body=`<div class="options">${q.options.map(([v,l])=>`<label class="option"><input type="${['multi','check'].includes(q.type)?'checkbox':'radio'}" name="${q.id}" value="${v}" ${Array.isArray(value)?(value.includes(v)?'checked':''):(value===v?'checked':'')}>${esc(l)}</label>`).join('')}</div>`;
 if(q.detail)body+=`<div class="subfield" id="detail-${q.id}" ${value!=='yes'?'hidden':''}><label for="q-${q.id}Detail">${esc(q.detail)}</label><input type="text" id="q-${q.id}Detail" name="${q.id}Detail" maxlength="500" value="${esc(state.answers[q.id+'Detail'])}"></div>`;
 return `<fieldset><legend id="label-${q.id}">${esc(q.label)}${required}</legend>${q.hint?`<p class="hint">${esc(q.hint)}</p>`:''}${body}</fieldset>`;
}
function renderQuestions(focus=false){
 $('questionProgress').innerHTML=`<ol class="steps">${steps.map((s,i)=>`<li ${i===state.step?'class="active" aria-current="step"':''}>${i+1}. ${s.title}</li>`).join('')}</ol>`;
 $('questionBody').innerHTML=`<h3 tabindex="-1" id="stepTitle">${steps[state.step].title}</h3>${steps[state.step].questions.map(renderQuestion).join('')}`;
 $('previous').hidden=state.step===0;$('next').textContent=state.step===4?'查看我的評估與計畫 →':'下一步 →';$('formError').textContent='';
 if(focus)$('stepTitle').focus();
}
function collect(){
 const fd=new FormData($('assessmentForm'));
 for(const q of steps[state.step].questions){state.answers[q.id]=q.type==='multi'?fd.getAll(q.id):fd.get(q.id)||'';if(q.detail)state.answers[q.id+'Detail']=fd.get(q.id+'Detail')||'';}
}
function validate(){
 collect();
 for(const q of steps[state.step].questions){const v=state.answers[q.id];if(q.required&&(!v||(Array.isArray(v)&&!v.length)))return `${q.label}：請選擇一個答案。`;if(q.max&&Array.isArray(v)&&v.length>q.max)return `${q.label}：最多選${q.max}項。`;if(q.type==='number'&&v!==''&&(!Number.isFinite(Number(v))||Number(v)<q.min||Number(v)>q.max||(q.step?Math.abs(Number(v)/q.step-Math.round(Number(v)/q.step))>1e-8:!Number.isInteger(Number(v)))))return `${q.label}：請填入${q.min}–${q.max}範圍${q.step?'、符合刻度':''}的數值。`;}
 return '';
}
$('assessmentForm').addEventListener('submit',e=>e.preventDefault());
$('assessmentForm').addEventListener('change',e=>{const detail=$('detail-'+e.target.name);if(detail)detail.hidden=e.target.value!=='yes';if(e.target.name==='barriers'||e.target.name==='goals'){const inputs=[...$('questionBody').querySelectorAll(`input[name="${e.target.name}"]`)];const exclusive=e.target.name==='barriers'?'none':'unsure';if(e.target.checked){if(e.target.value===exclusive)inputs.filter(i=>i!==e.target).forEach(i=>i.checked=false);else inputs.filter(i=>i.value===exclusive).forEach(i=>i.checked=false);}}});
$('previous').onclick=()=>{collect();state.step--;renderQuestions(true);};
$('next').onclick=()=>{const error=validate();if(error){$('formError').textContent=error;return;}if(state.step===0&&state.answers.adult==='no'||state.step===1&&Planner.route(state.answers).status!=='ready'){state.plan=Planner.build(state.answers);renderPlan();location.hash='plan';return;}if(state.step<4){state.step++;renderQuestions(true);}else{state.plan=Planner.build(state.answers);state.week=1;state.completed.clear();state.reviews=[];state.changes=[];renderPlan();location.hash='plan';}};
function openReader(title,html){$('readerBody').innerHTML=`<h2 id="readerTitle">${esc(title)}</h2>${html}`;$('reader').showModal();}
function plain(s){const d=document.createElement('div');d.innerHTML=s;return d.textContent;}
function normalize(s){return plain(s).replace(/W(\d+)/g,(_,n)=>'M'+n.padStart(2,'0')).replace(/第\d+週/g,'本次練習').replace(/後面11週/g,'後續練習').replace(/這週/g,'這次').replace(/本週/g,'本次練習');}
function courseBody(m){
 const original=STAGES.flatMap(s=>s.weeks).find(w=>w.w===m.legacy);
 const protectedIds=['M01','M02','M03','M08','M10'];
 const safeNotes={M01:['體重會受水分等因素影響，請一起觀察生活習慣、腰圍與體能。先建立基線，再和專業人員討論適合的目標。','能量需求是估計值，不能單憑計算機或問卷決定個人熱量處方。'],M02:['記錄飲料種類與飲用情境，優先嘗試自己能接受的替換方式。','飲水需要考慮疾病、醫囑、活動與環境，不以固定杯數或體重倍數套用所有人。'],M03:['蛋白質食物可從豆、魚、蛋、肉及乳品等來源搭配；先觀察三餐分布。','份量及每日需求需考慮身體狀況與活動；有腎臟病或醫囑限制者先進行個別營養評估。'],M08:['進食失控與補償行為需要被理解與支持，不應以更嚴格節食處理。','若反覆失控且造成困擾，或有催吐、瀉藥使用等行為，請直接聯繫醫療或心理健康專業人員。本網站不提供診斷，也未自動送出轉介。'],M10:['先檢視一段時間的紀錄與生活變化，不用單日體重判定成敗。','停滯時可以找營養師一起評估，不由固定週數直接決定Diet Break或其他飲食策略。']};
 const paragraphs=protectedIds.includes(m.id)?safeNotes[m.id]:original.body.map(normalize);
 return `<span class="chip">${m.id} · ${m.category} · 約${m.time}分鐘</span><div class="notice"><b>先備提醒</b><br>${esc(m.prereq)}</div><div class="reader-content">${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</div><div class="note"><b>練習一件事</b><p>${esc(m.task)}</p></div><h3>相關專欄</h3><div class="plan-actions">${m.articles.map(id=>{const a=ARTICLES.find(a=>a.id===id);return `<button class="secondary" data-article="${id}">${esc(a.title)}</button>`;}).join('')}</div><p class="muted">改編自原網站課程；具體攝取量與運動安排需依個人評估。本頁為一般衛教。</p>`;
}
function readCourse(id){const m=Planner.byId[id];if(m)openReader(m.title,courseBody(m));}
function readArticle(id){const a=ARTICLES.find(a=>a.id===id);if(!a)return;openReader(a.title,`<span class="chip">${esc(a.topic)}</span><div class="reader-content">${a.body.map(p=>`<p>${esc(normalize(p))}</p>`).join('')}</div><div class="note"><b>行動提示</b><p>${esc(normalize(a.cta||a.goal||'選一個與你生活相關的小改變。'))}</p></div>${a.risk?`<div class="notice">${esc(a.risk)}</div>`:''}<p class="muted">原文來源註記：${esc(a.source||'原網站專欄')}。保留原網站專欄內容，作一般衛教參考；不以文章數值直接開立個人處方。</p>`);}
function renderLibrary(){
 const q=$('search').value.trim().toLowerCase(),category=$('category').value,topic=$('articleTopic').value;
 const ms=Planner.modules.filter(m=>(category==='all'||m.category===category)&&(`${m.title} ${m.task} ${m.category}`.toLowerCase().includes(q)));
 $('courseGrid').innerHTML=ms.map(m=>`<article><span class="eyebrow">${m.id} / ${m.category}</span><h3>${esc(m.title)}</h3><p>${esc(m.task)}</p><p class="muted">約${m.time}分鐘 · 可依需求安排</p><button class="secondary" data-module="${m.id}">閱讀課程 →</button></article>`).join('');$('courseEmpty').hidden=!!ms.length;
 const as=ARTICLES.filter(a=>(topic==='all'||a.topic===topic)&&`${a.title} ${a.topic} ${a.body.join(' ')}`.toLowerCase().includes(q));
 $('articleGrid').innerHTML=as.map(a=>`<article><span class="eyebrow">${esc(a.topic)}</span><h3>${esc(a.title)}</h3><p>${esc(normalize(a.body[0]))}</p><button class="secondary" data-article="${a.id}">閱讀全文 →</button></article>`).join('');$('articleEmpty').hidden=!!as.length;
}
function renderPlan(){
 const p=state.plan;if(!p)return;
 $('download').hidden=p.safety.status!=='ready';
 if(p.safety.status!=='ready'){
  const titles={urgent:'先處理目前的身體不適',age:'為您安排適合年齡的支持',review:'先確認適合您的安排'};
  $('planContent').innerHTML=`<div class="summary"><h3>${titles[p.safety.status]}</h3><p>${p.safety.reasons.map(esc).join('；')}</p><p>${p.safety.status==='urgent'?'請立即尋求醫療協助，不要等候網站回覆。':'這不代表不能學習。先和您的營養師或醫療團隊討論，再安排適合的課程與行動。'}</p><p class="muted">目前沒有自動送出轉介或真人接收問卷的功能。</p><div class="actions"><a href="#support" class="primary">查看專業協助</a><button class="secondary" id="revise">修改問卷答案</button><a href="#stages" class="secondary">閱讀一般課程</a></div></div>`;
  $('revise').onclick=editAnswers;return;
 }
 const wk=p.weeks.find(w=>w.week===state.week),m=Planner.byId[wk.id];
 const action=wk.customTask||(state.week===1&&state.answers.firstAction?state.answers.firstAction:m.task);
 const time=state.answers.time==='10'?'先讀一個重點，其餘可分次閱讀。':'依自己的時間分次閱讀即可。';
 $('planContent').innerHTML=`<div class="summary"><span class="chip">一般衛教建議 · 可調整</span><h3>先從你的優先需求開始</h3>${state.answers.outcome?`<p><b>想看見的改變：</b>${esc(state.answers.outcome)}</p>`:''}<p>${p.candidates.map(c=>`${esc(Planner.byId[c.id].title)}：${esc(c.reasons.join(' '))}`).join('<br>')}</p><p class="muted">這是依答案產生的學習候選，不是疾病或營養缺乏判定。行為日數只作安排線索，不是診斷門檻。</p><button class="secondary" id="revise">修改問卷並重新安排</button></div><div class="plan-layout"><article class="current"><span class="eyebrow">第${state.week}週 / 12週</span><h3>${esc(m.title)}</h3><p>${esc(wk.reason)}</p><div class="note"><b>這週練習一件事</b><p>${esc(action)}</p></div><p class="muted">${esc(m.prereq)}<br>${time}</p><div class="actions"><button class="primary" data-module="${m.id}">閱讀本週課程</button><button class="secondary" id="complete">${state.completed.has(state.week)?'取消教材完成標記':'標記教材已讀'}</button></div><p class="muted">教材已讀：${state.completed.size}/12週。行動與成果另由回顧記錄。</p><div class="plan-actions">${m.articles.slice(0,2).map(id=>`<button class="secondary" data-article="${id}">${esc(ARTICLES.find(a=>a.id===id).title)}</button>`).join('')}</div></article><form class="review" id="reviewForm"><span class="eyebrow">每週回顧</span><h3>卡住，也可以調整步調。</h3><label>本週行動進展<select name="progress"><option value="notyet">尚未開始</option><option value="partial">試了一部分</option><option value="done">完成了這次行動</option></select></label><label>最主要的障礙或觀察（選填）<textarea name="note" maxlength="500" placeholder="例如加班時找不到合適的餐點"></textarea></label><label>是否有新的健康問題或醫囑限制？<select name="health"><option value="no">沒有</option><option value="yes">有，需要先討論</option><option value="unknown">不確定，想先確認</option></select></label><label>下一步<select name="next"><option value="continue">繼續原計畫</option><option value="repeat">再練習這個主題一週</option><option value="smaller">縮小成自己願意做的一件事</option><option value="switch">換一個學習主題</option><option value="human">先找專業人員討論</option></select></label><div id="reviewTask" hidden><label>下一週的小行動<input name="task" type="text" maxlength="300" placeholder="請寫下具體、可行的一件事"></label></div><div id="reviewModule" hidden><label>下一週主題<select name="module">${Planner.modules.filter(m=>m.id!=='M08').map(m=>`<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select></label></div><p id="reviewError" role="alert" class="error"></p><button class="primary" type="submit">記錄回顧與下一步</button><p id="reviewStatus" role="status"></p></form></div><h3>你的12週路線 <span class="muted">點選週次查看；未來安排可變動</span></h3><div class="timeline">${p.weeks.map(w=>`<div class="week-row ${w.week===state.week?'selected':''}"><button data-week="${w.week}" ${w.week===state.week?'aria-current="step"':''}>第${w.week}週</button><button data-week="${w.week}"><b>${esc(Planner.byId[w.id].title)}</b><small>${esc(w.customTask||w.reason)}</small>${state.completed.has(w.week)?'<span class="completed">教材已讀</span>':''}</button></div>`).join('')}</div>${state.reviews.length?`<h3>本次回顧紀錄</h3><div class="review-log">${state.reviews.map(r=>`<p>第${r.week}週 · ${esc(r.progress)} · ${esc(r.note||'未填筆記')} · ${esc(r.next)}</p>`).join('')}</div>`:''}`;
 $('revise').onclick=editAnswers;$('complete').onclick=()=>{state.completed.has(state.week)?state.completed.delete(state.week):state.completed.add(state.week);renderPlan();};
 $('reviewForm').addEventListener('change',e=>{if(e.target.name==='next'){$('reviewTask').hidden=e.target.value!=='smaller';$('reviewModule').hidden=e.target.value!=='switch';}});
 $('reviewForm').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target),next=fd.get('next');if(next==='smaller'&&!fd.get('task').trim()){$('reviewError').textContent='請寫下您願意嘗試的小行動。';return;}state.reviews.push({week:state.week,progress:e.target.elements.progress.selectedOptions[0].textContent,note:fd.get('note'),next:e.target.elements.next.selectedOptions[0].textContent});if(fd.get('health')!=='no'||next==='human'){state.plan={safety:{status:'review',reasons:['每週回顧中有需要進一步討論或確認的事項。']},candidates:[],weeks:[]};renderPlan();return;}const following=state.plan.weeks.find(w=>w.week===state.week+1);if(following&&['repeat','smaller','switch'].includes(next)){const old=following.id;following.id=next==='switch'?fd.get('module'):wk.id;following.reason='依前一週回顧與你的選擇調整。';delete following.customTask;if(next==='smaller')following.customTask=fd.get('task').trim();state.changes.push({week:following.week,from:old,to:following.id,reason:following.reason});}renderPlan();$('reviewStatus').textContent=following?'已記錄回顧；請點選下一週查看安排。':'已記錄結業回顧，請保留維持計畫與支持方式。';};
}
function editAnswers(){state.step=0;renderQuestions();location.hash='assessment';}
document.addEventListener('click',e=>{const b=e.target.closest('[data-module],[data-article],[data-week]');if(!b)return;if(b.dataset.module)readCourse(b.dataset.module);if(b.dataset.article){if($('reader').open)$('reader').close();readArticle(b.dataset.article);}if(b.dataset.week){state.week=Number(b.dataset.week);renderPlan();location.hash='plan';}});
$('closeReader').onclick=()=>$('reader').close();
$('reader').addEventListener('click',e=>{if(e.target===$('reader')){const r=$('reader').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('reader').close();}});
$('download').onclick=()=>{if(state.plan?.safety.status!=='ready')return;const text=['# 我的12週體重管理學習計畫','一般衛教建議，不是醫療處方。',`建立日期：${new Date().toLocaleDateString('zh-TW')}`,...state.plan.weeks.flatMap(w=>[`\n## 第${w.week}週：${Planner.byId[w.id].title}`,w.reason,`行動：${w.customTask||(w.week===1&&state.answers.firstAction?state.answers.firstAction:Planner.byId[w.id].task)}`,`教材：${state.completed.has(w.week)?'已讀':'未標記'}`]),'\n## 本次回顧',...state.reviews.map(r=>`第${r.week}週：${r.progress}；${r.note}；${r.next}`),'\n## 計畫調整',...state.changes.map(c=>`第${c.week}週：${c.from} → ${c.to}；${c.reason}`)].join('\n');const url=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='我的12週學習計畫.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('clear').onclick=()=>{state.step=0;state.answers={};state.plan=null;state.week=1;state.completed.clear();state.reviews=[];state.changes=[];renderQuestions();$('download').hidden=true;$('planContent').innerHTML='<div class="empty"><h3>本次問卷與計畫已清除。</h3><a class="primary" href="#assessment">重新開始問卷</a></div>';location.hash='assessment';};
$('menu').onclick=()=>{const open=$('nav').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open));};
$('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false');};
for(const id of ['search','category','articleTopic'])$(id).addEventListener(id==='search'?'input':'change',renderLibrary);
$('articleTopic').innerHTML+= [...new Set(ARTICLES.map(a=>a.topic))].map(t=>`<option value="${esc(t)}">${esc(t)}</option>`).join('');
renderQuestions();renderLibrary();
