/**
 * Voice: push-to-talk through the browser's own speech recognition, consent first.
 * - No fake listening: "listening" shows only after the browser reports that recognition has started.
 * - No compulsory microphone: typing always works; unsupported browsers get a clear, disabled control.
 * - ORVUM never receives audio, only the transcript, which is shown before anything happens.
 * - The transcript goes through the same Ask router and the same commands as typing; anything consequential still
 *   needs the on-screen read-back, and the server refuses voice-only approval of money, stock, discounts or clients.
 */
                                                      

                                                                                                                                         
                                                                                                             
                                                                                              
                                             

                                                                                                                                                                                                                           
                                                                                                                                                                                                 

const KEY = 'orvum-x-voice-consent-v1';
const ERRORS                         = {
  'not-allowed': 'Microphone access was denied. You can type instead, or allow the microphone in your browser settings.',
  'service-not-allowed': 'Speech recognition is not allowed here. Type instead.',
  'no-speech': 'No speech was heard. Try again or type.',
  'audio-capture': 'No microphone was found. Type instead.',
  network: 'The browser’s speech service is not reachable. Type instead.',
};

export function createVoice(d           )        {
  const g = globalThis                                                                                                 ;
  const Rec = g.SpeechRecognition ?? g.webkitSpeechRecognition;
  const supported = !!Rec; let rec                     = null; let active = false; let heard = ''; let button                     = null;
  const consented = ()          => { try { return sessionStorage.getItem(KEY) === 'yes'; } catch { return false; } };
  const status = (t        )       => { const s = document.getElementById('mic-status'); if (s) s.textContent = t; };
  const pressed = (v         )       => { button?.setAttribute('aria-pressed', String(v)); };
  const unsupported = ()       => { d.toast('Voice is not supported in this browser. Type your question instead.', 'bad'); status('Voice not supported in this browser — type instead.'); };

  function consent(then            )       {
    const o = d.dialog(`<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="voice-h"><h2 id="voice-h">Use your voice?</h2>
      <p class="t2">Voice uses your browser’s own speech service. In Chrome and Edge the audio is sent to the browser maker’s servers to be transcribed; in Safari it may be processed by Apple. ORVUM never receives or keeps the audio — only the text, which is shown to you before anything happens.</p>
      <ul class="t2"><li>Hold the microphone button, or press it once to start and again to stop.</li><li>Anything consequential still needs an on-screen confirmation. Voice never approves money, stock, discounts or client actions.</li><li>You can always type instead.</li></ul>
      <div class="toolbar dialog-actions"><button type="button" class="btn primary" id="voice-yes">Allow for this visit</button><button type="button" class="btn ghost" data-act="dialog.close">Not now</button></div></div>`);
    o.querySelector                   ('#voice-yes')?.addEventListener('click', () => { try { sessionStorage.setItem(KEY, 'yes'); } catch { /* this visit only */ } d.closeDialog(); then(); });
  }
  function start()       {
    if (!Rec) { unsupported(); return; }
    if (!consented()) { consent(start); return; }
    if (active) return;
    try { rec = new Rec(); } catch { d.toast('Voice could not start. Type instead.', 'bad'); return; }
    rec.lang = 'en-GB'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1; heard = '';
    rec.onstart = () => { active = true; pressed(true); d.onState('listening'); status('Listening… release to send.'); };
    rec.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i]?.[0]?.transcript ?? ''; heard = t; const i = document.getElementById('ask-in')                           ; if (i) i.value = t; status(`Heard: ${t}`); };
    rec.onerror = (e) => { active = false; pressed(false); const m = ERRORS[e.error] ?? 'Voice stopped. Type instead.'; status(m); d.toast(m, e.error === 'no-speech' ? '' : 'bad'); d.onState('calm'); };
    rec.onend = () => { const was = active; active = false; pressed(false); if (was && heard.trim()) { status(`Sent: ${heard}`); d.onTranscript(heard); } else if (was) { d.onState('calm'); status('Nothing was heard.'); } };
    try { rec.start(); } catch { status('Voice could not start. Type instead.'); }
  }
  function stop()       { if (rec && active) { try { rec.stop(); } catch { /* already stopped */ } } }

  return {
    supported,
    mount(b) {
      button = b; if (!b) return;
      if (!supported) { b.setAttribute('aria-disabled', 'true'); b.title = 'Voice is not supported in this browser — type instead'; b.setAttribute('aria-label', 'Voice not supported in this browser; type instead'); }
      let downAt = 0; // hold to talk (release sends); a short tap toggles; keyboard Enter/Space toggles
      b.addEventListener('pointerdown', (e) => { if (!supported || e.button > 0) return; e.preventDefault(); if (active) { downAt = 0; stop(); } else { downAt = Date.now(); start(); } });
      b.addEventListener('pointerup', () => { if (downAt && Date.now() - downAt > 450) stop(); downAt = 0; });
      b.addEventListener('click', (e) => { e.preventDefault(); if (!supported) { unsupported(); return; } if (e.detail === 0) { if (active) stop(); else start(); } });
    },
    speak(text) {
      const s = (globalThis                                                    ).speechSynthesis; if (!s || !text) return;
      try { const u = new SpeechSynthesisUtterance(text.slice(0, 280)); u.lang = 'en-GB'; s.cancel(); s.speak(u); } catch { /* optional */ }
    },
    state: () => ({ supported, active, consented: consented() }),
  };
}
