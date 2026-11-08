const fs=require('node:fs');
function explicitPlatforms(body){
 const fields=[...body.matchAll(/^### Affected platforms\s*\r?\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)];
 if(fields.length!==1)return {status:'defer',labels:[],reason:'Missing or duplicate affected-platform field'};
 const value=fields[0][1].trim();const mapping=new Map([['android','platform/android'],['ios','platform/ios'],['windows','platform/windows'],['macos','platform/macos'],['mac catalyst','platform/macos']]);
 const labels=new Set();
 for(const fragment of value.split(/[,;\r\n]+/).map(s=>s.trim()).filter(Boolean)){
  const key=fragment.toLowerCase();if(mapping.has(key)){labels.add(mapping.get(key));continue;}
  if(key==='tizen'||/^(_no response_|all platforms|every platform|cross-platform)$/i.test(key))continue;
  if(/\b(android|ios|windows|macos|mac catalyst|tizen)\b/i.test(fragment))return {status:'defer',labels:[],reason:'Platform named with qualifiers; retain judgment'};
 }
 return {status:'explicit',labels:[...labels].sort()};
}
async function applyPlatform({github,context,issueNumber,expectedBodyHash,sha256}){
 const result={status:'reading',model_calls:0};const save=()=>fs.writeFileSync('maui-platform-result.json',JSON.stringify(result,null,2)+'\n');save();
 if(context.repo.owner!=='mohanad-hafez'||context.repo.repo!=='maui-label-checks')throw Error('Owned fork required');
 const issue=(await github.rest.issues.get({...context.repo,issue_number:issueNumber})).data;
 if(issue.pull_request)throw Error('Issue-only component');if(sha256(issue.body)!==expectedBodyHash)throw Error('Captured issue changed');
 const existing=issue.labels.map(l=>l.name);if(existing.filter(x=>x.startsWith('area-')).length!==1)throw Error('Retained area judgment required before platform component');
 const plan=explicitPlatforms(issue.body);result.before=issue;result.plan=plan;save();if(plan.status==='defer'){result.status='deferred';save();return;}
 for(const label of plan.labels)await github.rest.issues.getLabel({...context.repo,name:label});
 const missing=plan.labels.filter(x=>!existing.includes(x));if(!missing.length){result.status='noop';save();return;}
 result.status='delivery_started';save();try{const response=await github.rest.issues.addLabels({...context.repo,issue_number:issueNumber,labels:missing});result.after=response.data;result.status='applied';}catch(e){result.status='delivery_uncertain';result.error={message:e.message,status:e.status};throw e}finally{save();}
}
module.exports={explicitPlatforms,applyPlatform};
