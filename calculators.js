/* Pure calculation functions, usable in Node and browsers. No network access. */
(function (root) {
  'use strict';
  const pct = x => x / 100;
  const ratio = (a,b) => b > 0 ? a / b : null;
  const api = {
    compliance: ({fixed, small, large}) => ({smallUnit:ratio(fixed,small),largeUnit:ratio(fixed,large),ratio: ratio(large,small)}),
    workflow: ({users,tasksPerDay,days,calls,inputTokens,outputTokens,inputPrice,outputPrice,reviewMinutes,rate,accept,other}) => {
      const tasks=users*tasksPerDay*days, totalCalls=tasks*calls;
      const perCall=(inputTokens*inputPrice+outputTokens*outputPrice)/1e6;
      const inference=totalCalls*perCall, reviewHours=tasks*reviewMinutes/60, review=reviewHours*rate;
      const total=inference+review+other, accepted=tasks*pct(accept);
      return {tasks,totalCalls,perCall,inference,reviewHours,review,total,accepted,unit:ratio(total,accepted)};
    },
    tco: ({cloud,initial,local,months}) => {
      const cloudTotal=cloud*months, localTotal=initial+local*months, savings=cloudTotal-localTotal;
      return {cloudTotal,localTotal,savings,breakEven:cloud>local?initial/(cloud-local):null};
    },
    memory: ({parameters,bits}) => ({gb:parameters*bits/8,gib:parameters*bits/8*1e9/2**30}),
    zero: ({n,confidence}) => {
      if (!Number.isInteger(n)||n<1||confidence<=0||confidence>=100) return {exact:null,approx:null};
      const logAlpha=Math.log1p(-pct(confidence));
      return {exact:-Math.expm1(logAlpha/n)*100,approx:-logAlpha/n*100};
    },
    capacity: ({hours,eligible,reduction,recovery}) => {
      const eligibleHours=hours*pct(eligible), gross=eligibleHours*pct(reduction), usable=gross*pct(recovery);
      return {eligibleHours,gross,usable,share:ratio(usable*100,hours)};
    },
    roi: ({volume,before,after,recovery,rate,initial,recurring,months}) => {
      const gross=volume*(before-after)/60, usable=gross<0?gross:gross*pct(recovery);
      const monthly=usable*rate, net=monthly-recurring, cost=initial+recurring*months, value=monthly*months;
      const economicROI=ratio((value-cost)*100,cost), breakEven=net>0?initial/net:null;
      return {gross,usable,monthly,net,cost,value,netHorizon:value-cost,economicROI,breakEven,threshold:gross*rate>0&&months>0?(initial/months+recurring)/(gross*rate)*100:null};
    },
    score: ({weights,ratings,gates}) => {
      const sum=weights.reduce((a,b)=>a+b,0);
      const valid=sum>0&&weights.every(w=>Number.isFinite(w)&&w>=0)&&ratings.length===weights.length&&ratings.every(r=>r!==null&&Number.isFinite(r)&&r>=1&&r<=5);
      const value=valid?weights.reduce((a,w,i)=>a+w*ratings[i]/5,0)*100/sum:null;
      return {value,weightSum:sum,status:gates.includes('fail')?'Failed gate':gates.some(g=>g!=='pass')?'Unresolved gates':'Eligible for consideration'};
    }
  };
  if (typeof module==='object' && module.exports) module.exports=api; else root.Calculators=api;
})(typeof globalThis==='object'?globalThis:this);
