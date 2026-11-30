// Medu: "Install the app". One link for every phone.
// Android (Chrome, Samsung Internet, Edge): the browser's own install prompt, one tap.
// iPhone / iPad (Safari): Apple allows no prompt, so a short sheet shows Share > Add to Home Screen.
// Links opened inside WhatsApp, Instagram, Facebook etc. cannot install: the sheet says to open them in the phone's browser.
// Once installed the app opens full screen from its own icon, and its offline copy lives with it.
(() => {
  const ua = navigator.userAgent || '';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Snapchat|TikTok|Twitter|LinkedInApp|GSA\//.test(ua);
  const iosOther = ios && /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua); // Chrome etc. on iOS 16.4+ can add to home screen too, via their own Share
  let deferred = null;

  const shareIcon = '<svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true" style="vertical-align:-4px"><path d="M9 1v13M4.5 5.5 9 1l4.5 4.5M5.5 9H2v12h14V9h-3.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const plusIcon = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" style="vertical-align:-4px"><rect x="1.5" y="1.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10 6v8M6 10h8" stroke="currentColor" stroke-width="1.4"/></svg>';

  function copyLink() {
    const url = location.href.split('#')[0];
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copied. Paste it into ' + (ios ? 'Safari.' : 'Chrome.')), () => toast(url, 6000));
  }

  function steps() {
    if (inApp) return `<h2>Open it in ${ios ? 'Safari' : 'Chrome'} first</h2>
      <p>This link opened inside another app, which cannot install Medu.</p>
      <ol class="ins">
        <li>Tap the <b>⋯</b> menu at the top of this screen.</li>
        <li>Choose <b>Open in ${ios ? 'Safari' : 'Chrome'}</b> (or “Open in browser”).</li>
        <li>There, tap <b>Install the app</b> again.</li>
      </ol>
      <div class="btns"><button class="pill ghost" id="insCopy">Copy the link</button><button class="pill quiet" data-act="close">Close</button></div>`;
    if (ios) return `<h2>Put Medu on your home screen</h2>
      <p>Three taps. Medu then opens full screen from its own icon, like any app, and keeps the play on your phone for the visit.</p>
      <ol class="ins">
        <li>Tap <b>Share</b> ${shareIcon} ${iosOther ? 'in the address bar' : 'in Safari'}. On newer iPhones it sits behind the <b>⋯</b> button at the bottom right.</li>
        <li>Scroll down and tap <b>Add to Home Screen</b> ${plusIcon}</li>
        <li>Tap <b>Add</b>. Then open <b>Medu</b> from your home screen.</li>
      </ol>
      <p class="small">Open Medu from its icon before you tap “Download for the visit”: the home-screen app keeps its own copy of the play.</p>
      <div class="btns"><button class="pill quiet" data-act="close">Got it</button></div>`;
    return `<h2>Install Medu</h2>
      <p>Open your browser menu <b>⋮</b> and tap <b>Install app</b> (or <b>Add to Home screen</b>). Medu then opens full screen from its own icon.</p>
      <div class="btns"><button class="pill quiet" data-act="close">Got it</button></div>`;
  }

  async function install() {
    if (deferred) {
      const d = deferred; deferred = null;
      d.prompt();
      try { const r = await d.userChoice; if (r && r.outcome === 'accepted') { toast('Medu is on your home screen.'); hide(); } } catch (e) {}
      return;
    }
    sheet(steps());
    const c = document.getElementById('insCopy'); if (c) c.onclick = copyLink;
  }
  window.meduInstall = install;

  let btn = null;
  function hide() { if (btn) btn.remove(); btn = null; }
  function show() {
    if (standalone || btn) return;
    const links = document.querySelector('#home .cv-links'); if (!links) return;
    btn = document.createElement('button'); btn.id = 'btnInstall'; btn.type = 'button';
    btn.textContent = ios || inApp ? 'Add Medu to your home screen' : 'Install the app';
    btn.onclick = install;
    links.prepend(btn);
  }

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; show(); });
  window.addEventListener('appinstalled', () => { deferred = null; hide(); });
  // iPhone and in-app browsers never fire beforeinstallprompt; Android Chrome may hold it back, so the manual steps stay reachable
  if (!standalone && (ios || inApp || android)) show();

  // the home-screen app on iPhone is exempt from Safari's 7-day clean-up only once installed; ask for lasting storage there
  if (standalone) { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} }

  const st = document.createElement('style');
  st.textContent = '#sheetIn ol.ins{margin:6px 0 14px;padding:0 0 0 22px;color:#D9D1C1}#sheetIn ol.ins li{margin:0 0 12px;line-height:1.5}#sheetIn ol.ins b{color:#EFE7D8}#btnInstall{color:#D4B062!important}';
  document.head.appendChild(st);
})();
