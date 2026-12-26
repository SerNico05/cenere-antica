/* Mantieni le righe già create anche quando si svuota una barra. */
function statusPanel(selector,foe){
  const root=$(selector),title=document.createElement('header');
  if(foe)root.append(title);
  const rows=ailmentKeys.map(k=>{
    const row=document.createElement('div'),def=AILMENTS[k];
    row.style.color=def.color;row.innerHTML='<b></b><span></span><i></i>';
    root.append(row);return row
  });
  return target=>{
    const e=target&&statusOwner(target);
    if(!e?.ail||e.state=='dead'){root.hidden=true;return}
    let any=false;
    for(let i=0;i<rows.length;i++){
      const row=rows[i],k=ailmentKeys[i],s=e.ail[k];
      row.hidden=!s;if(!s)continue;
      any=true;
      const active=s.time>0,def=AILMENTS[k],r=resistance(target,k);
      const label=def.n+(active&&k=='bleed'?' · pausa':foe&&!active&&r?(r>0?' ↓':' ↑'):'');
      const value=active?Math.ceil(s.time)+' s':min(99,Math.floor(s.value))+'%';
      const [amount,name,bar]=row.children;
      row.classList.toggle('active',active);
      if(name.textContent!==label)name.textContent=label;
      if(amount.textContent!==value)amount.textContent=value;
      sx(bar,active?s.time/def.seconds:s.value/100)
    }
    root.hidden=!any;
    if(foe&&title.textContent!==target.T.n)title.textContent=target.T.n
  }
}
const selfStatus=statusPanel('#selfAil',false),foeStatus=statusPanel('#foeAil',true);

function statusGuide(back){
  const details={
    poison:'Perdi vita una volta al secondo per 8 secondi. Evita le pozze di Ulmarg.',
    frost:'Per 5 secondi ti muovi più lentamente e recuperi meno vigore. I nemici gelati si muovono più piano e rallentano i nuovi attacchi.',
    bleed:'Perdi subito una parte della vita. Per 3 secondi il sanguinamento non può ripetersi.',
    burn:'Perdi vita rapidamente per 4 secondi. I nemici di gelo sono deboli al fuoco e viceversa.',
    rot:'Per 7 secondi i colpi subiti infliggono il 20% di danni in più.'
  };
  const intro='Dopo 3 secondi senza nuovi colpi la barra inizia a svuotarsi. Bevi prima del 100% per azzerarla. Al falò svaniscono anche gli effetti attivi. Sul bersaglio ↓ indica resistenza e ↑ debolezza.';
  const home=()=>statusGuide(back);
  const items=ailmentKeys.map(k=>{
    const t=AILMENTS[k].n;
    const weapons=Object.keys(WPN).filter(id=>weaponAilments[id]?.[0]===k).map(id=>WPN[id].n);
    if(k=='burn')weapons.push('Palla di brace');
    const armor=Object.keys(armorWard).filter(id=>armorWard[id]===k).map(id=>ARMOR[id].n);
    const text=details[k]+'\n\nPuoi provocare questo effetto con '+weapons.join(' o ')+'.\nPer proteggerti indossa '+armor.join(' o ')+'. Ogni pezzo riduce l’accumulo del 15%.';
    return {t,r:'Resistenza '+(bonuses().wards[k]||0)+'%',f:()=>menu(t,text,[{t:'Indietro',f:home}],{back:home})}
  });
  menu('Alterazioni',intro,[...items,{t:'Indietro',f:back}],{back})
}
