(function () {
    'use strict';

    var CSV = 'https://docs.google.com/spreadsheets/d/1j0K7nmOWTy7ksXPr90FdlRFHppCK2do3XCLyboI2g_0/gviz/tq?gid=1609579058&tqx=out:csv';

    // مشروعات ليها صور كتالوج — دول مش بتوع الصفحة دي
    var PHOTOS = [
        'entrada', 'il mondo', 'capital heights 1', 'oia compound', 'scenario', 'bleu vert',
        'la vista city', 'fifth square al marasem', '6ixty walk one new capital', 's1-taval',
        'midtown new capital villa', 'downtown new alamein', 'hacienda heneish', 'jade park',
        'cluster-bloomfields', 'parklane', 'il latini city edge', 'mazarine'
    ];

    var REGIONS = ['الشيخ زايد', '٦ أكتوبر', 'نيو زايد', 'السخنة', 'الشروق'];
    var OUT = /مدينتي|العبور|بدر/;
    var AR = { '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4', '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9' };

    var UNITS = [];
    var state = { city: 'all' };

    function esc(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
    function toEn(v) {
        return String(v == null ? '' : v).replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function (d) { return AR[d] || d; });
    }
    function num(v) {
        var t = toEn(v).replace(/[^\d.\-]/g, '');
        if (!t) return null;
        var n = parseFloat(t);
        return isFinite(n) ? n : null;
    }
    function nf(n) { return n == null ? '' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function money(n) { return n == null ? 'غير مذكور' : nf(n) + ' ج.م'; }
    function norm(v) {
        return clean(v).replace(/[\u064B-\u0652]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').toLowerCase();
    }
    function regionLabel(raw) {
        var r = String(raw || '');
        if (/شروق/.test(r)) return 'الشروق';
        if (/حدائق/.test(r)) return 'نيو زايد';
        if (/زايد/.test(r)) return 'الشيخ زايد';
        if (/أكتوبر|اكتوبر/.test(r)) return '٦ أكتوبر';
        if (/سخنة/.test(r)) return 'السخنة';
        return '';
    }
    function hasPhoto(project) {
        var n = norm(project), i;
        for (i = 0; i < PHOTOS.length; i++) if (PHOTOS[i] === n) return true;
        return false;
    }

    function parseCsv(text) {
        var rows = [], row = [], field = '', i, ch, q = false;
        text = String(text).replace(/^\uFEFF/, '');
        for (i = 0; i < text.length; i++) {
            ch = text.charAt(i);
            if (q) {
                if (ch === '"') { if (text.charAt(i + 1) === '"') { field += '"'; i++; } else { q = false; } }
                else field += ch;
            } else if (ch === '"') q = true;
            else if (ch === ',') { row.push(field); field = ''; }
            else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
            else if (ch !== '\r') field += ch;
        }
        if (field.length || row.length) { row.push(field); rows.push(row); }
        return rows;
    }

    function mapRows(rows) {
        var headerAt = -1, i, j, header, idx = {}, out = [];
        for (i = 0; i < rows.length; i++) {
            for (j = 0; j < rows[i].length; j++) {
                if (String(rows[i][j]).indexOf('كود الوحدة') >= 0) { headerAt = i; break; }
            }
            if (headerAt >= 0) break;
        }
        if (headerAt < 0) return out;
        header = rows[headerAt];
        function find(fn) { for (var k = 0; k < header.length; k++) { if (fn(clean(header[k]))) return k; } return -1; }
        idx.code = find(function (h) { return h.indexOf('كود') >= 0; });
        idx.project = find(function (h) { return h.indexOf('المشروع') >= 0; });
        idx.region = find(function (h) { return h.indexOf('المنطقة') >= 0; });
        idx.area = find(function (h) { return h.indexOf('المساحة') >= 0; });
        idx.price = find(function (h) { return h.indexOf('السعر') >= 0 && h.indexOf('المتر') < 0; });
        idx.delivery = find(function (h) { return h.indexOf('استلام') >= 0; });
        idx.deliveryStatus = find(function (h) { return h.indexOf('حالة التسليم') >= 0; });

        for (i = headerAt + 1; i < rows.length; i++) {
            var r = rows[i], cell = function (k) { return (k >= 0 && k < r.length) ? clean(r[k]) : ''; };
            var code = cell(idx.code);
            if (!code) continue;
            var m = code.match(/^([A-Za-z]+)[\s_\-]*(\d+)$/);
            var raw = cell(idx.region);
            if (OUT.test(raw)) continue;
            var label = regionLabel(raw);
            if (!label) continue;
            var project = cell(idx.project) || 'غير مذكور';
            if (hasPhoto(project)) continue;
            out.push({
                code: m ? 'KW-' + m[2] : code,
                project: project,
                region: label,
                area: num(cell(idx.area)),
                price: num(cell(idx.price)),
                delivery: cell(idx.delivery),
                deliveryStatus: cell(idx.deliveryStatus)
            });
        }
        return out;
    }

    function rowHtml(u) {
        var spec = (u.area ? nf(u.area) + ' م²' : 'المساحة غير مذكورة');
        var st = u.deliveryStatus || u.delivery;
        if (st) spec += ' · ' + esc(st);
        return '<div class="urow">' +
            '<div class="urow-main"><bdi class="urow-code">' + esc(u.code) + '</bdi>' +
            '<div class="urow-spec">' + spec + '</div></div>' +
            '<div class="urow-price"><span class="from">يبدأ من</span><strong>' + money(u.price) + '</strong></div>' +
            '<div class="urow-actions"><a class="btn btn-secondary btn-compact" href="./index.html?unit=' + encodeURIComponent(u.code) + '">التفاصيل</a></div>' +
            '</div>';
    }

    function renderChips() {
        var counts = {}, i, k;
        for (i = 0; i < UNITS.length; i++) counts[UNITS[i].region] = (counts[UNITS[i].region] || 0) + 1;
        var html = '<button type="button" class="chip' + (state.city === 'all' ? ' chip-on' : '') + '" data-city="all">كل المناطق <b>' + UNITS.length + '</b></button>';
        for (i = 0; i < REGIONS.length; i++) {
            k = REGIONS[i];
            if (!counts[k]) continue;
            html += '<button type="button" class="chip' + (state.city === k ? ' chip-on' : '') + '" data-city="' + esc(k) + '">' + esc(k) + ' <b>' + counts[k] + '</b></button>';
        }
        document.getElementById('npChips').innerHTML = html;
    }

    function renderList() {
        var list = [], i, j, k, groups = {}, order = [], html = '';
        for (i = 0; i < UNITS.length; i++) if (state.city === 'all' || UNITS[i].region === state.city) list.push(UNITS[i]);
        for (i = 0; i < list.length; i++) {
            k = list[i].project;
            if (!groups[k]) { groups[k] = []; order.push(k); }
            groups[k].push(list[i]);
        }
        order.sort(function (a, b) { return groups[b].length - groups[a].length; });
        for (i = 0; i < order.length; i++) {
            var g = groups[order[i]];
            g.sort(function (x, y) { return (x.price == null ? Infinity : x.price) - (y.price == null ? Infinity : y.price); });
            html += '<div class="np-head"><h3>' + esc(order[i]) + '</h3><span>' + esc(g[0].region) + ' · ' + g.length + ' وحدة</span></div>';
            for (j = 0; j < g.length; j++) html += rowHtml(g[j]);
        }
        if (!list.length) html = '<p class="grid-note">مفيش وحدات في المنطقة دي.</p>';
        document.getElementById('npList').innerHTML = html;
        document.getElementById('npTotal').innerHTML = list.length + ' وحدة';
    }

    function render() { renderChips(); renderList(); }

    function bind() {
        document.getElementById('npChips').onclick = function (e) {
            var t = e.target;
            while (t && t !== this && !t.getAttribute('data-city')) t = t.parentNode;
            if (!t || t === this) return;
            state.city = t.getAttribute('data-city');
            render();
        };
    }

    function fail() {
        document.getElementById('npList').innerHTML = '<p class="grid-note">الوحدات مش راجعة دلوقتي. جرّب تحدّث الصفحة.</p>';
    }

    function load() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', CSV, true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    UNITS = mapRows(parseCsv(xhr.responseText));
                    if (!UNITS.length) { fail(); return; }
                    render();
                } catch (err) { fail(); }
            } else {
                fail();
            }
        };
        xhr.onerror = fail;
        xhr.send(null);
    }

    bind();
    load();
})();
