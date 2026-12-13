(function () {
    'use strict';
    var KB = null, TAB = 'cities';

    function esc(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function norm(v) {
        return String(v == null ? '' : v).toLowerCase()
            .replace(/[\u064B-\u0652\u0640]/g, '')
            .replace(/[\u0623\u0625\u0622]/g, '\u0627')
            .replace(/\u0649/g, '\u064A')
            .replace(/\u0629/g, '\u0647')
            .replace(/[^\u0621-\u064a0-9\s]/g, ' ')
            .replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    }
    function money(n) { return n == null ? '—' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

    function tabs() {
        var defs = [
            { id: 'cities', label: 'المناطق' },
            { id: 'faqs', label: 'الأسئلة (' + KB.faqs.length + ')' },
            { id: 'calc', label: 'الحاسبات' },
            { id: 'glossary', label: 'المصطلحات' },
            { id: 'sources', label: 'المصادر' }
        ], html = '', i;
        for (i = 0; i < defs.length; i++) {
            html += '<button type="button" class="kb-tab' + (TAB === defs[i].id ? ' on' : '') + '" data-tab="' + defs[i].id + '">' + esc(defs[i].label) + '</button>';
        }
        document.getElementById('kbTabs').innerHTML = html;
    }

    function renderCities(q) {
        var out = '', i, c;
        for (i = 0; i < KB.cities.length; i++) {
            c = KB.cities[i];
            if (q && norm(c.name + ' ' + (c.aliases || []).join(' ') + ' ' + (c.line || '')).indexOf(q) < 0) continue;
            out += '<div class="kb-card"><h3>' + esc(c.name) + '</h3>';
            if (c.line) out += '<p>' + esc(c.line) + '</p>';
            out += '<p class="kb-meta">متوسط المتر: ' + money(c.avg) + ' ج.م · النطاق: ' + esc(c.range || '—') + ' · تاريخ ' + esc(c.date || '') + ' · ' + esc(c.source || '') + '</p></div>';
        }
        return out || '<p class="kb-meta">مفيش نتايج.</p>';
    }

    function renderFaqs(q) {
        var out = '', i, f, lastCat = '';
        for (i = 0; i < KB.faqs.length; i++) {
            f = KB.faqs[i];
            if (q && norm(f.q + ' ' + f.a + ' ' + (f.k || []).join(' ')).indexOf(q) < 0) continue;
            if (f.cat !== lastCat) {
                if (lastCat) out += '</div>';
                out += '<div class="kb-card"><h3>' + esc(f.cat) + '</h3>';
                lastCat = f.cat;
            }
            out += '<div class="kb-q"><b>' + esc(f.q) + (f.t ? '<span class="kb-tag">' + esc(f.t) + '</span>' : '') + '</b><span>' + esc(f.a) + '</span></div>';
        }
        if (lastCat) out += '</div>';
        return out || '<p class="kb-meta">مفيش نتايج.</p>';
    }

    function renderCalc(q) {
        var out = '', i, c;
        for (i = 0; i < KB.calculators.length; i++) {
            c = KB.calculators[i];
            if (q && norm(c.name_ar + ' ' + (c.name_en || '')).indexOf(q) < 0) continue;
            out += '<div class="kb-card"><h3>' + esc(c.name_ar) + '</h3>';
            if (c.notes) out += '<p>' + esc(c.notes) + '</p>';
            if (c.example && c.example.result) out += '<p class="kb-meta">مثال: ' + esc(c.example.result) + '</p>';
            out += '</div>';
        }
        return out || '<p class="kb-meta">مفيش نتايج.</p>';
    }

    function renderGlossary(q) {
        var out = '', i, g;
        for (i = 0; i < KB.glossary.length; i++) {
            g = KB.glossary[i];
            if (q && norm(g.ar + ' ' + (g.en || '') + ' ' + g.def).indexOf(q) < 0) continue;
            out += '<div class="kb-card"><h3>' + esc(g.ar) + ' <span class="kb-meta">' + esc(g.en || '') + '</span></h3><p>' + esc(g.def) + '</p></div>';
        }
        return out || '<p class="kb-meta">مفيش نتايج.</p>';
    }

    function renderSources() {
        var out = '', i, s;
        for (i = 0; i < KB.sources.length; i++) {
            s = KB.sources[i];
            out += '<div class="kb-card"><h3>' + esc(s.id || '') + '</h3><p class="kb-meta">' + esc(s.title || s.name || s.url || JSON.stringify(s).slice(0, 160)) + '</p></div>';
        }
        return out;
    }

    function render() {
        var q = norm(document.getElementById('kbq').value), html = '';
        tabs();
        if (TAB === 'cities') html = renderCities(q);
        else if (TAB === 'faqs') html = renderFaqs(q);
        else if (TAB === 'calc') html = renderCalc(q);
        else if (TAB === 'glossary') html = renderGlossary(q);
        else html = renderSources();
        document.getElementById('kbBody').innerHTML = html;
    }

    function start() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', '../kb/fahmy_kb.json', true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try { KB = JSON.parse(xhr.responseText); } catch (e) { KB = null; }
            }
            if (!KB) { document.getElementById('kbBody').innerHTML = '<p class="kb-meta">مش قادرين نحمّل القاعدة دلوقتي.</p>'; return; }
            render();
        };
        xhr.send();
        document.getElementById('kbq').oninput = function () { render(); };
        document.getElementById('kbTabs').onclick = function (e) {
            var t = e.target;
            if (!t || !t.getAttribute('data-tab')) return;
            TAB = t.getAttribute('data-tab');
            render();
        };
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
