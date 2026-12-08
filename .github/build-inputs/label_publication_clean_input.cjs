'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
function workload(snapshot){
 const {pr,files,comments,reviews}=snapshot;assert(pr&&Array.isArray(files)&&Array.isArray(comments)&&Array.isArray(reviews));
 assert.equal(pr.state,'open');assert.equal(pr.locked,false);assert.equal(pr.user.login,'mohanad-hafez');assert.equal(pr.base.repo.full_name,'mohanad-hafez/maui-label-checks');assert.equal(pr.head.repo.full_name,'mohanad-hafez/maui-label-checks');
 assert.equal(pr.comments,0,'Previous conversation changes the input');assert.equal(pr.review_comments,0,'Previous inline diagnosis changes the input');assert.equal(comments.length,0);assert.equal(reviews.length,0,'Submitted reviews cannot be silently erased');assert.deepEqual(pr.labels,[]);assert.equal(files.length,pr.changed_files,'Incomplete file acquisition');
 assert.equal(pr.maintainer_can_modify,false);assert.equal(pr.draft,true);assert.match(pr.base.sha,/^[a-f0-9]{40}$/);assert.match(pr.head.sha,/^[a-f0-9]{40}$/);
 assert(files.every(x=>typeof x.filename==='string'&&typeof x.patch==='string'),'Missing full source PR patch');
 return{title:pr.title,body:pr.body,base:pr.base.sha,head:pr.head.sha,draft:pr.draft,author:pr.user.login,maintainer_can_modify:pr.maintainer_can_modify,files:files.map(f=>({filename:f.filename,status:f.status,additions:f.additions,deletions:f.deletions,changes:f.changes,patch:f.patch}))};
}
function fingerprint(value){return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');}
function assertEquivalent(snapshot,expected){const value=workload(snapshot);assert.deepEqual(value,expected,'Task inputs differ from the frozen source workload');return{sha256:fingerprint(value),value};}
module.exports={workload,fingerprint,assertEquivalent};
