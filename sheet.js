/* ورقة الوحدة / قايمة الوحدات — تقرا الشيت مباشرة وتطبع PDF (ES5) */
(function () {
    'use strict';
    var CSV = 'https://docs.google.com/spreadsheets/d/1j0K7nmOWTy7ksXPr90FdlRFHppCK2do3XCLyboI2g_0/gviz/tq?gid=1609579058&tqx=out:csv';
    var AR = { '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4', '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9' };

    function esc(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
    function toEn(v) { return String(v == null ? '' : v).replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function (d) { return AR[d] || d; }); }
    function num(v) { var t = toEn(v).replace(/[^\d.\-]/g, ''); if (!t) return null; var n = parseFloat(t); return isFinite(n) ? n : null; }
    function norm(v) { return clean(v).replace(/[\u064B-\u0652]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').toLowerCase(); }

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

    function headerIndex(rows) {
        var headerAt = -1, i, j, header, idx = {};
        for (i = 0; i < rows.length; i++) {
            for (j = 0; j < rows[i].length; j++) {
                if (String(rows[i][j]).indexOf('كود الوحدة') >= 0) { headerAt = i; break; }
            }
            if (headerAt >= 0) break;
        }
        if (headerAt < 0) return null;
        header = rows[headerAt];
        function find(fn) { for (var k = 0; k < header.length; k++) { if (fn(clean(header[k]))) return k; } return -1; }
        idx.at = headerAt;
        idx.code = find(function (h) { return h.indexOf('كود') >= 0; });
        idx.project = find(function (h) { return h.indexOf('المشروع') >= 0; });
        idx.developer = find(function (h) { return h.indexOf('المطور') >= 0; });
        idx.region = find(function (h) { return h.indexOf('المنطقة') >= 0; });
        idx.type = find(function (h) { return h.indexOf('النوع') >= 0; });
        idx.area = find(function (h) { return h.indexOf('المساحة') >= 0; });
        idx.price = find(function (h) { return h.indexOf('السعر') >= 0 && h.indexOf('المتر') < 0; });
        idx.delivery = find(function (h) { return h.indexOf('استلام') >= 0; });
        idx.updated = find(function (h) { return h.indexOf('تحديث') >= 0; });
        idx.unitType = find(function (h) { return h.indexOf('نوع الوحدة') >= 0; });
        idx.deliveryStatus = find(function (h) { return h.indexOf('حالة التسليم') >= 0; });
        idx.expected = find(function (h) { return h.indexOf('التسليم المتوقع') >= 0 || h.indexOf('تسليم متوقع') >= 0; });
        return idx;
    }

    function rowToUnit(r, idx) {
        function cell(k) { return (k >= 0 && k < r.length) ? clean(r[k]) : ''; }
        var code = cell(idx.code), digits = code.replace(/[^0-9]/g, '');
        if (!digits) return null;
        return {
            code: 'KW-' + digits,
            project: cell(idx.project),
            developer: cell(idx.developer),
            region: cell(idx.region),
            type: cell(idx.type),
            area: num(cell(idx.area)),
            price: num(cell(idx.price)),
            delivery: cell(idx.delivery),
            updated: cell(idx.updated),
            unitType: cell(idx.unitType),
            deliveryStatus: cell(idx.deliveryStatus),
            expected: cell(idx.expected)
        };
    }

    function photoList(project, cb) {
        var slug = String(project || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!slug) { cb([]); return; }
        var out = [], pending = 4;
        function finish() { out.sort(); cb(out); }
        for (var n = 1; n <= 4; n++) {
            (function (n) {
                var img = new Image(), done = false;
                img.onload = function () { if (!done) { done = true; out.push(slug + '-' + n + '.jpg'); } if (--pending === 0) finish(); };
                img.onerror = function () { if (!done) { done = true; } if (--pending === 0) finish(); };
                img.src = './photos/' + slug + '-' + n + '.jpg';
            })(n);
        }
    }

    function params() {
        var q = String(window.location.search || '').replace(/^\?/, ''), out = {}, parts = q.split('&'), i, kv;
        for (i = 0; i < parts.length; i++) {
            if (!parts[i]) continue;
            kv = parts[i].split('=');
            out[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
        }
        return out;
    }

    function say(msg) {
        var el = document.getElementById('printMsg');
        if (el) el.innerHTML = msg;
    }

    function load(cb) {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', CSV + '&t=' + new Date().getTime(), true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status < 200 || xhr.status >= 300) { cb('مش قادرين نحمّل بيانات الوحدات دلوقتي. جرّب تحدّث الصفحة.'); return; }
            cb(null, parseCsv(xhr.responseText));
        };
        xhr.onerror = function () { cb('مش قادرين نحمّل بيانات الوحدات دلوقتي. جرّب تحدّث الصفحة.'); };
        xhr.send();
    }

    function start() {
        var p = params(), box = document.getElementById('printDoc'), title = document.title;
        if (!p.code && !p.ids) { say('مفيش وحدة محددة. ارجع للصفحة واختار وحدة.'); return; }
        load(function (err, rows) {
            if (err) { say(esc(err)); return; }
            var idx = headerIndex(rows);
            if (!idx) { say('مش لاقيين بيانات الوحدات في الشيت.'); return; }

            if (p.code) {
                var want = String(p.code).replace(/[^0-9]/g, ''), found = null, i;
                for (i = idx.at + 1; i < rows.length; i++) {
                    var u = rowToUnit(rows[i], idx);
                    if (u && u.code.replace(/[^0-9]/g, '') === want) { found = u; break; }
                }
                if (!found) { say('الوحدة ' + esc(p.code) + ' مش موجودة في الكتالوج.'); return; }
                photoList(found.project, function (photos) {
                    found.photos = photos.slice(0, 2);
                    box.innerHTML = window.KWPDF.unit(found);
                    document.title = found.code;
                    if (p.auto) setTimeout(function () { try { window.print(); } catch (e) {} }, 600);
                });
                return;
            }

            var codes = String(p.ids || '').split(','), want2 = {}, list = [], k;
            for (k = 0; k < codes.length; k++) {
                var c = codes[k].replace(/[^0-9]/g, '');
                if (c) want2[c] = 1;
            }
            for (k = idx.at + 1; k < rows.length; k++) {
                var u2 = rowToUnit(rows[k], idx);
                if (u2 && want2[u2.code.replace(/[^0-9]/g, '')]) list.push(u2);
            }
            if (!list.length) { say('مفيش وحدات مطابقة في الكتالوج.'); return; }
            box.innerHTML = window.KWPDF.list(list, { filter: p.label || 'قايمة مختارة' });
            document.title = p.title || 'KW-IMPACT-قايمة-الوحدات';
            if (p.auto) setTimeout(function () { try { window.print(); } catch (e) {} }, 600);
        });

        document.getElementById('printBtn').onclick = function () { window.print(); };
        document.getElementById('backBtn').href = p.code ? './index.html?unit=' + encodeURIComponent(p.code) : './index.html';
    }

    start();
})();
