// Moodlings keeps all learning progress in this browser only. Reflections are never saved.
const emotions = {
  joy:{name:'Joy',color:'#f6c836',tint:'#fff4bc',support:'Joy can sparkle and bounce! What brought a little brightness today?',strategy:'Remembering warm moments can help joy feel noticed.'},
  sadness:{name:'Sadness',color:'#6faee9',tint:'#ddecff',support:'It’s okay to feel sad. Every feeling belongs in our garden.',strategy:'Gentle care can make room for sadness without needing it to go away.'},
  anger:{name:'Anger',color:'#ec6d57',tint:'#ffe1d8',support:'Anger can be a signal that something feels unfair or important.',strategy:'Giving anger safe, slow care can help your body feel steadier.'},
  nervousness:{name:'Nervousness',color:'#a77bd5',tint:'#efe0ff',support:'Nervousness helps us notice something new or important.',strategy:'Small calming steps can help nervousness feel supported.'}
};
const careActions=[
  {id:'water',icon:'💧',title:'Water',text:'Take three slow breaths. Breathe in… and out.',task:'breathe'},
  {id:'sun',icon:'☀️',title:'Sunlight',text:'Think of one thing that makes you feel happy or safe.',task:'think'},
  {id:'fertilizer',icon:'🌿',title:'Kind words',text:'Say: “I can handle this feeling with care.”',task:'say'},
  {id:'air',icon:'🍃',title:'Fresh air',text:'Reach up tall, then gently wiggle your arms.',task:'move'},
  {id:'companion',icon:'🪴',title:'Companion plant',text:'Think of someone you trust who you could talk to.',task:'trust'}
];
let selectedEmotion=null, emotionReason='', plantGrowth=0, selectedCareAction=null, completedCareActions=[], selectedPlants=[], hybridPlant=null;
let gardenCollection=JSON.parse(localStorage.getItem('moodlingsGarden')||'[]');
let currentSection='checkin';
// One state controls the gardener and the plant's matching response.
let gardenerState = 'idle';
let gardenerTimers = [];
function setGardenerState(state) {
  gardenerState = state;
  $('#gardener').className = `gardener ${state}`;
  $('#gardenScene').dataset.state = state;
}
function stopGardenerAnimation() {
  gardenerTimers.forEach(clearTimeout);
  gardenerTimers = [];
  setGardenerState('idle');
  const scene = $('#gardenScene');
  delete scene.dataset.effect;
  scene.style.removeProperty('--sunshine');
  scene.querySelector('.care-effect')?.remove();
}
function waterWithGardener() {
  stopGardenerAnimation();
  setGardenerState('walking');
  gardenerTimers.push(setTimeout(() => setGardenerState('watering'), 1000));
}
const $=s=>document.querySelector(s);

for (const [key, [name, flower, , , color]] of Object.entries(flowers)) {
  emotions[key] = {
    name, flower, color, tint: color + '28',
    support: emotions[key]?.support || "Whatever you feel, there's room for it here.",
    strategy: emotions[key]?.strategy || 'Choose a small way to care for your feeling.'
  };
}

function chooseGardener(choice) {
  $('#gardener').innerHTML = avatarArt(choice === 'girl');
  localStorage.setItem('moodlingsGardener', choice);
}

function setupGardeners() {
  const options = $('#gardenerOptions');
  const saved = localStorage.getItem('moodlingsGardener') === 'girl' ? 'girl' : 'boy';
  options.innerHTML = ['boy', 'girl'].map(choice => `
    <label><input name="gardener" type="radio" value="${choice}" ${choice === saved ? 'checked' : ''}>
      ${avatarArt(choice === 'girl')}<span>${choice === 'girl' ? 'Girl' : 'Boy'}</span>
    </label>`).join('');
  options.addEventListener('change', event => chooseGardener(event.target.value));
  chooseGardener(saved);
}
// Signals are clues, not rules: the same feeling can show up differently for each child.
const feelingClues = {
  joy: 'Joy can feel bright and bouncy. You might grin or want to move when a friend asks you to play.',
  sadness: 'Sadness can feel heavy or quiet. You might get teary or want a hug when you miss someone.',
  anger: 'Anger can feel hot and strong. Your hands might tighten when someone takes your turn.',
  nervousness: 'Nervousness can feel like butterflies in your belly. Your heart might beat faster before you read aloud.',
  calm: 'Calm can feel quiet and steady. Your shoulders might relax while you listen to rain.',
  excitement: 'Excitement can feel fizzy and full of energy. You might want to jump when a trip is about to begin.',
  fear: 'Fear can make you feel on alert. You might freeze or want to move away when you hear a loud bark.',
  surprise: 'Surprise is the sudden “Whoa!” when something unexpected happens. Your eyes might open wide when a friend pops out to say hello.',
  love: 'Love can feel warm and close. You might want to sit beside a person or pet you care about.',
  pride: 'Pride can feel like a little glow inside. You might stand taller after doing something you worked hard on.',
  gratitude: 'Gratitude is noticing something you are glad to have. You might feel warm when a friend saves you a seat.',
  hope: 'Hope feels like thinking something good could still happen. You might feel ready to try again after a tough game.',
  loneliness: 'Loneliness can feel empty or achy. You might wish someone would sit beside you when you feel left out.',
  frustration: 'Frustration can feel tense and stuck. You might sigh or squeeze your hands when your block tower keeps falling.',
  curiosity: 'Curiosity feels like “I want to find out!” You might lean closer when you spot a bug you have never seen.',
  embarrassment: 'Embarrassment can feel like wanting to hide for a moment. Your cheeks might get warm if you call someone by the wrong name.'
};
const clueNote = 'These are clues. Your body might feel it another way.';

