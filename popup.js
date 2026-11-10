const $ = id => document.getElementById(id);
const RL = ['no repeat', 'page', 'one'];
let tabId;

const draw = site => {
  const playing = site.mode === 'play';
  $('p').textContent = playing ? 'Pause' : site.mode === 'pause' ? 'Play' : 'Play / Pause';
  $('p').classList.toggle('on', playing);
  $('r').textContent = 'Repeat: ' + RL[site.rep];
  $('r').classList.toggle('on', site.rep > 0);
  $('s').textContent = 'Shuffle: ' + (site.shuf ? 'on' : 'off');
  $('s').classList.toggle('on', site.shuf);
  $('st').textContent =
    site.none ? 'No audio files found on this page' :
    site.blocked ? 'Click the page once to allow sound' :
    site.mode === 'idle' ? 'Ready' :
    site.i + '/' + site.n + (site.t ? ' · ' + site.t : '');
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
