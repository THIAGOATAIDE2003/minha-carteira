/* Brent: contrato da frente (frente/venceBrent em js/mercado-visao.js). Uso: node tests/frente.js */
const fs=require('fs');eval(fs.readFileSync(__dirname+'/../js/mercado-visao.js','utf8').split('\n').filter(l=>/^function (venceBrent|frente)/.test(l)).join('\n'));
const D=(s)=>Date.parse(s+'T15:00:00Z');const ok=(a,b)=>{if(a!==b){console.log('✗',a,b);process.exitCode=1}};
ok(frente('BZ=F',D('2026-11-30')),'BZG27.NYM');ok(frente('BZ=F',D('2026-11-27')),'BZF27.NYM');ok(frente('BZ=F',D('2026-12-31')),'BZH27.NYM');ok(frente('GC=F'),'GC=F');
ok(new Date(venceBrent(2027,7)).toISOString().slice(0,10),'2027-05-28');ok(new Date(venceBrent(2026,10)).toISOString().slice(0,10),'2026-08-28');
// igual ao Python em 10 anos
/* opcional: compara com o robô (repositório privado) quando a pasta existir */
const P=__dirname+'/../../minha-carteira-dados/scripts';if(fs.existsSync(P)){const {execSync}=require('child_process');const py=execSync(`cd '${P}' && python3 -c "
import contratos as c;from datetime import date
print(','.join(c.frente('BZ=F',date.fromordinal(date(2026,1,1).toordinal()+k)) for k in range(3653)))"`).toString().trim().split(',');
let dif=0;for(let k=0;k<3653;k++){const ms=Date.UTC(2026,0,1)+k*864e5+15*3600e3;if(frente('BZ=F',ms)!==py[k])dif++}ok(dif,0);console.log('10 anos iguais ao robô')}
if(!process.exitCode)console.log('✓ Brent: contrato da frente ok');
