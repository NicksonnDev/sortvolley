'use strict';
let installPrompt = null;
const panel = document.getElementById('installPanel');
const button = document.getElementById('installButton');
const help = document.getElementById('installHelp');
const status = document.getElementById('offlineStatus');
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (!standalone && ios) {
  panel.hidden = false;
  help.textContent = 'No Safari, toque em Compartilhar, depois em Adicionar à Tela de Início e, se disponível, Abrir como App da Web.';
} else if (!standalone && /Android/i.test(navigator.userAgent)) {
  panel.hidden = false;
  help.textContent = 'No Chrome, abra o menu ⋮ e escolha Instalar aplicativo ou Adicionar à tela inicial.';
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault(); installPrompt = event;
  if (!standalone) { panel.hidden = false; button.hidden = false; help.textContent = 'Instale para acessar pela tela inicial.'; }
});
button.addEventListener('click', async () => {
  if (!installPrompt) return;
  const prompt = installPrompt; installPrompt = null;
  button.hidden = true;
  try { await prompt.prompt(); const choice = await prompt.userChoice; if (choice.outcome === 'accepted') panel.hidden = true; }
  catch { help.textContent = 'Use o menu do navegador para instalar.'; }
});
window.addEventListener('appinstalled', () => { panel.hidden = true; installPrompt = null; });
if ('serviceWorker' in navigator && window.isSecureContext) {
  const markReady = () => { if (navigator.serviceWorker.controller) status.textContent = 'Modo offline disponível'; };
  navigator.serviceWorker.addEventListener('controllerchange', markReady);
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(markReady).catch(() => { status.textContent = 'Modo offline indisponível'; });
} else { status.textContent = 'Para instalar e usar offline, acesse por HTTPS.'; }
