// The production JS supports evaluating its geometry engine without the DOM.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({ console, assert });
const data = fs.readFileSync(path.join(root, 'dist', 'delhi-data.js'), 'utf8');
const app = fs.readFileSync(path.join(root, 'dist', 'app.js'), 'utf8');
vm.runInContext(data + '\n' + app + `
const cases = [
  ['star', makeStar(1), 5, 16, 0],
  ['star 2×2', makeStar(2), 5, 64, 0],
  ['star 3×3', makeStar(3), 5, 144, 0],
  ['maple', makeMaple(1), 5, 40, 8*(5*Math.sqrt(2)-7)],
  ['maple 2×2', makeMaple(2), 5, 144, 8*(5*Math.sqrt(2)-7)],
  ['Delhi', makeDelhi(1), 7, 72, 8*(7*(Math.sqrt(3)-1)-5)],
  ['Delhi rosette', makeDelhi(7), 7, 468, 8*(7*(Math.sqrt(3)-1)-5)],
];
for(const [name, g, s, expected, err] of cases){
  assignLayers(g);
  let la=analyzeLayers(g), p=g.nodes.map(p=>p.map(x=>x*s)), spans=g.edges.map(e=>closestSpan(e.f*s,true));
  let fit=stats(g,p,spans,p,.5); let q=solveGraph(g,p,spans); let relaxed=stats(g,p,spans,q,.5);
  assert.equal(g.edges.length,expected,name+' edge count');
  assert.equal(la.conflicts,0,name+' layered joint conflicts');
  assert.ok(Math.abs(fit.max-err)<1e-5,name+' length mismatch');
  assert.ok(relaxed.maxRes<=fit.max+1e-6,name+' free-joint fit residual');
  for (const e of g.edges) assert.ok(Math.abs(Math.hypot(...g.nodes[e.a].map((x,i)=>x-g.nodes[e.b][i]))-e.f)<1e-6,name+' edge factor');
  console.log(name.padEnd(16),String(g.edges.length).padStart(3),'links; max error',fit.max.toFixed(3),'mm; free-fit residual',relaxed.maxRes.toFixed(5),'mm');
}
assert.equal(makeDelhi(1).nodes.length,48);
assert.equal(closestSpan(4.04,true),4);
assert.equal(PLATES.get(4),'78329');
assert.equal(closestSpan(6.1,false),7);
assert.equal(makeOther('6').edges.length,6);
assert.equal(makeOther('rosette').edges.length,24);
let sample=graph(); segment(sample,[0,0],[1,0]); segment(sample,[1,0],[1,1]); segment(sample,[1,0],[0,0]);
assert.equal(sample.edges.length,2,'merge undirected duplicate links');
assignLayers(sample); assert.equal(analyzeLayers(sample).conflicts,0);
console.log('All regression checks passed.');
`,ctx,{filename:'geometry-regression.js'});