function selectEmotion(key){selectedEmotion=key; plantGrowth=0; completedCareActions=[]; $('#emotionChoices').querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.emotion===key)); $('#selectedPlantPreview').innerHTML=plantSVG(key); $('#supportMessage').textContent=emotions[key].support; $('#checkinClue').textContent=feelingClues[key]; $('#checkinDetails').classList.remove('hidden');}
function renderEmotionChoices(){ $('#emotionChoices').innerHTML=Object.entries(emotions).map(([key,e])=>`<button class="emotion-card" data-emotion="${key}" style="--accent:${e.color};--tint:${e.tint}"><span class="checkin-bloom">${plantSVG(key)}<span class="bloom-sparkles" aria-hidden="true"><i></i><i></i><i></i></span></span><strong>${e.name}</strong><small>${e.flower}</small></button>`).join(''); $('#emotionChoices').addEventListener('click',e=>{const b=e.target.closest('[data-emotion]');if(b){selectEmotion(b.dataset.emotion); b.classList.remove("just-bloomed"); void b.offsetWidth; b.classList.add("just-bloomed");}});}
function goTo(section) {
  if (section !== currentSection) {
    stopGardenerAnimation();
    $('#activity').classList.add('hidden');
  }
  currentSection = section;
  document.querySelectorAll('.panel').forEach(panel => panel.classList.toggle('active-section', panel.id === section));
  document.querySelectorAll('.nav-chip').forEach(button => {
    const active = button.dataset.go === section;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  if (section === 'care') renderCare();
  if (section === 'garden') renderGarden();
  window.scrollTo(0, 0);
}
function plantSeed(){if(!selectedEmotion)return; emotionReason=$('#reason').value; const already=gardenCollection.some(p=>p.id===selectedEmotion); if(!already){gardenCollection.push({id:selectedEmotion,name:emotions[selectedEmotion].name,kind:'emotion',care:[]});saveGarden()} goTo('care');}
function renderCare(){if(!selectedEmotion){$('#careIntro').textContent='Choose a feeling first, then come back to care for it.';$('#carePlant').innerHTML='🌱';$('#careActions').innerHTML='';return} $('#careIntro').textContent=`This is your ${emotions[selectedEmotion].name} plant. ${emotions[selectedEmotion].strategy}`; $('#carePlant').innerHTML=plantSVG(selectedEmotion); $('#carePlant').style.transform=`scale(${1+plantGrowth*.05})`; $('#careActions').innerHTML=careActions.map(a=>`<button class="care-action" data-action="${a.id}"><strong>${a.icon} ${a.title}</strong><small>${a.text}</small></button>`).join(''); $('#careActions').onclick=e=>{const b=e.target.closest('[data-action]');if(b)applyCareAction(b.dataset.action)};}
function applyCareAction(id) {
  selectedCareAction = id;
  const action = careActions.find(item => item.id === id);
  const activity = $('#activity');
  stopGardenerAnimation();
  activity.classList.remove('hidden');
  activity.innerHTML = `<p>${action.text}</p>`;
  if (id === 'water') {
    waterWithGardener();
    activity.insertAdjacentHTML('beforeend', '<div class="breath-orb"></div><p>Follow the circle: in… and out… three times.</p><button class="primary" id="completeCare">I tried it</button>');
    $('#completeCare').onclick = () => completeCare(action);
    return;
  }
  startCareGame(action, activity);
}

// Each activity uses a different gesture and shares the same completion flow.
function startCareGame(action, activity) {
  const game = document.createElement('div');
  const feedback = document.createElement('p');
  feedback.setAttribute('role', 'status');
  const finish = document.createElement('button');
  finish.className = 'primary';
  finish.textContent = 'Finish caring';
  finish.disabled = true;
  finish.onclick = () => completeCare(action);
  activity.append(game, feedback, finish);

  const scene = $('#gardenScene');
  const effect = document.createElement('div');
  effect.className = 'care-effect';
  effect.setAttribute('aria-hidden', 'true');
  scene.append(effect);
  function react(message, artwork, ready = true) {
    scene.dataset.effect = action.id;
    effect.innerHTML = artwork;
    feedback.textContent = message;
    finish.disabled = !ready;
    // Restart the reaction on repeated gestures, such as each puff of air.
    scene.getAnimations({subtree:true}).forEach(animation => {
      if (animation.animationName === 'care-sway' || animation.animationName === 'care-wave') animation.currentTime = 0;
    });
  }

  if (action.id === 'sun') {
    game.innerHTML = '<label for="sunAmount">Slide to open the shade</label><input id="sunAmount" type="range" min="0" max="100" step="10" value="0">';
    feedback.textContent = 'Think of a place, person, or moment that feels safe.';
    $('#sunAmount').oninput = event => {
      const amount = Number(event.target.value);
      scene.style.setProperty('--sunshine', amount / 100);
      react(amount >= 60 ? 'The flower is in the sunlight. Hold that memory for a moment.' : 'A little light is coming through.', '<div class="sunbeam"></div>', amount >= 60);
    };
  } else if (action.id === 'fertilizer') {
    game.textContent = 'Choose words you would say to yourself or a friend.';
    ['I can take my time.', 'It is okay to feel this.', 'I can ask for help.'].forEach(words => {
      const choice = careChoice(words, () => {
        react('Try saying those words to yourself, too.', '<span class="care-speech"></span>');
        effect.firstElementChild.textContent = words;
      });
      game.append(choice);
    });
  } else if (action.id === 'air') {
    let breaths = 0;
    feedback.textContent = 'Stretch your arms, then send three gentle breezes.';
    const puff = careChoice('Send a breeze', () => {
      breaths++;
      react(`${breaths} of 3 breezes. ${breaths === 3 ? 'Let your shoulders relax.' : 'Wiggle your fingers.'}`,
        '<svg class="breeze" viewBox="0 0 180 80"><path d="M3 22h113q24-2 16-15-8-9-17 0M12 39h151q20 1 12 16-9 10-18 0M3 60h90"/></svg>', breaths === 3);
      if (breaths === 3) puff.disabled = true;
    });
    game.append(puff);
  } else {
    game.textContent = 'Who could listen to you? Choose someone you trust.';
    [['Someone at home','love'], ['A friend','gratitude'], ['A trusted grown-up','hope']].forEach(([person, flower]) => {
      game.append(careChoice(person, () => react('A companion is growing beside your flower. You can share your feelings when you are ready.',
        `<div class="care-companion">${plantSVG(flower)}</div>`)));
    });
  }
}

function careChoice(label, onSelect) {
  const choice = document.createElement('button');
  choice.type = 'button';
  choice.className = 'care-choice';
  choice.textContent = label;
  choice.onclick = onSelect;
  return choice;
}
function completeCare(action) {
  const plant = gardenCollection.find(entry => entry.id === selectedEmotion);
  completedCareActions = [...new Set([...(plant?.care || completedCareActions), action.id])];
  plantGrowth = Math.min(5, completedCareActions.length);
  if (plant) {
    plant.care = completedCareActions;
    saveGarden();
  }
  $('#activity').innerHTML = `<p class="complete">You made room for ${emotions[selectedEmotion].name}. Every feeling can grow with care.</p>`;
  renderCare();
  stopGardenerAnimation();
  setGardenerState('responding');
  gardenerTimers.push(setTimeout(() => setGardenerState('idle'), 1500));
}
function renderMixChoices(){$('#mixChoices').innerHTML=Object.entries(emotions).map(([key,e])=>`<button class="mix-choice" data-mix="${key}" style="--tint:${e.tint}">${plantSVG(key)}<strong>${e.name}</strong><small>${e.flower}</small></button>`).join('');$('#mixChoices').onclick=e=>{const b=e.target.closest('[data-mix]');if(!b)return;const key=b.dataset.mix; $('#mixClue').textContent=emotions[key].name + ': ' + feelingClues[key]; $('#mixClue').hidden=false;if(selectedPlants.includes(key))selectedPlants=selectedPlants.filter(x=>x!==key);else if(selectedPlants.length<2)selectedPlants.push(key);document.querySelectorAll('[data-mix]').forEach(x=>x.classList.toggle('selected',selectedPlants.includes(x.dataset.mix)));$('#mixBtn').disabled=selectedPlants.length!==2;};}
function combineEmotions(){if(selectedPlants.length!==2)return;const [a,b]=selectedPlants;const key=[a,b].sort().join('+');const examples={'joy+nervousness':'You might feel excited and nervous before performing on a stage.','joy+sadness':'You might feel happy and sad when saying goodbye to a friend.','anger+sadness':'You might feel angry and sad when someone breaks a favorite toy.','anger+joy':'You might feel happy about winning, while angry the game felt unfair.','nervousness+sadness':'You might feel nervous and sad when starting somewhere new.','anger+nervousness':'You might feel angry and nervous when a problem feels hard.'};hybridPlant={id:'mix-'+key,name:`${emotions[a].name} + ${emotions[b].name}`,kind:'hybrid',parts:[a,b],care:[]};$('#hybridResult').innerHTML=`${plantSVG(a,b)}<h3>${hybridPlant.name} Hybrid</h3><p>Crossed from ${flowers[a][1]} and ${flowers[b][1]}.</p><p>${examples[key]||'Two feelings can grow side by side.'}</p><p><strong>People can feel more than one emotion at the same time.</strong></p><label class="reflection">Have you ever felt this way? <span>(just for you)</span><textarea placeholder="You can think about it or write a few words…"></textarea></label><button id="addHybrid" class="primary">Add this plant to my garden</button>`;$('#hybridResult').classList.remove('hidden');$('#addHybrid').onclick=()=>addPlantToGarden();}
function addPlantToGarden(){if(!hybridPlant)return;if(!gardenCollection.some(p=>p.id===hybridPlant.id)){gardenCollection.push(hybridPlant);saveGarden()}$('#addHybrid').textContent='Added to your garden!';}
function saveGarden(){localStorage.setItem('moodlingsGarden',JSON.stringify(gardenCollection));}
function renderGarden() {
  const collection = $('#gardenCollection');
  const details = $('#gardenPlantDetails');
  details.hidden = true;
  collection.innerHTML = gardenCollection.length ? gardenCollection.map((plant, index) => {
    const hybrid = plant.kind === 'hybrid';
    const artwork = hybrid ? plantSVG(...plant.parts) : plantSVG(plant.id);
    return `<button class="garden-card farm-plot" data-garden="${index}">${artwork}<strong>${plant.name}</strong><small>${hybrid ? 'Hybrid flower' : flowers[plant.id][1]}</small></button>`;
  }).join('') : '<p class="empty-garden">Your beds are ready. Visit the nursery to plant your first flower.</p>';
  collection.onclick = event => {
    const plot = event.target.closest('[data-garden]');
    if (!plot) return;
    const plant = gardenCollection[plot.dataset.garden];
    const care = careActions.filter(action => plant.care?.includes(action.id)).map(action => action.title);
    details.hidden = false;
    details.textContent = `${plant.name} · ${care.length ? 'Care tried: ' + care.join(', ') : 'No care activities tried yet.'}`;
    const keys = plant.kind === 'hybrid' ? plant.parts : [plant.id];
    keys.forEach(key => {
      const clue = document.createElement('p');
      clue.textContent = emotions[key].name + ': ' + feelingClues[key];
      details.append(clue);
    });
  };

  const nursery = $('#gardenNursery');
  const preview = $('#nurseryDetails');
  preview.hidden = true;
  nursery.innerHTML = Object.entries(flowers).map(([key, [feeling, flower]]) =>
    `<button class="garden-card farm-plot" data-nursery="${key}">${plantSVG(key)}<strong>${flower}</strong><small>${feeling}</small></button>`
  ).join('');
  nursery.onclick = event => {
    const plot = event.target.closest('[data-nursery]');
    if (!plot) return;
    const key = plot.dataset.nursery;
    const [feeling, flower] = flowers[key];
    preview.hidden = false;
    preview.innerHTML = `${plantSVG(key)}<div><strong>${flower} · ${feeling}</strong><p>${feelingClues[key]}</p><p>${clueNote}</p><button class="primary" id="nurseryPlant">Plant this flower</button></div>`;
    $('#nurseryPlant').onclick = () => {
      const planted = gardenCollection.find(plant => plant.id === key);
      if (!planted) {
        gardenCollection.push({id:key, name:feeling, kind:'emotion', care:[]});
        saveGarden();
      }
      renderGarden();
      details.hidden = false;
      details.textContent = `${flower} is growing in your flower bed.`;
      details.tabIndex = -1;
      details.focus();
    };
    preview.tabIndex = -1;
    preview.focus();
  };
}
$('#plantSeedBtn').onclick=plantSeed;$('#mixBtn').onclick=combineEmotions;$('.step-nav').onclick=e=>{const b=e.target.closest('[data-go]');if(b)goTo(b.dataset.go)};$('#clearGarden').onclick=()=>{if(confirm('Clear the plants saved in this browser?')){gardenCollection=[];saveGarden();renderGarden()}};setupGardeners();renderEmotionChoices();renderMixChoices();renderGarden();
