// Letter for TMoms. Everything here runs in the visitor's browser.
// Nothing is sent from this page: the Content-Security-Policy blocks all network
// connections (connect-src 'none'). Email only happens when the visitor opens
// their own mail app or Gmail.
{
const TO = 'tattooedmomphilly@gmail.com';
const SUBJ = 'Letter of Support RE: 530 South Street, Philadelphia, PA 19147';
const RELS = ['neighbor','resident','business owner','neighborhood worker','patron','community partner'];
const LABELS = ['Neighbor','Nearby resident','Local business owner','Work in the area','Patron','Community partner'];
const PHR = ['a neighbor','a resident of the surrounding neighborhood','a local business owner','someone who works in the neighborhood','a patron of Tattooed Mom','a community partner of Tattooed Mom'];
const KEY = 'tmoms-draft-v2';
const OLD_KEYS = ['tmoms-letter-v1'];

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => new Date().toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'});
const joinList = a => a.length < 2 ? a.join('') : a.length == 2 ? a.join(' and ') : a.slice(0, -1).join(', ') + ', and ' + a.at(-1);

$('rels').innerHTML = RELS.map((r, i) => `<label><input type="checkbox" id="rel${i}" value="${r}"><span>${LABELS[i]}</span></label>`).join('');

function data() {
  return {
    name: $('name').value.trim(),
    rels: RELS.filter((r, i) => $('rel' + i).checked),
    reason: $('reason').value.trim(),
    sig: $('sig').checked
  };
}

function blocks(d) {
  const rel = d.rels.length ? joinList(d.rels.map(r => PHR[RELS.indexOf(r)])) : 'a supporter of Tattooed Mom';
  const paras = d.reason ? d.reason.split(/\n\s*\n/).map(s => s.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean) : [];
  return [
    [today()],
    ['Honorable William Bergman', 'Zoning Board of Adjustment', 'City of Philadelphia', '1515 Arch Street, 18th Floor', 'Philadelphia, PA 19102'],
    ['RE: 530 South Street, Philadelphia, PA 19147', 'Zoning Board of Adjustment, Philadelphia County'],
    ['Dear Chairman Bergman,'],
    [`I am writing in support of Tattooed Mom, the business located at 530 South Street. I am ${rel}. I support the use for assembly and entertainment on the first and second floor of this restaurant.`],
    ...(paras.length ? paras.map(p => [p]) : [[{ph: 'Your personal reason for supporting events and entertainment here.'}]]),
    ['Respectfully submitted,'],
    [...(d.sig ? [d.name ? '/s/ ' + d.name : {ph: '/s/ Your name'}] : []), d.name || {ph: 'Your name'}]
  ];
}

const plain = d => blocks(d).map(b => b.map(l => typeof l == 'string' ? l : '').join('\n')).join('\n\n');

function render() {
  const d = data();
  $('paper').innerHTML = blocks(d).map(b => '<p>' + b.map(l => typeof l == 'string' ? esc(l) : `<span class="ph">${esc(l.ph)}</span>`).join('<br>') + '</p>').join('');
  $('gmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(TO)}&su=${encodeURIComponent(SUBJ)}&body=${encodeURIComponent(plain(d))}`;
  save();
}

function check() {
  const d = data(), miss = [];
  if (!d.name) miss.push('your name');
  if (!d.rels.length) miss.push('how you are connected');
  if (!d.reason) miss.push('your reason');
  if (miss.length) { say('Add ' + joinList(miss) + ' first.', true); return null; }
  return d;
}
function say(t, err) { const m = $('msg'); m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); }

// PDF
function buildPdf(d) {
  const {jsPDF} = window.jspdf;
  const doc = new jsPDF({unit: 'pt', format: 'letter'});
  const M = 72, W = 612 - M * 2, H = 792, LH = 16;
  let y = M;
  doc.setFont('times', 'normal'); doc.setFontSize(12);
  for (const b of blocks(d)) {
    for (const l of b) {
      for (const ln of doc.splitTextToSize(typeof l == 'string' ? l : '', W)) {
        if (y > H - M) { doc.addPage(); y = M; }
        doc.text(ln, M, y); y += LH;
      }
    }
    y += LH * 0.8;
  }
  return doc.output('blob');
}
const FNAME = 'TMoms support letter.pdf';

$('pdf').addEventListener('click', async () => {
  const d = check(); if (!d) return;
  if (!window.jspdf) { say('The PDF maker did not load. Try reloading the page.', true); return; }
  const blob = buildPdf(d);
  const file = new File([blob], FNAME, {type: 'application/pdf'});
  const touch = matchMedia('(pointer:coarse)').matches;
  try {
    if (touch && navigator.canShare?.({files: [file]})) {
      await navigator.share({files: [file], title: 'TMoms support letter'});
      say('Shared. Pick Mail to attach it to an email to TMoms.'); return;
    }
  } catch (e) { if (e.name === 'AbortError') return; }
  try {
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = FNAME; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    say('PDF ready. Check your downloads.');
  } catch (e) { say('Your browser blocked the download. Use Copy the text instead.', true); }
});

// Email
$('send').addEventListener('click', () => {
  const d = check(); if (!d) return;
  location.href = `mailto:${TO}?subject=${encodeURIComponent(SUBJ)}&body=${encodeURIComponent(plain(d))}`;
  say('Your email app should open with the letter filled in. Review it and hit send.');
});
$('gmail').addEventListener('click', e => {
  if (!check()) { e.preventDefault(); return; }
  say('Gmail should open with the letter filled in. Review it and hit send.');
});
$('copy').addEventListener('click', async () => {
  const d = check(); if (!d) return;
  try { await navigator.clipboard.writeText(plain(d)); say('Letter copied. Paste it into an email to ' + TO + '.'); }
  catch (e) { say('Copy was blocked. Select the letter above and copy it by hand.', true); }
});

// Writing helper: builds a draft only from the visitor's own answers
const WZ = [
  {k:'go', q:'What brings you to Tattooed Mom?', hint:'Pick any that fit.', multi:true, opts:[['drag','drag shows'],['music','live music'],['comedy','comedy and open mics'],['art','art markets and community events'],['hang','food and drinks with friends']]},
  {k:'often', q:'How often do you go?', hint:'Pick one, or skip.', opts:[['wk','every week or so'],['mo','a few times a month'],['yr','a few times a year'],['first','I want to go once events are back']]},
  {k:'since', q:'How long have you been going?', hint:'Optional. For example: since 2015, or for about ten years.', text:'since…'},
  {k:'mean', q:'What do these events mean to you or the community?', hint:'Pick any that fit.', multi:true, opts:[['safe','a safe space for LGBTQ+ people'],['stage','a stage for local artists and performers'],['expr','an outlet for creative expression'],['comm','a place to find community'],['culture','part of what makes South Street and Philadelphia unique'],['biz','a draw that brings people to South Street businesses']]},
  {k:'mem', q:'Is there a show or moment that stuck with you?', hint:'Optional, but one real detail makes a letter much stronger. This letter may become public, so ask before naming a performer or anyone else.', text:'For example: the first drag show I ever saw was upstairs at TMoms…', long:true},
];
let ws = 0, wa = {};
const sentence = s => { s = s.trim(); if (!s) return ''; s = s[0].toUpperCase() + s.slice(1); return /[.!?]$/.test(s) ? s : s + '.'; };
function compose() {
  const pick = k => { const st = WZ.find(x => x.k == k), v = wa[k]; if (!v) return []; return (Array.isArray(v) ? v : [v]).map(id => st.opts.find(o => o[0] == id)[1]); };
  const out = [];
  const go = pick('go'), often = wa.often, since = (wa.since || '').trim().replace(/[.]$/, '');
  if (often == 'first') {
    out.push(go.length ? `I want to see ${joinList(go)} at Tattooed Mom once live events are allowed again.` : 'I want to see live events at Tattooed Mom once they are allowed again.');
  } else if (go.length || often || since) {
    let s = `I come to Tattooed Mom${go.length ? ' for ' + joinList(go) : ''}`;
    if (often) s += `, ${pick('often')[0]}`;
    if (since) s += `, and have ${/^(since|for)\b/i.test(since) ? since : 'since ' + since}`;
    out.push(s + '.');
  }
  const mean = pick('mean').filter(m => !m.startsWith('a draw'));
  if (mean.length) out.push(`To me, these events are ${joinList(mean)}.`);
  if ((wa.mean || []).includes('biz')) out.push('They also bring people to South Street, which helps the businesses around it.');
  if (wa.mem && wa.mem.trim()) out.push(sentence(wa.mem));
  out.push('Live performances, music and drag make Tattooed Mom a vital part of this neighborhood, and I hope the Board will allow them to return.');
  return out.join(' ');
}
function wizDraw() {
  const last = ws == WZ.length;
  $('wizStep').textContent = last ? 'Your draft' : `Question ${ws + 1} of ${WZ.length}`;
  $('wizBack').disabled = ws == 0; $('wizBack').style.visibility = ws == 0 ? 'hidden' : 'visible';
  $('wizNext').textContent = last ? 'Use this draft' : ws == WZ.length - 1 ? 'See my draft' : 'Next';
  if (last) {
    $('wizBody').innerHTML = `<h3>Here's a starting point</h3><p>It's built only from your answers. Edit it however you like once it's in the box.</p><div class="draft" id="wizDraft"></div>`;
    $('wizDraft').textContent = compose(); return;
  }
  const st = WZ[ws], v = wa[st.k];
  let h = `<h3>${esc(st.q)}</h3><p>${esc(st.hint)}</p>`;
  if (st.opts) h += `<div class="chips">${st.opts.map(([id, t]) => `<label><input type="${st.multi ? 'checkbox' : 'radio'}" name="wz" value="${id}"${(Array.isArray(v) ? v.includes(id) : v == id) ? ' checked' : ''}><span>${esc(t[0].toUpperCase() + t.slice(1))}</span></label>`).join('')}</div>`;
  else h += st.long ? `<textarea id="wzt" class="wzt" placeholder="${esc(st.text)}">${esc(v || '')}</textarea>` : `<input type="text" id="wzt" placeholder="${esc(st.text)}" value="${esc(v || '')}">`;
  $('wizBody').innerHTML = h;
}
function wizRead() {
  if (ws >= WZ.length) return;
  const st = WZ[ws];
  if (st.opts) { const c = [...$('wizBody').querySelectorAll('input:checked')].map(e => e.value); wa[st.k] = st.multi ? c : (c[0] || ''); }
  else wa[st.k] = $('wzt').value;
}
$('wizBody').addEventListener('click', e => {
  const i = e.target.closest('label')?.querySelector('input[type=radio]');
  if (i && i.checked && i.dataset.was) { i.checked = false; e.preventDefault(); }
  $('wizBody').querySelectorAll('input[type=radio]').forEach(r => r.dataset.was = r.checked ? '1' : '');
});
$('wizBody').addEventListener('input', e => e.stopPropagation());
$('wizBody').addEventListener('change', e => e.stopPropagation());
$('wizOpen').addEventListener('click', () => { const w = $('wiz'); w.hidden = !w.hidden; $('wizOpen').setAttribute('aria-expanded', String(!w.hidden)); if (!w.hidden) { ws = 0; wizDraw(); } });
$('wizClose').addEventListener('click', () => { wizRead(); $('wiz').hidden = true; $('wizOpen').setAttribute('aria-expanded', 'false'); });
$('wizBack').addEventListener('click', () => { wizRead(); if (ws > 0) { ws--; wizDraw(); } });
$('wizNext').addEventListener('click', () => {
  if (ws == WZ.length) {
    const r = $('reason'), txt = compose();
    r.value = r.value.trim() ? r.value.trim() + '\n\n' + txt : txt;
    $('wiz').hidden = true; $('wizOpen').setAttribute('aria-expanded', 'false');
    render(); r.focus(); say('Draft added. Read it over and make it sound like you.'); return;
  }
  wizRead(); ws++; wizDraw();
});

// Draft saving: off unless the visitor turns it on
const store = {
  get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
  set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} },
  del() { try { localStorage.removeItem(KEY); OLD_KEYS.forEach(k => localStorage.removeItem(k)); } catch (e) {} }
};
function save() { if ($('remember').checked) store.set(data()); }
$('remember').addEventListener('change', e => {
  e.stopPropagation();
  if ($('remember').checked) { save(); say('Your draft will be kept on this device until you clear it.'); }
  else { store.del(); say('Saved draft removed from this device.'); }
});
$('clearAll').addEventListener('click', () => {
  store.del();
  $('f').reset();
  wa = {}; ws = 0; $('wiz').hidden = true;
  render(); say('Cleared. Nothing is saved on this device.');
});

// Drafts saved by older versions of this page held more than we now ask for: remove them.
try { OLD_KEYS.forEach(k => localStorage.removeItem(k)); } catch (e) {}
const saved = store.get();
if (saved) {
  $('remember').checked = true;
  $('name').value = saved.name || '';
  $('reason').value = saved.reason || '';
  $('sig').checked = saved.sig !== false;
  RELS.forEach((r, i) => { $('rel' + i).checked = (saved.rels || []).includes(r); });
}

$('f').addEventListener('input', render);
$('f').addEventListener('change', render);
$('f').addEventListener('submit', e => e.preventDefault());
render();
}
