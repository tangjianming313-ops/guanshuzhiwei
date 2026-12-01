/* 观数知微 · 实验第四套9码（独立开关，可随时移除） */
(function(){
'use strict';
var DIGITS=['012345697','124567893','013467895','012467893'];
var KEY='gszw-experimental-fourth-enabled-v1',historyRows=[];
var $=function(id){return document.getElementById(id)};
var fmt=function(n){return Number(n).toLocaleString('zh-CN')};
function enabled(){try{return localStorage.getItem(KEY)!=='0'}catch(_){return true}}
function filters(){
 var min=Number($('s789SumMin')&&$('s789SumMin').value),max=Number($('s789SumMax')&&$('s789SumMax').value);
 if(!Number.isInteger(min))min=8;if(!Number.isInteger(max))max=28;
 var odd=Array.from(document.querySelectorAll('#s789OddPatterns input:checked')).map(function(x){return x.value});
 var big=Array.from(document.querySelectorAll('#s789BigPatterns input:checked')).map(function(x){return x.value});
 return {min:min,max:max,odd:odd,big:big};
}
function pairValues(){return [$('s789PairA')&&$('s789PairA').value,$('s789PairB')&&$('s789PairB').value].filter(Boolean)}
function allowed(s,prior,cfg,pairs){
 var a=s.split('').map(Number),freq={};
 a.forEach(function(v){freq[v]=(freq[v]||0)+1});
 var pattern=Object.values(freq).sort(function(x,y){return y-x}).join(',');
 if(pattern==='3,1'||pattern==='4'||pattern==='2,2')return false;
 if((a[1]===a[0]+1&&a[2]===a[1]+1)||(a[2]===a[1]+1&&a[3]===a[2]+1))return false;
 if((a[1]===a[0]-1&&a[2]===a[1]-1)||(a[2]===a[1]-1&&a[3]===a[2]-1))return false;
 var sum=a.reduce(function(x,y){return x+y},0);
 if(sum<cfg.min||sum>cfg.max)return false;
 if(cfg.odd.indexOf(a.map(function(v){return v%2?'1':'0'}).join(''))>=0)return false;
 if(cfg.big.indexOf(a.map(function(v){return v>=5?'1':'0'}).join(''))>=0)return false;
 if(prior.slice(-750).indexOf(s)>=0)return false;
 if(prior.slice(-10).some(function(t){var n=0;for(var i=0;i<4;i++)if(t[i]===s[i])n++;return n>=3}))return false;
 if(pairs.some(function(p){return p&&p.length===2&&s.indexOf(p[0])>=0&&s.indexOf(p[1])>=0}))return false;
 return true;
}
function calculate(){
 if(!historyRows.length)return [];
 var cfg=filters(),pairs=pairValues(),out=[];
 for(var n=0;n<10000;n++){
  var s=String(n).padStart(4,'0');
  if(!DIGITS.every(function(list,i){return list.indexOf(s[i])>=0}))continue;
  if(allowed(s,historyRows,cfg,pairs))out.push(s);
 }
 return out;
}
function draw(){
 var count=$('s789FourthCount'),cost=$('s789FourthCost'),status=$('s789FourthStatus'),toggle=$('s789FourthToggle'),download=$('s789FourthDownload');
 if(!count)return;
 var on=enabled();toggle.checked=on;
 if(!on){count.textContent='已停用';cost.textContent='¥0.00';status.textContent='第四套实验已关闭，不参与计算。';download.disabled=true;return}
 if(historyRows.length<20){count.textContent='等待历史数据';return}
 var pool=calculate();count.textContent=fmt(pool.length)+' 注';cost.textContent='¥'+(pool.length*.1).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
 status.textContent='已启用 · 单套投入 '+cost.textContent+' · 排除对数 '+(pairValues().join('＋')||'尚未选择');
 download.disabled=!pool.length;download.onclick=function(){
  var blob=new Blob([pool.join(' ')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='观数知微_实验第四套9码_'+(historyRows.length)+'期.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1200);
 };
}
function init(){
 var root=document.querySelector('#strategy789 .s789-sets');if(!root)return;
 if(!$('s789FourthCard')){
  var card=document.createElement('div');card.className='s789-set';card.id='s789FourthCard';
  card.style.border='1px solid #7db9e8';
  card.innerHTML='<div class="s789-settop">实验第四套 <strong>9码</strong></div><div class="s789-set-count" id="s789FourthCount">—</div><small>独立剩余注数</small><div class="s789-set-numbers"><span>万 012345697</span><span>千 124567893</span><span>百 013467895</span><span>十 012467893</span></div><label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-size:13px;font-weight:700"><input id="s789FourthToggle" type="checkbox" style="width:18px;height:18px;min-height:0">启用／停用第四套</label><div id="s789FourthCost" style="margin-top:8px;font-weight:800;color:#1769a5">¥0.00</div><small id="s789FourthStatus" style="display:block;margin:6px 0">等待历史数据</small><button type="button" class="s789-btn" id="s789FourthDownload" disabled style="margin-top:10px;width:100%">下载第四套TXT</button>';
  root.appendChild(card);
 }
 $('s789FourthToggle').checked=enabled();
 $('s789FourthToggle').onchange=function(){try{localStorage.setItem(KEY,this.checked?'1':'0')}catch(_){}draw()};
 ['s789SumMin','s789SumMax','s789PairA','s789PairB'].forEach(function(id){var el=$(id);if(el)el.addEventListener('change',draw)});
 document.querySelectorAll('#s789OddPatterns input,#s789BigPatterns input').forEach(function(el){el.addEventListener('change',draw)});
 if(Array.isArray(window.__GS_HISTORY_SNAPSHOT))historyRows=window.__GS_HISTORY_SNAPSHOT.slice();
 draw();
}
window.ExperimentalFourth={onHistoryChange:function(rows){historyRows=Array.isArray(rows)?rows.slice():[];draw()},refresh:draw};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();