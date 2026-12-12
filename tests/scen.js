const e=require('../engine.js');
function show(name,I){const o=e.compute(I);console.log('==',name,JSON.stringify(o.result),'AGI',o.facts.AGI,'TI',o.facts.TI);for(const k in o.lines){const l=o.lines[k]; if(l.v) console.log('  ',l.no,l.label,l.v,'|',l.src);} if(o.pending.length)console.log('  PENDING',o.pending); if(o.notes.length)console.log('  NOTES',o.notes); console.log('  FORMS',Object.keys(o.forms).join(', '));}
show('A single 45k',{year:'2026',fs:'S',ageYou:30,w2:[{b1:45000,b2:4000}]});
show('B HOH 2 kids 30k',{year:'2026',fs:'HOH',ageYou:30,w2:[{b1:30000,b2:1200}],deps:[{age:5,months:12,ssn:true},{age:8,months:12,ssn:true}]});
show('C MFJ retirees',{year:'2026',fs:'MFJ',you65:true,sp65:true,ageYou:68,ageSp:66,ssa:[{b5:30000}],r:[{b1:40000,b2a:40000,b4:4000,code:'7'}],int:[{b1:2000}]});
show('D 2025 single overtime+tips',{year:'2025',fs:'S',ageYou:28,tipOccupation:true,w2:[{b1:52000,b2:5000,tt:4000,tp:6000}]});
show('E MFJ qual div',{year:'2026',fs:'MFJ',ageYou:40,ageSp:40,w2:[{b1:120000,b2:15000}],div:[{b1a:8000,b1b:6000,b2a:3000}],sli:2500,deps:[{age:15,months:12,ssn:true},{age:18,months:12,ssn:true,student:true}]});
