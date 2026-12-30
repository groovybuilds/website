import test from "node:test";
import assert from "node:assert/strict";
import {defaultSelection,estimateBudget,formatPlanningRange,inquiryHref,projectFromQuery,PROJECT_TYPES,PROJECTS,PRICING_MODEL,selectionSummary} from "../lib/remodel-budget.ts";
test("default bands and kitchen premium anchor",()=>{
  assert.deepEqual(estimateBudget(defaultSelection("hall-bath")).estimate,{low:30000,high:45000});
  assert.equal(estimateBudget(defaultSelection("primary-bath")).estimate.low,35000);
  assert.equal(estimateBudget(defaultSelection("kitchen")).estimate.low,45000);
  assert.equal(estimateBudget({...defaultSelection("kitchen"),finish:"premium"}).estimate.low,55000);
});
test("all 108 known full-remodel combinations produce a range with additive breakdown",()=>{
  let count=0;
  for(const project of PROJECT_TYPES)
    for(const size of ["compact","typical","large"])
      for(const layout of ["same","moderate"])
        for(const finish of ["quality","premium","custom"])
          for(const complexity of ["none","features"]){
            const r=estimateBudget({project,size,layout,scope:"full",finish,complexity});
            assert.equal(r.kind,"range"); assert.ok(r.estimate.high>=r.estimate.low);
            assert.deepEqual(r.estimate,r.breakdown.reduce((sum,row)=>({low:sum.low+row.amount.low,high:sum.high+row.amount.high}),{low:0,high:0}));
            count++;
          }
  assert.equal(count,108);
});
test("size, layout, finish and specialty pricing change independently and reversibly",()=>{
 for(const project of PROJECT_TYPES){
  const initial=defaultSelection(project);
  const base=estimateBudget(initial).estimate;
  assert.ok(estimateBudget({...initial,size:"compact"}).estimate.high<base.high);
  assert.ok(estimateBudget({...initial,size:"large"}).estimate.low>base.low);
  for(const options of [{layout:"moderate"},{finish:"premium"},{finish:"custom"},{complexity:"features"}]){
   assert.ok(estimateBudget({...initial,...options}).estimate.low>base.low);
  }
  assert.ok(estimateBudget({...initial,finish:"custom"}).estimate.low>estimateBudget({...initial,finish:"premium"}).estimate.low);
  assert.deepEqual(estimateBudget(initial).estimate,base);
 }
});
test("stacked kitchen selections",()=>{
  const r=estimateBudget({...defaultSelection("kitchen"),size:"large",layout:"moderate",finish:"premium",complexity:"features"});
  assert.deepEqual(r.estimate,{low:79000,high:122000});assert.equal(r.breakdown.length,4);
});
test("unknown and out-of-scope work still requires consultation",()=>{
 for(const project of PROJECT_TYPES)for(const options of [{size:"unsure"},{layout:"major"},{scope:"selective"},{scope:"unsure"},{complexity:"conditions"}]){
  const r=estimateBudget({...defaultSelection(project),...options,finish:"premium"});assert.equal(r.kind,"consultation");assert.equal(r.estimate,null);assert.ok(r.reasons.length);
 }
});
test("sizes and contact links remain correct",()=>{
 assert.deepEqual(PROJECTS["hall-bath"].sizes,["Under 40 sq ft","40–60 sq ft","Over 60 sq ft"]);
 assert.equal(projectFromQuery("kitchen"),"kitchen");assert.equal(projectFromQuery("invalid"),"hall-bath");
 assert.equal(inquiryHref("kitchen"),"/contact?service=kitchens");
 assert.equal(inquiryHref("primary-bath"),"/contact?service=bathrooms");
 assert.match(selectionSummary(defaultSelection("kitchen")),/120–220 sq ft/);
 assert.equal(formatPlanningRange({low:55000,high:80000}),"$55,000–$80,000");
});
