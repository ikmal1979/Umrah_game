// Learning activity engine. Each activity type renders into the shared modal and
// resolves to { completed, pct (0-100 or null), effects[] }.
import { el, esc } from './UI.js';
import { recitationHTML } from './Recitation.js';

const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const FACES = { ustaz: '🧔🏽', ustaz2: '👳🏽', ustaz3: '🧔🏻', ustazah: '🧕🏻', pakcik: '👴🏽', default: '🧑🏽' };
const arabicHTML = (key, opts) => recitationHTML(key, opts);

export class ActivityRunner {
  constructor(ui, sfx, progress) { this.ui = ui; this.sfx = sfx; this.progress = progress; this.modal = ui.modal; }

  async run(act, ctx = {}) {
    const steps = act.type === 'sequence' ? act.steps : [act];
    const scores = []; const effects = [];
    this.modal.open({ title: '', body: '' });
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const info = { index: i, total: steps.length, last: i === steps.length - 1, id: ctx.id };
      const res = await this[`_${step.type}`](step, info, ctx);
      if (!res || !res.completed) { if (this.modal.isOpen) this.modal.close(); return { completed: false, pct: null, effects }; }
      if (res.pct != null) scores.push(res.pct);
      if (res.effect) effects.push(res.effect);
    }
    this.modal.close();
    const pct = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    return { completed: true, pct, effects };
  }

  _dots(info) {
    if (info.total <= 1) return '';
    return `<div class="step-dots">${Array.from({ length: info.total }, (_, i) => `<i class="${i <= info.index ? 'on' : ''}"></i>`).join('')}</div>`;
  }

  _abortable(resolve) { return () => resolve({ completed: false }); }

  // ------------------------------------------------------------ dialogue
  _dialogue(act, info) {
    return new Promise((resolve) => {
      let i = 0, correct = 0, asked = 0, typing = null;
      const face = FACES[act.avatar] || FACES.default;
      const render = () => {
        const line = act.lines[i];
        const wrap = el('div');
        wrap.innerHTML = `${this._dots(info)}<div class="dlg"><div class="dlg-face">${face}</div><div style="flex:1">
          <div class="dlg-name">${esc(act.speaker)}</div><div class="dlg-role">${esc(act.role || '')}</div>
          <div class="dlg-text"></div>${line.arabic ? arabicHTML(line.arabic) : ''}${line.translation ? `<div class="dlg-trans">${esc(line.translation)}</div>` : ''}
          <div class="choices"></div><div class="fb"></div></div></div>`;
        const textEl = wrap.querySelector('.dlg-text');
        const isLast = i === act.lines.length - 1;
        const next = () => {
          if (typing) { clearInterval(typing); typing = null; textEl.textContent = line.text; showChoices(); return; }
          if (line.choices && !line.answered) return;
          if (isLast) resolve({ completed: true, pct: asked ? Math.round((correct / asked) * 100) : null });
          else { i++; render(); }
        };
        const buttons = [{ label: isLast ? 'Selesai ✓' : 'Seterusnya ▶', cls: 'gold', primary: true, onClick: next }];
        this.modal.set({ title: act.speaker, icon: '💬', body: wrap, buttons, closable: true, onClose: this._abortable(resolve) });
        const showChoices = () => {
          if (!line.choices || wrap.querySelector('.choice')) return;
          const box = wrap.querySelector('.choices');
          shuffle(line.choices).forEach((c) => {
            const b = el('button', 'choice', esc(c.text));
            b.addEventListener('click', () => {
              if (line.answered) return;
              line.answered = true; asked++;
              if (c.correct) { correct++; this.sfx.correct(); } else this.sfx.wrong();
              this.progress.recordAnswer(c.correct);
              box.querySelectorAll('.choice').forEach((x) => { x.disabled = true; });
              b.classList.add(c.correct ? 'correct' : 'wrong');
              if (!c.correct) {
                const right = [...box.children].find((x) => x.textContent === line.choices.find((cc) => cc.correct).text);
                right?.classList.add('correct');
              }
              wrap.querySelector('.fb').innerHTML = `<div class="feedback ${c.correct ? 'ok' : 'no'}"><b>${c.correct ? '✔ Betul!' : '✖ Kurang tepat'}</b>${esc(c.reply)}</div>`;
              this.modal.setButtons([{ label: isLast ? 'Selesai ✓' : 'Seterusnya ▶', cls: 'gold', primary: true, onClick: next }]);
            });
            box.appendChild(b);
          });
        };
        // typewriter
        let n = 0;
        typing = setInterval(() => {
          n += 2; textEl.textContent = line.text.slice(0, n);
          if (n >= line.text.length) { clearInterval(typing); typing = null; showChoices(); }
        }, 16);
        line.answered = false;
      };
      render();
    });
  }

  // ------------------------------------------------------------ info
  _info(act, info) {
    return new Promise((resolve) => {
      const wrap = el('div');
      let html = this._dots(info);
      for (const s of act.sections) {
        if (s.h) html += `<h3>${esc(s.h)}</h3>`;
        if (s.arabic) html += arabicHTML(s.arabic, { makna: !(s.p && s.p.includes('"')) });
        if (s.p) html += `<p>${s.p}</p>`;
        if (s.list) html += `<ul>${s.list.map((x) => `<li>${x}</li>`).join('')}</ul>`;
      }
      wrap.innerHTML = html;
      this.modal.set({ title: act.title, icon: act.icon || '📘', body: wrap, closable: true, onClose: this._abortable(resolve),
        buttons: [{ label: info.last ? 'Faham ✓' : 'Teruskan ▶', cls: 'gold', primary: true, onClick: () => resolve({ completed: true, pct: null }) }] });
    });
  }

  // ------------------------------------------------------------ quiz
  _quiz(act, info) {
    return new Promise((resolve) => {
      let qs, idx, correct;
      const start = () => {
        qs = shuffle(act.questions).slice(0, act.count || act.questions.length).map((q) => {
          const order = shuffle(q.options.map((_, i) => i));
          const ans = Array.isArray(q.answer) ? q.answer : [q.answer];
          return { ...q, opts: order.map((i) => q.options[i]), correctSet: new Set(order.map((orig, pos) => (ans.includes(orig) ? pos : -1)).filter((x) => x >= 0)) };
        });
        idx = 0; correct = 0; renderQ();
      };
      const renderQ = () => {
        const q = qs[idx];
        const wrap = el('div');
        wrap.innerHTML = `${this._dots(info)}<div class="q-head"><span>Soalan ${idx + 1} / ${qs.length}</span><span>✔ ${correct}</span></div>
          ${q.situation ? `<div class="q-situation">${esc(q.situation)}</div>` : ''}
          <div class="q-text">${esc(q.q)}</div>${q.multi ? '<div class="q-hint">Pilih SEMUA jawapan yang betul, kemudian tekan Semak.</div>' : ''}
          <div class="choices"></div><div class="fb"></div>`;
        const box = wrap.querySelector('.choices');
        const picked = new Set();
        let locked = false;
        const finish = () => {
          locked = true;
          const ok = q.correctSet.size === picked.size && [...picked].every((p) => q.correctSet.has(p));
          if (ok) { correct++; this.sfx.correct(); } else this.sfx.wrong();
          this.progress.recordAnswer(ok);
          [...box.children].forEach((b, i) => {
            b.disabled = true;
            if (q.correctSet.has(i)) b.classList.add('correct');
            else if (picked.has(i)) b.classList.add('wrong');
          });
          wrap.querySelector('.fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? '✔ Betul! Syabas.' : '✖ Kurang tepat.'}</b>${esc(q.explain || '')}</div>`;
          wrap.querySelector('.q-head span:last-child').textContent = `✔ ${correct}`;
          const last = idx === qs.length - 1;
          this.modal.setButtons([{ label: last ? 'Lihat Keputusan' : 'Soalan Seterusnya ▶', cls: 'gold', primary: true, onClick: () => { if (last) result(); else { idx++; renderQ(); } } }]);
          wrap.querySelector('.fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        };
        q.opts.forEach((o, i) => {
          const b = el('button', `choice ${q.arabicOptions ? 'ar' : ''}`, esc(o));
          b.addEventListener('click', () => {
            if (locked) return;
            if (q.multi) { picked.has(i) ? picked.delete(i) : picked.add(i); b.classList.toggle('selected'); this.sfx.click(); this.modal.setButtons(btns()); }
            else { picked.add(i); finish(); }
          });
          box.appendChild(b);
        });
        const btns = () => (q.multi ? [{ label: 'Semak ✓', cls: 'gold', primary: true, disabled: picked.size === 0, onClick: () => { if (!locked && picked.size) finish(); } }] : []);
        this.modal.set({ title: act.title, icon: '❓', body: wrap, buttons: btns(), closable: true, onClose: this._abortable(resolve) });
      };
      const result = () => {
        const pct = Math.round((correct / qs.length) * 100);
        const pass = pct >= (act.passPct ?? 60);
        const stars = pct >= 100 ? 3 : pct >= 80 ? 2 : pct >= (act.passPct ?? 60) ? 1 : 0;
        if (info.id) this.progress.recordBest(info.id, pct);
        const wrap = el('div', 'result');
        wrap.innerHTML = `${this._dots(info)}<div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
          <div class="score">${pct}%</div><p>${correct} daripada ${qs.length} jawapan betul.</p>
          <div class="feedback ${pass ? 'ok' : 'no'}"><b>${pass ? (pct === 100 ? 'MasyaAllah, markah penuh!' : 'Tahniah, anda lulus!') : 'Belum lulus — cuba lagi!'}</b>
          ${pass ? 'Teruskan usaha murni anda.' : `Anda perlukan sekurang-kurangnya ${act.passPct ?? 60}%. Baca penerangan dengan teliti dan cuba sekali lagi.`}</div>`;
        if (pass) this.sfx.badge(); else this.sfx.wrong();
        const buttons = pass
          ? [{ label: 'Teruskan ▶', cls: 'gold', primary: true, onClick: () => resolve({ completed: true, pct }) }]
          : [{ label: 'Tutup', onClick: () => resolve({ completed: false }) }, { label: '🔁 Cuba Lagi', cls: 'gold', primary: true, onClick: start }];
        this.modal.set({ title: act.title, icon: pass ? '🏆' : '📖', body: wrap, buttons });
      };
      start();
    });
  }

  // ------------------------------------------------------------ choice (no wrong answer)
  _choice(act, info) {
    return new Promise((resolve) => {
      const wrap = el('div');
      wrap.innerHTML = `${this._dots(info)}<p class="q-text">${esc(act.prompt)}</p><div class="choices"></div>`;
      const box = wrap.querySelector('.choices');
      act.options.forEach((o) => {
        const b = el('button', 'choice', `<b>${esc(o.text)}</b><br><small>${esc(o.desc || '')}</small>`);
        b.addEventListener('click', () => { this.sfx.correct(); resolve({ completed: true, pct: null, effect: o.effect }); });
        box.appendChild(b);
      });
      this.modal.set({ title: act.title, icon: '✂️', body: wrap, buttons: [], closable: true, onClose: this._abortable(resolve) });
    });
  }

  // ------------------------------------------------------------ drag & drop family
  _order(act, info) {
    const items = act.items.map((t, i) => ({ text: t, key: String(i) }));
    let pool = shuffle(items);
    if (pool.every((x, i) => x.key === String(i))) pool = pool.reverse();
    return this._dnd(act, info, {
      pool,
      layout: (slotsEl) => items.map((_, i) => {
        const s = el('div', 'slot'); s.innerHTML = `<div class="slot-label">${i + 1}</div>`;
        const drop = el('div', 'slot-drop'); s.appendChild(drop); slotsEl.appendChild(s);
        return { drop, capacity: 1, expect: String(i) };
      }),
      slotsClass: 'slots',
    });
  }

  _categorize(act, info) {
    const items = act.items.map((it, i) => ({ text: it.text, key: it.cat, id: i }));
    return this._dnd(act, info, {
      pool: shuffle(items),
      layout: (slotsEl) => act.categories.map((c) => {
        const b = el('div', 'bin'); b.innerHTML = `<div class="bin-title">${esc(c.label)}</div>`;
        const drop = el('div', 'slot-drop'); b.appendChild(drop); slotsEl.appendChild(b);
        return { drop, capacity: 99, expect: c.id };
      }),
      slotsClass: 'bins',
    });
  }

  _match(act, info) {
    const items = act.pairs.map((p, i) => ({ text: p.right, key: String(i) }));
    return this._dnd(act, info, {
      pool: shuffle(items),
      layout: (slotsEl) => shuffle(act.pairs.map((p, i) => ({ ...p, i }))).map((p) => {
        const s = el('div', 'slot'); s.innerHTML = `<div class="slot-label wide">${esc(p.left)}</div>`;
        const drop = el('div', 'slot-drop'); s.appendChild(drop); slotsEl.appendChild(s);
        return { drop, capacity: 1, expect: String(p.i) };
      }),
      slotsClass: 'slots',
    });
  }

  /** Generic drag-and-drop board (pointer events: mouse + touch; tap-to-place fallback). */
  _dnd(act, info, cfg) {
    return new Promise((resolve) => {
      const wrap = el('div');
      wrap.innerHTML = `${this._dots(info)}<div class="dnd-instr">${esc(act.instructions || '')}</div>`;
      const poolEl = el('div', 'pool'); wrap.appendChild(poolEl);
      const slotsEl = el('div', cfg.slotsClass); wrap.appendChild(slotsEl);
      const fb = el('div'); wrap.appendChild(fb);
      const zones = cfg.layout(slotsEl);
      const poolZone = { drop: poolEl, capacity: 999, expect: null };
      const allZones = [poolZone, ...zones];
      let selected = null, firstAttempt = null, solved = false;

      const zoneOf = (node) => allZones.find((z) => z.drop === node.closest('.slot-drop, .pool'));
      const place = (card, zone) => {
        if (solved) return;
        const from = zoneOf(card);
        if (zone === from) return;
        if (zone.drop.children.length >= zone.capacity) {
          const other = zone.drop.lastElementChild;     // swap
          from.drop.appendChild(other);
        }
        zone.drop.appendChild(card);
        card.classList.remove('correct', 'wrong');
        this.sfx.click();
        refresh();
      };
      const select = (card) => {
        if (selected) selected.classList.remove('selected');
        selected = selected === card ? null : card;
        if (selected) selected.classList.add('selected');
      };

      const makeCard = (it) => {
        const c = el('div', 'card', esc(it.text));
        c.dataset.key = it.key;
        let start = null, ghost = null, hoverZone = null;
        c.addEventListener('pointerdown', (e) => {
          if (solved) return;
          e.preventDefault();
          start = { x: e.clientX, y: e.clientY, id: e.pointerId };
          c.setPointerCapture(e.pointerId);
        });
        c.addEventListener('pointermove', (e) => {
          if (!start || e.pointerId !== start.id) return;
          if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 7) {
            ghost = c.cloneNode(true); ghost.classList.add('ghost'); ghost.classList.remove('selected');
            ghost.style.width = `${c.offsetWidth}px`;
            document.body.appendChild(ghost); c.style.opacity = '0.3';
          }
          if (ghost) {
            ghost.style.left = `${e.clientX - c.offsetWidth / 2}px`; ghost.style.top = `${e.clientY - 22}px`;
            const under = document.elementFromPoint(e.clientX, e.clientY);
            const z = under && allZones.find((zz) => zz.drop === under.closest('.slot-drop, .pool') || zz.drop.parentElement === under.closest('.slot, .bin'));
            if (hoverZone !== z) {
              hoverZone?.drop.parentElement.classList.remove('hover');
              hoverZone = z; if (z && z !== poolZone) z.drop.parentElement.classList.add('hover');
            }
          }
        });
        const up = (e) => {
          if (!start || e.pointerId !== start.id) return;
          if (ghost) {
            ghost.remove(); ghost = null; c.style.opacity = '';
            hoverZone?.drop.parentElement.classList.remove('hover');
            if (hoverZone) place(c, hoverZone);
            hoverZone = null;
            if (selected) { selected.classList.remove('selected'); selected = null; }
          } else if (e.type === 'pointerup') {
            // tap: select, or if another card is selected and this one sits in a slot, swap into its slot
            if (selected && selected !== c && zoneOf(c) !== poolZone) place(selected, zoneOf(c)), selected.classList.remove('selected'), selected = null;
            else select(c);
          }
          start = null;
        };
        c.addEventListener('pointerup', up);
        c.addEventListener('pointercancel', up);
        return c;
      };
      // tap on a zone to place the selected card
      for (const z of allZones) {
        const target = z === poolZone ? z.drop : z.drop.parentElement;
        target.addEventListener('click', (e) => {
          if (!selected || e.target.closest('.card')) return;
          const c = selected; c.classList.remove('selected'); selected = null; place(c, z);
        });
      }
      cfg.pool.forEach((it) => poolEl.appendChild(makeCard(it)));

      const check = () => {
        let right = 0, total = 0;
        for (const z of zones) {
          for (const c of z.drop.children) {
            total++;
            const ok = c.dataset.key === z.expect;
            c.classList.toggle('correct', ok); c.classList.toggle('wrong', !ok);
            if (ok) right++;
          }
        }
        const all = cfg.pool.length;
        if (firstAttempt === null) {
          firstAttempt = Math.round((right / all) * 100);
          for (let i = 0; i < all; i++) this.progress.recordAnswer(i < right);
        }
        if (right === all) {
          solved = true; this.sfx.correct();
          if (info.id) this.progress.recordBest(info.id, firstAttempt);
          fb.innerHTML = `<div class="feedback ok"><b>✔ Semua betul! ${firstAttempt === 100 ? 'Cubaan pertama sempurna!' : `(Cubaan pertama: ${firstAttempt}%)`}</b>${esc(act.explain || '')}</div>`;
          this.modal.setButtons([{ label: info.last ? 'Selesai ✓' : 'Teruskan ▶', cls: 'gold', primary: true, onClick: () => resolve({ completed: true, pct: firstAttempt }) }]);
        } else {
          this.sfx.wrong();
          fb.innerHTML = `<div class="feedback no"><b>✖ ${right}/${all} betul.</b>Kad merah berada di tempat yang salah. Alihkan kad tersebut dan semak semula.</div>`;
        }
        fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      const refresh = () => {
        if (solved) return;
        const ready = poolEl.children.length === 0;
        this.modal.setButtons([{ label: 'Semak ✓', cls: 'gold', primary: true, disabled: !ready, onClick: check }]);
      };
      this.modal.set({ title: act.title, icon: '🧩', body: wrap, closable: true, onClose: this._abortable(resolve) });
      refresh();
    });
  }
}
