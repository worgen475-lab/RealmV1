(() => {
  "use strict";
  const app = document.getElementById("app");
  const names = ["Azure Moonblade","Crimson Viper","Jade Phoenix","Shadow Lotus","Storm Sovereign","Celestial Fox","Obsidian Wolf","Silver Crane","Frostbound Sage","Ember Wraith","Golden Serpent","Void Wanderer","Lotus Reaper","Thunder Monk","Scarlet Tempest"];
  const factions = ["Immortal","Demonic"];
  const elements = ["Fire","Water","Wood"];
  const heavenRates = {0:0,1:0.02,2:0.05,3:0.07,4:0.10,5:0.15};
  const symbols = {Fire:"🔥",Water:"💧",Wood:"🌿"};
  const beats = {Fire:"Wood",Water:"Fire",Wood:"Water"};
  let state = {};
  function freshState(){return {screen:"setup",player:{level:"",power:0,faction:"Immortal",heavenLevel:0},opponent:null,match:1,turn:0,playerWins:0,oppWins:0,history:[],turnResults:[],last:"",lastResult:null,selectedFaction:"Immortal"};}
  state = freshState();
  const fmt = n => Math.round(n).toLocaleString();
  const pick = arr => arr[Math.floor(Math.random()*arr.length)];
  function isMysticArtLevel(level){
    // Accept plain 15/16/17 as well as labels such as "Lv.15 T3".
    const matches = String(level).match(/\d+/g) || [];
    return matches.some(value => ["15","16","17"].includes(value));
  }
  function randomOpponentHeavenLevel(level){
    const normalized=String(level).match(/\d+/g)||[];
    const is16=normalized.includes("16"), is17=normalized.includes("17");
    if(is16){
      // Level 16: 95% chance of Heaven Formation 3–5; otherwise 0–2.
      return Math.random()<.95 ? 3+Math.floor(Math.random()*3) : Math.floor(Math.random()*3);
    }
    if(is17){
      // Level 17: 96% chance of Heaven Formation 4–5; otherwise 0–3.
      return Math.random()<.96 ? 4+Math.floor(Math.random()*2) : Math.floor(Math.random()*4);
    }
    return Math.floor(Math.random()*6);
  }
  function formationRate(fighter){
    return fighter.heavenCustom ? Math.max(0,Math.min(100,Number(fighter.heavenCustomPercent)||0))/100 : heavenRates[fighter.heavenLevel];
  }
  function makeOpponent(){
    const same = Math.random()<.5;
    const faction = same ? state.player.faction : (state.player.faction==="Immortal"?"Demonic":"Immortal");
    const pct = same ? .05 : .10;
    const min = state.player.power*(1-pct), max = state.player.power*(1+pct);
    const power = Math.round(min+Math.random()*(max-min));
    const heavenLevel = randomOpponentHeavenLevel(state.player.level);
    // Eligible random opponents independently roll for the Water Mystic Art (95% chance).
    const waterMysticArt = isMysticArtLevel(state.player.level) && Math.random()<.95;
    return {name:pick(names),faction,power,heavenLevel,level:state.player.level,waterMysticArt};
  }
  function beginMatch(matchNo){
    state.match=matchNo;state.turn=0;state.playerWins=0;state.oppWins=0;state.opponent=makeOpponent();state.last="";state.lastResult=null;state.turnResults=[];
    state.screen="battle";render();
  }
  function start(){
    const level=document.getElementById("level").value.trim();
    const power=Number(document.getElementById("power").value);
    if(!level || !Number.isFinite(power) || power<=0){alert("Please enter your cultivation level and a valid power greater than zero.");return;}
    const heavenChoice=document.getElementById("heavenLevel").value;
    const heavenCustom=heavenChoice==="custom";
    const heavenLevel=heavenCustom?0:Number(heavenChoice);
    const customInput=document.getElementById("heavenCustomPercent");
    const heavenCustomPercent=heavenCustom?Number(customInput?.value):0;
    if(heavenCustom && (!Number.isFinite(heavenCustomPercent)||heavenCustomPercent<0||heavenCustomPercent>100)){alert("Enter a custom Heaven Formation percentage from 0 to 100.");return;}
    const waterMysticArt=isMysticArtLevel(level) && document.getElementById("waterMysticArt")?.checked===true;
    state.player={level,power,faction:state.selectedFaction,heavenLevel,heavenCustom,heavenCustomPercent,waterMysticArt};
    state.history=[];
    beginMatch(1);
  }
  function outcome(playerEl,oppEl){
    const playerAdv=beats[playerEl]===oppEl;
    const oppAdv=beats[oppEl]===playerEl;
    const sameFaction=state.player.faction===state.opponent.faction;
    const advantageRate=sameFaction?0.05:0.10;
    // Magic Spell is the elemental matchup modifier. The faction matchup
    // determines its size: same faction = 5%, Immortal vs. Demonic = 10%.
    // The advantaged element gains the modifier; the disadvantaged element loses it.
    const playerMagicRate=playerAdv?advantageRate:oppAdv?-advantageRate:0;
    const opponentMagicRate=oppAdv?advantageRate:playerAdv?-advantageRate:0;
    const playerMagicSpell=state.player.power*playerMagicRate;
    const opponentMagicSpell=state.opponent.power*opponentMagicRate;

    // Keep Foundation as the unmodified base. Apply Magic Spell next.
    const playerAfterMagic=state.player.power+playerMagicSpell;
    const opponentAfterMagic=state.opponent.power+opponentMagicSpell;

    // Water Mystic Art adds +5% ATK only on turns where that fighter uses Water.
    // It is a separate bonus line and is included before Heaven Formation.
    const playerWaterArtBonus=(playerEl==="Water" && state.player.waterMysticArt)?state.player.power*.05:0;
    const opponentWaterArtBonus=(oppEl==="Water" && state.opponent.waterMysticArt)?state.opponent.power*.05:0;
    const playerAfterArt=playerAfterMagic+playerWaterArtBonus;
    const opponentAfterArt=opponentAfterMagic+opponentWaterArtBonus;

    // Heaven Formation is added after Magic Spell and any active Water Mystic Art.
    const playerFormationRate=formationRate(state.player);
    const opponentFormationRate=formationRate(state.opponent);
    const playerFormationBonus=playerAfterArt*playerFormationRate;
    const opponentFormationBonus=opponentAfterArt*opponentFormationRate;
    const playerFinal=playerAfterArt+playerFormationBonus;
    const opponentFinal=opponentAfterArt+opponentFormationBonus;

    const winner=Math.abs(playerFinal-opponentFinal)<0.000001
      ?(Math.random()<.5?"player":"opponent")
      :(playerFinal>opponentFinal?"player":"opponent");

    return {
      winner,playerElement:playerEl,opponentElement:oppEl,
      playerBase:state.player.power,opponentBase:state.opponent.power,
      playerFormation:state.player.heavenLevel,opponentFormation:state.opponent.heavenLevel,
      playerMagicSpell,opponentMagicSpell,
      playerMagicRate,opponentMagicRate,
      playerWaterArtBonus,opponentWaterArtBonus,
      playerFormationBonus:Math.round(playerFormationBonus),opponentFormationBonus:Math.round(opponentFormationBonus),
      playerFormationRate,opponentFormationRate,playerCustomFormation:!!state.player.heavenCustom,
      playerAfterMagic,opponentAfterMagic,playerAfterArt,opponentAfterArt,
      playerFinal,opponentFinal,sameFaction,playerAdv,opponentAdv:oppAdv,
      advantageRate
    };
  }
  function choose(el){
    if(state.screen!=="battle" || state.turn>=3)return;
    const enemy=pick(elements), result=outcome(el,enemy), winner=result.winner;
    state.turn++;
    if(winner==="player")state.playerWins++;else state.oppWins++;
    state.lastResult=result;
    state.turnResults.push({turn:state.turn,result,opponentName:state.opponent.name,playerElement:el,opponentElement:enemy});
    state.last=`Turn ${state.turn}: You chose ${el} ${symbols[el]} · ${state.opponent.name} chose ${enemy} ${symbols[enemy]}. ${winner==="player"?"You won this turn!":"Opponent won this turn."}`;
    state.history.push(state.last);
    if(state.turn===3){
      const won=state.playerWins>=2;
      state.history.push(`Match ${state.match}: ${won?"VICTORY":"DEFEAT"} (${state.playerWins}–${state.oppWins})`);
      if(!won){state.screen="defeat";}
      else if(state.match===1){state.screen="between";}
      else {state.screen="streak";}
    }
    render();
  }
  function continueSecond(){beginMatch(2);}
  function retry(){state=freshState();render();}
  function continueStreak(){beginMatch(1);}
  function factionCard(f){return `<button type="button" class="faction ${state.selectedFaction===f?"selected":""}" data-faction="${f}"><strong>${f==="Immortal"?"☯":"☠"} ${f}</strong><small>${f==="Immortal"?"Path of the righteous":"Path of the demonic"}</small></button>`;}
  function setupView(){const eligible=isMysticArtLevel(state.player.level);return `<section class="panel"><h2>✦ Enter the Realm</h2><div class="grid"><div class="field"><label for="level">Cultivation Level</label><input id="level" placeholder="e.g. 15, 16, 17 or Nascent Soul" value="${escapeHtml(state.player.level||"")}"></div><div class="field"><label for="power">Foundation / Base Power</label><input id="power" type="number" min="1" placeholder="e.g. 125000" value="${state.player.power||""}"></div><div class="field"><label for="heavenLevel">Your Heaven Formation</label><select id="heavenLevel">${[0,1,2,3,4,5].map(l=>`<option value="${l}" ${!state.player.heavenCustom&&Number(state.player.heavenLevel??0)===l?"selected":""}>${l===0?"None — 0%":`Level ${l} — ${heavenRates[l]*100}%`}</option>`).join("")}<option value="custom" ${state.player.heavenCustom?"selected":""}>Custom percentage</option></select><div class="field custom-heaven-field" id="customHeavenField" style="${state.player.heavenCustom?"display:flex":"display:none"}"><label for="heavenCustomPercent">Custom Heaven Formation (%)</label><input id="heavenCustomPercent" type="number" min="0" max="100" step="0.01" placeholder="e.g. 12.5" value="${state.player.heavenCustomPercent??""}"><small class="hint">Enter a custom bonus from 0% to 100%.</small></div></div><div class="field mystic-field" id="waterArtField" style="${eligible?"":"display:none"}"><label for="waterMysticArt">Water Mystic Art</label><label class="mystic-toggle"><input id="waterMysticArt" type="checkbox" ${state.player.waterMysticArt?"checked":""}><span>🌊 Equipped — Water ATK +5%</span></label><small class="hint">Available only at cultivation levels 15, 16, and 17. The bonus activates only when you choose Water.</small></div></div><h3 style="margin-top:22px">Choose Your Path</h3><div class="factions">${factionCard("Immortal")}${factionCard("Demonic")}</div><button class="btn" id="start">Find Opponent</button><p class="hint">Foundation is your base power. Magic Spell applies the elemental matchup modifier. Water Mystic Art adds +5% of base power when Water is used. Heaven Formation is calculated afterward. Eligible random opponents independently have a 95% chance to possess the Water Mystic Art. At level 16, opponents have a 95% chance of Heaven Formation 3–5; at level 17, a 96% chance of Heaven Formation 4–5.</p></section>`;}
  function fighterCard(player){
    const f=player?state.player:state.opponent;
    return `<div class="fighter ${player?"":"opponent"}"><div class="tag">${player?"Your cultivation":"Random opponent"}</div><h3>${escapeHtml(player?"You":f.name)}</h3><p class="statline">Foundation <b>${fmt(f.power)}</b></p><p class="statline">Heaven Formation <b>Level ${f.heavenLevel}</b></p><p class="statline">Water Mystic Art <b>${f.waterMysticArt?"Equipped (+5% Water ATK)":"None"}</b></p><p class="factionline">${escapeHtml(f.faction)}</p></div>`;
  }
  function computationView(){
    if(!state.turnResults.length)return "";
    const row=(label,player,opponent)=>`<div class="calc-row"><span>${label}</span><b>${player}</b><b>${opponent}</b></div>`;
    const formationLabel=(level,bonus,rate,custom=false)=>custom?`Custom ${Number((rate*100).toFixed(2))}% (+${fmt(bonus)})`:level===0?"None":`Lv.${level} (+${fmt(bonus)})`;
    const magicLabel=(amount,rate)=>`${amount>0?"+":amount<0?"−":""}${fmt(Math.abs(amount))} <small>${rate===0?"(No elemental advantage)":`(${rate>0?"+":""}${Math.round(rate*100)}%)`}</small>`;
    const waterArtLabel=amount=>amount>0?`+${fmt(amount)} <small>(+5% Water ATK)</small>`:`0 <small>(Not active)</small>`;
    return `<div class="computation-wrap"><h3 class="computation-title">Turn-by-Turn Battle Computations</h3>${state.turnResults.map(({turn,result:r,opponentName,playerElement,opponentElement})=>`<section class="computation"><div class="calc-turn"><b>TURN ${turn}</b><span>You: ${symbols[playerElement]} ${playerElement} · ${escapeHtml(opponentName)}: ${symbols[opponentElement]} ${opponentElement}</span></div><div class="calc-head"><span>Power details</span><b>You</b><b>${escapeHtml(opponentName)}</b></div>
      ${row("Foundation",fmt(r.playerBase),fmt(r.opponentBase))}
      ${row("Magic Spell",magicLabel(r.playerMagicSpell,r.playerMagicRate),magicLabel(r.opponentMagicSpell,r.opponentMagicRate))}
      ${row("Water Mystic Art",waterArtLabel(r.playerWaterArtBonus),waterArtLabel(r.opponentWaterArtBonus))}
      ${row("Heaven Formation",formationLabel(r.playerFormation,r.playerFormationBonus,r.playerFormationRate,r.playerCustomFormation),formationLabel(r.opponentFormation,r.opponentFormationBonus,r.opponentFormationRate,false))}
      ${row("Final Combat Power",fmt(r.playerFinal),fmt(r.opponentFinal))}
      <div class="status ${r.winner==="player"?"good":"bad"}">${r.winner==="player"?"You won this turn!":"Your opponent won this turn."}</div></section>`).join("")}</div>`;
  }
  function battleView(){return `<section class="panel"><div class="row"><span class="pill">Match ${state.match} of 2</span><span class="pill">Turn ${state.turn+1} of 3</span></div><div class="shared-level">Cultivation Level: <b>${escapeHtml(state.player.level)}</b> <span>· Both fighters are matched at the same level</span></div><div class="arena" style="margin-top:16px">${fighterCard(true)}${fighterCard(false)}</div><div class="scoreline"><span>YOUR WINS <strong>${state.playerWins}</strong></span><span>OPPONENT WINS <strong>${state.oppWins}</strong></span></div><div class="turns">${[0,1,2].map(i=>`<div class="dot ${i<state.turn?"done":""}"></div>`).join("")}</div><h3>Choose Your Element</h3><p class="hint">Fire defeats Wood · Water defeats Fire · Wood defeats Water. The advantaged element gains Magic Spell (+5% in same-faction battles or +10% in Immortal vs. Demonic battles); the disadvantaged element loses the same amount. Matching elements have no Magic Spell modifier. Heaven Formation is added after Magic Spell.</p><div class="elements">${elements.map(e=>`<button type="button" class="element" data-element="${e}" aria-label="Choose ${e}"><span>${symbols[e]}</span>${e}</button>`).join("")}</div>${computationView()}<div class="history">${state.history.slice(-4).map(escapeHtml).join("<br>")}</div></section>`;}
  function betweenView(){return `<section class="panel center"><span class="pill">Match 1 complete</span><div class="big">FIRST VICTORY</div><p>You defeated ${escapeHtml(state.opponent.name)}. Your next challenge will be a <b>different randomly generated opponent</b>.</p><div class="status">Your cultivation level, base power, and faction remain unchanged. The new opponent will have a new name, faction, and power.</div>${computationView()}<button class="btn" id="next">Find Match 2 Opponent</button></section>`;}
  function defeatView(){return `<section class="panel center"><span class="pill">Battle ended</span><div class="big">DEFEAT</div><p>You were defeated in Match ${state.match}. Search again to face a newly generated opponent.</p><div class="status bad">Your current streak has ended. You can enter new player details before starting again.</div>${computationView()}<button class="btn" id="retry">Find New Opponent</button></section>`;}
  function streakView(){return `<section class="panel center"><span class="pill">Two opponents defeated</span><div class="big">STREAK VICTORY</div><p>You have defeated two different opponents in this challenge.</p><div class="status good">Continue your streak against another pair of randomly generated opponents, or refresh all your details and start over.</div>${computationView()}<div class="actions"><button class="btn" id="streak">Continue Streak</button><button class="btn secondary" id="refresh">Refresh All</button></div></section>`;}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function render(){
    app.innerHTML=state.screen==="setup"?setupView():state.screen==="battle"?battleView():state.screen==="between"?betweenView():state.screen==="defeat"?defeatView():streakView();
  }
  // Toggle the custom Heaven Formation percentage input.
  app.addEventListener("change",e=>{
    if(e.target && e.target.id==="heavenLevel"){
      const field=document.getElementById("customHeavenField");
      if(field)field.style.display=e.target.value==="custom"?"flex":"none";
    }
  });
  // Show the optional Water Mystic Art control only for levels 15, 16, and 17.
  app.addEventListener("input",e=>{
    if(e.target && e.target.id==="level"){
      const field=document.getElementById("waterArtField");
      if(field)field.style.display=isMysticArtLevel(e.target.value)?"flex":"none";
      if(!isMysticArtLevel(e.target.value)){
        const checkbox=document.getElementById("waterMysticArt");
        if(checkbox)checkbox.checked=false;
      }
    }
  });
  // One delegated listener on the stable app root. Re-rendering never loses click handlers.
  app.addEventListener("click",e=>{
    const target=e.target instanceof Element ? e.target : e.target.parentElement;
    if(!target)return;
    const element=target.closest("button[data-element]");
    if(element){
      e.preventDefault();
      if(!element.disabled) choose(element.dataset.element);
      return;
    }
    const faction=target.closest("button[data-faction]");
    if(faction){e.preventDefault();state.selectedFaction=faction.dataset.faction;render();return;}
    if(target.closest("#start")){e.preventDefault();start();return;}
    if(target.closest("#next")){e.preventDefault();continueSecond();return;}
    if(target.closest("#retry")||target.closest("#refresh")){e.preventDefault();retry();return;}
    if(target.closest("#streak")){e.preventDefault();continueStreak();return;}
  });
  render();
})();