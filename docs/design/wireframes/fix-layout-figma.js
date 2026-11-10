const rootIds=["2:266","2:267","2:268","2:269","2:270","2:271","2:272","2:273","2:274","2:275"];
const names=["Home / Mobile 375","Questions / Mobile 375","Results specimen / Mobile 375","Insufficient data / Mobile 375","Builder / Mobile 375","Restore issues / Mobile 375","Navigation / Mobile 375","Home / Desktop 1280","Results specimen / Desktop 1280","IA / Three journeys and route-state map"];
const roots=await Promise.all(rootIds.map(id=>figma.getNodeByIdAsync(id)));
const texts=roots.flatMap(r=>r.findAllWithCriteria({types:["TEXT"]}));const fonts=new Map();
for(const t of texts)for(const s of t.getStyledTextSegments(["fontName"]))fonts.set(JSON.stringify(s.fontName),s.fontName);
await Promise.all([...fonts.values()].map(f=>figma.loadFontAsync(f)));
const mutated=[];
for(let i=0;i<roots.length;i++){const r=roots[i];r.name=names[i];mutated.push(r.id);for(const t of r.findAllWithCriteria({types:["TEXT"]})){let a=t.parent,inInstance=false;while(a&&a!==r){if(a.type==="INSTANCE"){inInstance=true;break}a=a.parent}if(!inInstance){t.textAutoResize="HEIGHT";t.layoutSizingVertical="HUG";mutated.push(t.id)}}}
for(const r of roots)for(const b of r.findAllWithCriteria({types:["INSTANCE"]})){if(!b.name.startsWith("Action / "))continue;const label=b.name.slice(9);if(["Help me choose","Review starting stacks","Customize this stack","Copy stack link","Copy only restored choices"].includes(label))continue;b.fills=[{type:"SOLID",color:{r:1,g:1,b:1}}];b.strokes=[{type:"SOLID",color:{r:.55,g:.55,b:.55}}];b.strokeWeight=1;mutated.push(b.id);for(const t of b.findAllWithCriteria({types:["TEXT"]})){t.fills=[{type:"SOLID",color:{r:.12,g:.12,b:.12}}];mutated.push(t.id)}}
const checks=[];for(const r of roots){const overlaps=[];for(const p of [r,...r.findAll(n=>n.type==="FRAME")]){if(p.layoutMode!=="VERTICAL")continue;const c=p.children.filter(n=>n.visible&&n.layoutPositioning!=="ABSOLUTE");for(let i=1;i<c.length;i++)if(c[i-1].y+c[i-1].height>c[i].y+.5)overlaps.push([c[i-1].id,c[i].id]);}checks.push({id:r.id,name:r.name,width:r.width,height:r.height,overlaps});}
return {mutatedNodeIds:mutated,checks};
