// Window-to-window messaging.
// Inside Electron: IPC relay through the main process (preload.js).
// In a plain browser (testing): BroadcastChannel between two tabs.
(function () {
  const handlers = [];
  let bc = null;
  if (window.agape) {
    window.agape.onMessage((m) => handlers.forEach(h => h(m)));
  } else {
    bc = new BroadcastChannel('agape-media');
    bc.onmessage = (e) => handlers.forEach(h => h(e.data));
  }
  window.Sync = {
    send(msg) { window.agape ? window.agape.send(msg) : bc.postMessage(msg); },
    on(fn) { handlers.push(fn); }
  };
})();
