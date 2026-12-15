export function operatingMargin(revenue,expenses){
  if(!Number.isFinite(revenue)||revenue<=0||!Number.isFinite(expenses)||expenses<0)return null;
  const profit=revenue-expenses;
  const ratio=profit/revenue;
  return Number.isFinite(ratio)?{profit,ratio}:null;
}

export function lodgingMetrics(available,sold,revenue){
  if(!Number.isSafeInteger(available)||available<=0||!Number.isSafeInteger(sold)||sold<0||sold>available||
      !Number.isFinite(revenue)||revenue<0||(!sold&&revenue))return null;
  const occupancy=sold/available;
  return {occupancy,adr:sold?revenue/sold:null,revpar:revenue/available};
}

const form=globalThis.document?.querySelector('[data-commercial-tool]');
if(form){
  const locale=document.documentElement.lang==='zh-Hans'?'zh-CN':document.documentElement.lang+'-CA';
  const money=new Intl.NumberFormat(locale,{style:'currency',currency:'CAD'});
  const percent=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2});
  const output=form.querySelector('output');
  form.addEventListener('input',()=>{output.value='';});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const revenue=form.elements.revenue.valueAsNumber;
    if(form.dataset.commercialTool==='hotel'){
      const result=lodgingMetrics(form.elements.available.valueAsNumber,form.elements.sold.valueAsNumber,revenue);
      output.value=result?[form.dataset.occupancy+' '+percent.format(result.occupancy),
        form.dataset.adr+' '+(result.adr===null?'—':money.format(result.adr)),
        form.dataset.revpar+' '+money.format(result.revpar)].join(' · '):form.dataset.invalid;
    }else{
      const result=operatingMargin(revenue,form.elements.expenses.valueAsNumber);
      output.value=result
        ? form.dataset.profit+' '+money.format(result.profit)+' · '+form.dataset.margin+' '+percent.format(result.ratio)
        : form.dataset.invalid;
    }
  });
  form.querySelector('button').disabled=false;
}
