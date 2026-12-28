'use strict';
// Single exact catalog for price display, calculator and validated server quote selection.
const PILOT_TARIFF='qwen4-20261224-packages-v3';
const PILOT_PACKAGES=Object.freeze(Object.fromEntries([
 ['usd1',100,8233,1000000000],['usd5',500,41166,5000000000],['usd10',1000,82332,10000000000]
].map(([packageId,usdCents,rubKopecks,packageNano])=>[packageId,Object.freeze({packageId,usdCents,rubKopecks,currency:'RUB',pilotOnly:true,fxDate:'2026-12-24',fxRubPerUsd:'82.3316',tariffId:PILOT_TARIFF,packageNano,inputNanoPerToken:500,outputNanoPerToken:1000})])));
const getPilotPackage=id=>Object.hasOwn(PILOT_PACKAGES,id)?PILOT_PACKAGES[id]:null;
const packageRadios=[...document.querySelectorAll('input[name="pilotPackage"]')];
const selectedPilotPackage=()=>getPilotPackage(packageRadios.find(x=>x.checked)?.value);
const packageDollars=p=>'$'+String(p.usdCents/100),packageRubles=p=>(p.rubKopecks/100).toFixed(2).replace('.',',')+' ₽';
const input=document.querySelector('#inputTokens'),output=document.querySelector('#outputTokens'),cost=document.querySelector('#cost'),estimate=document.querySelector('#budgetEstimate'),remaining=document.querySelector('#sampleRemaining'),balanceLabel=document.querySelector('#sampleBalanceLabel'),balanceIntro=document.querySelector('#calcBalanceIntro'),error=document.querySelector('#calcError'),copy=document.querySelector('#copyCalculation'),copyStatus=document.querySelector('#copyStatus');
const MAX=100000000,INPUT=500,OUTPUT=1000; // Exact integer USD nanos: owner-approved Ares tariff.
let current=null;
const formatInt=n=>n.toLocaleString('ru-RU');
function money(n){const whole=Math.floor(n/1000000000),fraction=String(n%1000000000).padStart(9,'0').replace(/0+$/,'');return '$'+whole+(fraction?'.'+fraction:'')}
function valid(field){return field.value!==''&&Number.isSafeInteger(field.valueAsNumber)&&field.valueAsNumber>=0&&field.valueAsNumber<=MAX&&field.validity.valid}
function update(){
 copyStatus.textContent='';
 const preview=document.querySelector('#estimate');preview.textContent='Выбери сумму для расчёта.';
 const chosen=selectedPilotPackage(),pkg=chosen||PILOT_PACKAGES.usd1,balance=pkg.packageNano,label=packageDollars(pkg);
 document.querySelector('#pilotHeadlineUsd').textContent=chosen?label:'от $1';
 document.querySelector('#pilotHeadlineRub').textContent=chosen?'≈ '+packageRubles(pkg):'≈ 82,33–823,32 ₽';
 balanceIntro.textContent=chosen?'Для примера выбран пакет '+label+'.':'Для примера взят баланс $1.';
 balanceLabel.textContent='Пример остатка из '+label;
 const a=valid(input),b=valid(output);
 input.setAttribute('aria-invalid',String(!a));output.setAttribute('aria-invalid',String(!b));
 if(!a||!b){preview.textContent='Проверь количество токенов в калькуляторе.';current=null;error.textContent='Введи целые числа от 0 до 100 000 000.';cost.textContent='—';remaining.textContent='—';estimate.textContent='Расчёт недоступен.';copy.disabled=true;return}
 error.textContent='';
 const i=input.valueAsNumber,o=output.valueAsNumber,units=i*INPUT+o*OUTPUT;current={i,o,units,balance,label};
 cost.textContent=money(units);
 remaining.textContent=units>balance?'Недостаточно':money(balance-units);
 estimate.textContent=units===0?'При нулевом объёме стоимость равна нулю.':units>balance?'Условного баланса '+label+' не хватило бы на такой запрос.':'Условного баланса '+label+' хватило бы на '+formatInt(Math.floor(balance/units))+' таких запросов.';
 if(chosen)preview.textContent=(units>0&&units<=balance?'Запросов на '+label+' — '+formatInt(Math.floor(balance/units))+'.':estimate.textContent)+
  " В каждом запросе "+formatInt(i)+" входных и "+formatInt(o)+" выходных токенов.";
 copy.disabled=false;
}
input.addEventListener('input',update);output.addEventListener('input',update);for(const r of packageRadios)r.addEventListener('change',update);
copy.addEventListener('click',async()=>{
 if(!current)return;
 const r=current;
 const text='Расчёт Qwen4 35B A3B по тарифу Ares от 24.12.2026: '+formatInt(r.i)+' входных / '+formatInt(r.o)+' выходных токенов ≈ '+money(r.units)+'. Пример остатка из '+r.label+': '+(r.units>r.balance?'недостаточно средств':money(r.balance-r.units))+'. Справочный расчёт, не личный баланс и не заказ.';
 try{await navigator.clipboard.writeText(text);copyStatus.textContent='Расчёт скопирован.'}catch{copyStatus.textContent='Копирование недоступно. Выдели значение вручную.'}
});
update();
