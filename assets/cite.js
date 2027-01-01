/* Chicago and APA references for the academic papers. Used by Articles and Journals and by the 3D library.
   PRCite(entry) gives { chicago, apa, chicagoHTML, apaHTML, thin }. thin is 1 when the journal or its volume is not on file. */
(function () {
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const PART = /^(de|del|della|di|da|dos|du|van|von|der|den|ten|le|la|al|el|bin)$/i, TAIL = /^(jr|sr|ii|iii|iv)\.?$/i;
  function people(by) {
    let s = String(by || '').trim(), more = false; if (!s) return { list: [], more };
    s = s.replace(/,?\s+(et al\.?|and others)$/i, () => { more = true; return ''; });
    const list = s.split(/\s*,\s*(?:and|&)\s+|\s+(?:and|&)\s+|\s*;\s*|\s*,\s*/).filter(Boolean).reduce((a, x) => { if (TAIL.test(x) && a.length) a[a.length - 1] += ' ' + x; else a.push(x); return a; }, []).map(n => {
      const w = n.split(/\s+/); let tail = ''; if (w.length > 2 && TAIL.test(w[w.length - 1])) tail = w.pop(); if (w.length < 2) return { last: n, first: '', tail };
      let k = w.length - 1; for (let i = 1; i < w.length - 1; i++) if (PART.test(w[i])) { k = i; break; } return { first: w.slice(0, k).join(' '), last: w.slice(k).join(' '), tail }; });
    return { list, more };
  }
  const initials = f => f.split(/\s+/).map(w => w.split('-').map(p => p ? p[0].toUpperCase() + '.' : '').join('-')).join(' ');
  function where(e) {                                    // the source line on file, taken apart
    const s = String(e.src || '').trim(), g = (r, k = 1) => { const m = r.exec(s); return m ? m[k] : ''; }, vol = g(/\bvol\.\s*([\w.-]+?)(?=[\s,.]|$)/i), no = g(/\bno\.\s*([\w.-]+?)(?=[\s,.]|$)/i), pp = g(/\bpp?\.\s*([\w-]+)/i).replace(/-/g, '\u2013');
    let name = s.split(/[,.]?\s+(?:vol|no|pp?)\.\s/i)[0].replace(/,?\s*(1[89]|20)\d\d\.?$/, '').replace(/^.*translated by [^.]*\.\s*/i, '').trim(); if (/^(chapter|dissertation|none|vol\. .*)$/i.test(name)) name = ''; return { name, vol, no, pp };
  }
  const period = s => /[.?!]["\u201d]?$/.test(s) ? s : s + '.';
  function cite(e) {
    const { list, more } = people(e.by), w = where(e), y = e.y || 'n.d.', link = e.doi ? 'https://doi.org/' + e.doi : e.url && !/scholar\.google/.test(e.url) ? e.url : '', i = s => `<i>${esc(s)}</i>`;
    const flip = (p, n) => (n ? [p.first, p.last, p.tail].filter(Boolean).join(' ') : p.first ? `${p.last}, ${p.first}${p.tail ? ', ' + p.tail : ''}` : p.last), few = list.length > 10 ? list.slice(0, 7) : list, cut = more || list.length > 10;
    const names = few.map(flip), chi = !names.length ? '' : cut ? names.join(', ') + ', et al.' : names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ', and ' + names[names.length - 1];
    const A = list.slice(0, 20).map(p => p.first ? `${p.last}, ${initials(p.first)}${p.tail ? ', ' + p.tail : ''}` : p.last), apa = !A.length ? '' : more ? A.join(', ') + ', et al.' : A.length === 1 ? A[0] : A.slice(0, -1).join(', ') + ', & ' + A[A.length - 1];
    const t = e.t.trim(), end = /[?!.]$/.test(t) ? '' : '.', k = e.k || '', thesis = /thesis|dissertation/i.test(k), chapter = /chapter/i.test(k), college = /college/i.test(k); let c, a;
    const head = chi ? esc(period(chi)) + ' ' : '', who = apa ? esc(period(apa)) + ' ' : '', when = `(${y}). `, url = link ? ' ' + esc(link) : '', q = `\u201c${esc(t.replace(/\u201c/g, '\u2018').replace(/\u201d/g, '\u2019').replace(/"([^"]*)"/g, '\u2018$1\u2019'))}${end}\u201d `;
    if (thesis || college) { const place = w.name.replace(/^(PhD thesis|Dissertation),?\s*/i, ''), kind = college ? 'Research paper' : 'PhD diss.'; c = `${head}${q}${esc([kind, place, y].filter(Boolean).join(', '))}.${url}`; a = `${who}${when}${i(t)} [${college ? 'Research paper' : 'Doctoral dissertation'}${place ? ', ' + esc(place) : ''}].${url}`; }
    else if (chapter) { const bk = e.bk || '', pub = esc(w.name); c = `${head}${q}${bk ? 'In ' + i(bk) + (w.pp ? ', ' + w.pp : '') : 'Book chapter'}.${pub ? ' ' + pub + ',' : ''} ${y}.${url}`; a = `${who}${when}${bk ? esc(t) + end + ' In ' + i(bk) + (w.pp ? ` (pp. ${w.pp})` : '') + '.' : esc(t.replace(/\.$/, '')) + ' [Book chapter].'}${pub ? ' ' + pub + '.' : ''}${url}`; }
    else { c = `${head}${q}${w.name ? i(w.name) : ''}${w.vol ? ' ' + w.vol : ''}${w.no ? `, no. ${w.no}` : ''}${w.name ? ` (${y})` : y}${w.pp ? ': ' + w.pp : ''}.${url}`; a = `${who}${when}${esc(t)}${end}${w.name ? ' ' + i(w.name) + (w.vol ? `, ${i(w.vol)}${w.no ? `(${w.no})` : ''}` : w.no ? `, (${w.no})` : '') + (w.pp ? ', ' + w.pp : '') + '.' : ''}${url}`; if (!apa) a = `${esc(t)}${end} ${when}${w.name ? i(w.name) + '.' : ''}${url}`; }
    const plain = h => h.replace(/<\/?i>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/ {2,}/g, ' ').trim(), tidy = h => h.replace(/ {2,}/g, ' ').replace(/\.\./g, '.').replace(/\s+([.,])/g, '$1').trim();
    c = tidy(c); a = tidy(a); return { chicago: plain(c), apa: plain(a), chicagoHTML: c, apaHTML: a, thin: !w.name || !(w.vol || w.no || w.pp || thesis || college || e.bk) || chapter && !e.bk || !list.length || !e.y ? 1 : 0 };
  }
  cite.copy = async function (html, text) { try { await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]); return true; } catch (x) { try { await navigator.clipboard.writeText(text); return true; } catch (y) { return false; } } };
  globalThis.PRCite = cite;
})();
