const COLORS=[
  {name:'빨간색',value:'#ff5b63',symbol:'●'},
  {name:'파란색',value:'#58a8f5',symbol:'≈'},
  {name:'노란색',value:'#ffd42a',symbol:'★'},
  {name:'초록색',value:'#55c985',symbol:'♣'},
  {name:'보라색',value:'#9b78e7',symbol:'☾'},
  {name:'주황색',value:'#ff953e',symbol:'▲'}
];
const $=id=>document.getElementById(id);
const ui={score:$('score'),combo:$('combo'),best:$('best'),timer:$('timer'),hearts:$('hearts'),target:$('targetSwatch'),targetSymbol:$('targetSymbol'),targetName:$('targetName'),button:$('colorButton'),buttonSymbol:$('buttonSymbol'),rabbit:$('rabbit'),feedback:$('feedback'),sparkles:$('sparkles'),message:$('message'),login:$('loginScreen'),start:$('startScreen'),how:$('howScreen'),pause:$('pauseScreen'),result:$('resultScreen')};
let state={running:false,paused:false,score:0,combo:0,maxCombo:0,lives:3,time:60,target:2,current:0,attempts:0,hits:0,lastChange:0,nextChange:0,raf:0,startAt:0,pauseAt:0,matchedSeen:false};
let audio;
const best=()=>Number(localStorage.getItem('colorRabbitBest')||0);
$('best').textContent=best().toLocaleString('ko-KR');

