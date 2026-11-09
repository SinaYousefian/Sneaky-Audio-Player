const $ = id => document.getElementById(id);
const RL = ['no repeat', 'site', 'once'];
let tabId;

const draw = s => {
  const playing = s.m === 'play';
  $('p').textContent = playing ? 'Pause' : s.m === 'pause' ? 'Play' : 'Play / Pause';
  $('p').classList.toggle('on', playing);
  $('r').textContent = 'Repeat: ' + RL[s.rep];
  $('r').classList.toggle('on', s.rep > 0);
  $('s').textContent = 'Shuffle: ' + (s.shuf ? 'on' : 'off');
  $('s').classList.toggle('on', s.shuf);
  $('st').textContent =
    s.none ? 'No audio files found on this page' :
    s.blocked ? 'Click the page once to allow sound' :
    s.m === 'idle' ? 'Ready' :
    s.i + '/' + s.n + (s.t ? ' · ' + s.t : '');
};

const send = async c => {
  try { draw(await chrome.tabs.sendMessage(tabId, c)); }
  catch (_) { $('st').textContent = 'Cannot run on this page'; }
};

$('p').onclick = () => send('t');
$('r').onclick = () => send('r');
$('s').onclick = () => send('s');
$('x').onclick = () => send('x');

(async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    tabId = tab.id;
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
    send('g');
  } catch (_) {
    document.querySelectorAll('button').forEach(b => (b.disabled = true));
    $('st').textContent = 'Cannot run on this page';
  }
})();