function tone(freq=660,duration=.08,type='sine'){
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.08,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch{}
}
function randomIndex(except=-1){let n;do n=Math.floor(Math.random()*COLORS.length);while(n===except);return n}
function syncRabbitPose(){ui.rabbit.classList.toggle('match',state.current===state.target)}
function setTarget(){state.target=randomIndex(state.target);const c=COLORS[state.target];ui.target.style.background=c.value;ui.targetSymbol.textContent=c.symbol;ui.targetName.textContent=c.name;state.matchedSeen=false;syncRabbitPose()}
function setButton(index){const prev=state.current;if(prev===state.target&&state.matchedSeen&&index!==state.target){state.combo=0;ui.combo.textContent='0';showFeedback('놓쳤어요!','miss')}state.current=index;const c=COLORS[index];ui.button.style.background=c.value;ui.buttonSymbol.textContent=c.symbol;state.lastChange=performance.now();state.matchedSeen=index===state.target;syncRabbitPose()}
function changeDelay(){const elapsed=60-state.time;return Math.max(360,780-elapsed*7)+Math.random()*170}
function updateHUD(){ui.score.textContent=state.score.toLocaleString('ko-KR');ui.combo.textContent=state.combo;ui.hearts.textContent='♥ '.repeat(state.lives).trim()+' ♡'.repeat(3-state.lives);ui.timer.textContent=Math.max(0,Math.ceil(state.time))}
function showFeedback(text,type='good'){
  ui.feedback.textContent=text;ui.feedback.style.color=type==='bad'?'#7d5ac7':type==='miss'?'#52647b':'#f13c68';ui.feedback.classList.remove('pop');void ui.feedback.offsetWidth;ui.feedback.classList.add('pop')
}
function animateRabbit(cls){ui.rabbit.classList.remove('press','success','fail');void ui.rabbit.offsetWidth;ui.rabbit.classList.add(cls);setTimeout(()=>ui.rabbit.classList.remove(cls),520)}
function press(){
  if(!state.running||state.paused)return;
  state.attempts++;ui.button.classList.add('pressed');setTimeout(()=>ui.button.classList.remove('pressed'),120);animateRabbit('press');
  if(state.current===state.target){
    const since=performance.now()-state.lastChange,until=state.nextChange-performance.now();let points=200,label='좋아요!';if(since<230){points=300;label='완벽해요!'}else if(until<170){points=100;label='아슬아슬!'}
    state.combo++;state.maxCombo=Math.max(state.maxCombo,state.combo);state.hits++;const mult=state.combo>=30?3:state.combo>=20?2:state.combo>=10?1.5:1;const gain=Math.round(points*mult);state.score+=gain;showFeedback(`${label} +${gain}`);animateRabbit('success');ui.sparkles.classList.remove('show');void ui.sparkles.offsetWidth;ui.sparkles.classList.add('show');tone(label==='완벽해요!'?880:720,.12);setTarget();setButton(randomIndex(state.current));state.nextChange=performance.now()+changeDelay();
  }else{
    state.lives--;state.combo=0;showFeedback('색이 달라요!','bad');animateRabbit('fail');tone(180,.18,'square');if(navigator.vibrate)navigator.vibrate(90);if(state.lives<=0)endGame();
  }updateHUD()
}
function loop(now){
  if(!state.running)return;if(!state.paused){state.time=60-(now-state.startAt)/1000;if(state.time<=0){state.time=0;updateHUD();endGame();return}if(now>=state.nextChange){setButton(randomIndex(state.current));state.nextChange=now+changeDelay()}updateHUD()}state.raf=requestAnimationFrame(loop)
}
function startGame(){
  cancelAnimationFrame(state.raf);state={running:true,paused:false,score:0,combo:0,maxCombo:0,lives:3,time:60,target:randomIndex(),current:randomIndex(),attempts:0,hits:0,lastChange:performance.now(),nextChange:performance.now()+800,raf:0,startAt:performance.now(),pauseAt:0,matchedSeen:false};
  [ui.start,ui.result,ui.pause,ui.how].forEach(x=>x.classList.remove('show'));setTarget();setButton(randomIndex(state.target));updateHUD();tone(520,.08);state.raf=requestAnimationFrame(loop)
}
function endGame(){
  if(!state.running)return;state.running=false;cancelAnimationFrame(state.raf);const old=best(),isRecord=state.score>old;if(isRecord)localStorage.setItem('colorRabbitBest',state.score);$('best').textContent=Math.max(old,state.score).toLocaleString('ko-KR');$('finalScore').textContent=state.score.toLocaleString('ko-KR');$('finalCombo').textContent=state.maxCombo;$('accuracy').textContent=`${state.attempts?Math.round(state.hits/state.attempts*100):0}%`;$('recordBadge').style.display=isRecord?'inline-block':'none';ui.result.classList.add('show');tone(440,.25)
}
function togglePause(){if(!state.running)return;state.paused=!state.paused;if(state.paused){state.pauseAt=performance.now();ui.pause.classList.add('show')}else{const shift=performance.now()-state.pauseAt;state.startAt+=shift;state.nextChange+=shift;ui.pause.classList.remove('show')}}
function login(event){event.preventDefault();const nickname=$('nicknameInput').value.trim(),password=$('passwordInput').value;if(nickname.length<2){$('loginError').textContent='닉네임은 2자 이상 입력해주세요.';return}if(password.length<4){$('loginError').textContent='비밀번호는 4자 이상 입력해주세요.';return}if($('rememberInput').checked)localStorage.setItem('colorRabbitUser',nickname);else localStorage.removeItem('colorRabbitUser');$('passwordInput').value='';$('loginError').textContent='';$('userName').textContent=nickname;ui.login.classList.remove('show');ui.start.classList.add('show');tone(620,.1)}
function logout(){state.running=false;cancelAnimationFrame(state.raf);[ui.start,ui.how,ui.pause,ui.result].forEach(x=>x.classList.remove('show'));$('userName').textContent='손님';$('passwordInput').value='';ui.login.classList.add('show')}
$('loginForm').addEventListener('submit',login);$('logoutBtn').addEventListener('click',e=>{e.stopPropagation();logout()});
$('startBtn').addEventListener('click',startGame);$('retryBtn').addEventListener('click',startGame);$('pauseBtn').addEventListener('click',e=>{e.stopPropagation();togglePause()});$('resumeBtn').addEventListener('click',togglePause);$('howBtn').addEventListener('click',()=>ui.how.classList.add('show'));$('howCloseBtn').addEventListener('click',()=>ui.how.classList.remove('show'));$('homeBtn').addEventListener('click',()=>{ui.result.classList.remove('show');ui.start.classList.add('show')});$('playfield').addEventListener('pointerdown',press);ui.button.addEventListener('pointerdown',e=>{e.stopPropagation();press()});document.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();press()}if(e.code==='Escape')togglePause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.running&&!state.paused)togglePause()});
const savedUser=localStorage.getItem('colorRabbitUser');if(savedUser){$('nicknameInput').value=savedUser;$('userName').textContent=savedUser}
setTarget();setButton(0);updateHUD();
