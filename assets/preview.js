/* ============================================================
   KW IMPACT — preview.js  (ES5 فقط، RTL، موبايل أولاً)
   نسخة معاينة مستقلة: مش بتلمس app.js ولا الصفحة الحية
   ============================================================ */
(function () {
    'use strict';

    var CSV_URL = 'https://docs.google.com/spreadsheets/d/1j0K7nmOWTy7ksXPr90FdlRFHppCK2do3XCLyboI2g_0/gviz/tq?tqx=out:csv&gid=1609579058';
    var CHAT_API = 'https://script.google.com/macros/s/AKfycbzbsX4S4TT6lU8qSAELNpokmBZ2kfVYIRAtow0yaywYHGWZxZyC3VQ7JhDPhUbMDvCC/exec';
    var WA_NUMBER = '201106682232';
    var TEL = 'tel:+201106682232';
    var TEL_TXT = '0110 668 2232';

    var PHOTOS = {
        'entrada': ['entrada-1.jpg', 'entrada-2.jpg', 'entrada-3.jpg', 'entrada-4.jpg'],
        'il mondo': ['ilmondo-1.jpg', 'ilmondo-2.jpg', 'ilmondo-3.jpg', 'ilmondo-4.jpg'],
        'capital heights 1': ['capitalheights1-1.jpg', 'capitalheights1-2.jpg', 'capitalheights1-3.jpg', 'capitalheights1-4.jpg'],
        'oia compound': ['oiacompound-1.jpg', 'oiacompound-2.jpg', 'oiacompound-3.jpg', 'oiacompound-4.jpg'],
        'scenario': ['scenario-1.jpg', 'scenario-2.jpg', 'scenario-3.jpg', 'scenario-4.jpg'],
        'bleu vert': ['bleuvert-1.jpg', 'bleuvert-2.jpg', 'bleuvert-3.jpg', 'bleuvert-4.jpg'],
        'la vista city': ['lavistacity-1.jpg', 'lavistacity-2.jpg', 'lavistacity-3.jpg', 'lavistacity-4.jpg'],
        'fifth square al marasem': ['fifthsquarealmarasem-1.jpg', 'fifthsquarealmarasem-2.jpg', 'fifthsquarealmarasem-3.jpg', 'fifthsquarealmarasem-4.jpg'],
        '6ixty walk one new capital': ['6ixtywalkonenewcapital-1.jpg', '6ixtywalkonenewcapital-2.jpg', '6ixtywalkonenewcapital-3.jpg', '6ixtywalkonenewcapital-4.jpg'],
        's1-taval': ['s1taval-1.jpg', 's1taval-2.jpg', 's1taval-3.jpg', 's1taval-4.jpg'],
        'midtown new capital villa': ['midtownnewcapitalvilla-1.jpg', 'midtownnewcapitalvilla-2.jpg', 'midtownnewcapitalvilla-3.jpg', 'midtownnewcapitalvilla-4.jpg'],
        'downtown new alamein': ['downtownnewalamein-1.jpg'],
        'hacienda heneish': ['haciendaheneish-1.jpg'],
        'jade park': ['jadepark-1.jpg'],
        'cluster-bloomfields': ['clusterbloomfields-1.jpg'],
        'parklane': ['parklane-1.jpg'],
        'il latini city edge': ['illatinicityedge-1.jpg'],
        'mazarine': ['mazarine-1.jpg']
    };

    var REGION_OUT = /مدينتي|العبور|بدر/;
    var NO_PHOTO_REGIONS = { 'الشروق': 1, 'الشيخ زايد': 1, '٦ أكتوبر': 1, 'نيو زايد': 1, 'السخنة': 1 };
    var CHIP_ROWS = [
        ['العاصمة الإدارية', 'المستقبل'],
        ['التجمع الخامس', 'العلمين', 'الساحل الشمالي']
    ];
    var PRICE_BUCKETS = [
        { value: 'all', label: 'كل الأسعار', min: 0, max: Infinity },
        { value: 'p1', label: 'أقل من 5 مليون', min: 0, max: 5000000 },
        { value: 'p2', label: 'من 5 لـ 8 مليون', min: 5000000, max: 8000000 },
        { value: 'p3', label: 'من 8 لـ 12 مليون', min: 8000000, max: 12000000 },
        { value: 'p4', label: 'من 12 لـ 20 مليون', min: 12000000, max: 20000000 },
        { value: 'p5', label: 'أكتر من 20 مليون', min: 20000000, max: Infinity }
    ];
    var AREA_BUCKETS = [
        { value: 'all', label: 'كل المساحات', min: 0, max: Infinity },
        { value: 'a1', label: 'حتى 100 متر', min: 0, max: 101 },
        { value: 'a2', label: 'من 101 لـ 150 متر', min: 101, max: 151 },
        { value: 'a3', label: 'من 151 لـ 250 متر', min: 151, max: 251 },
        { value: 'a4', label: 'أكتر من 250 متر', min: 251, max: Infinity }
    ];
    var PAGE = 24;
    var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

    var state = { q: '', city: 'all', project: 'all', unitType: 'all', price: 'all', area: 'all', sort: 'pa', limit: PAGE };
    var UNITS = [];
    var VIS = [];
    var REELS = [];
    var BY_CODE = {};
    var PROJECTS = [];
    var loaded = false;

    /* ---------- helpers ---------- */
    function $(id) { return document.getElementById(id); }
    function esc(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
    function toEn(v) {
        return String(v == null ? '' : v).replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function (d) {
            var c = d.charCodeAt(0);
            return String(c >= 0x06f0 ? c - 0x06f0 : c - 0x0660);
        });
    }
    function num(v) {
        var t = toEn(v).replace(/[^\d.\-]/g, '');
        if (!t) return null;
        var n = parseFloat(t);
        return isFinite(n) ? n : null;
    }
    function nf(n) { return n == null ? '' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function money(n) { return n == null ? 'غير مذكور' : nf(n) + ' ج.م'; }
    function shortMoney(n) {
        if (n == null) return '—';
        if (n >= 1000000) return (Math.round(n / 100000) / 10).toFixed(1) + ' مليون';
        return nf(n);
    }
    function norm(v) {
        return clean(v).replace(/[\u064B-\u0652]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').toLowerCase();
    }
    function regionLabel(raw) {
        var r = String(raw || '');
        if (/عاصمة/.test(r)) return 'العاصمة الإدارية';
        if (/مستقبل/.test(r)) return 'المستقبل';
        if (/شروق/.test(r)) return 'الشروق';
        if (/حدائق/.test(r)) return 'نيو زايد';
        if (/زايد/.test(r)) return 'الشيخ زايد';
        if (/أكتوبر|اكتوبر/.test(r)) return '٦ أكتوبر';
        if (/علمين/.test(r)) return 'العلمين';
        if (/سخنة/.test(r)) return 'السخنة';
        if (/ساحل|حكمة|ضبعة|حنيش|عبد الرحمن|غزالة/.test(r)) return 'الساحل الشمالي';
        if (/تجمع|قاهرة|مستثمرين|شويفات|لوتس|جولدن/.test(r)) return 'التجمع الخامس';
        return r;
    }
    function photosOf(project) { return PHOTOS[norm(project)] || []; }
    function hasPhotos(project) { return photosOf(project).length > 0; }
    function fmtDate(v) {
        var m = String(v || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (!m) return clean(v) || 'غير مذكور';
        return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
    }
    function closestAttr(el, attr) {
        while (el && el !== document.body) {
            if (el.getAttribute && el.getAttribute(attr) != null) return el;
            el = el.parentNode;
        }
        return null;
    }
    function toast(msg) {
        var t = $('toast');
        if (!t) return;
        t.innerHTML = esc(msg);
        t.className = 'toast is-on';
        window.setTimeout(function () { t.className = 'toast'; }, 2200);
    }

    /* ---------- data ---------- */
    function parseCsv(text) {
        var rows = [], row = [], field = '', i, ch, q = false;
        text = String(text).replace(/^\uFEFF/, '');
        for (i = 0; i < text.length; i++) {
            ch = text.charAt(i);
            if (q) {
                if (ch === '"') {
                    if (text.charAt(i + 1) === '"') { field += '"'; i++; }
                    else { q = false; }
                } else { field += ch; }
            } else if (ch === '"') { q = true; }
            else if (ch === ',') { row.push(field); field = ''; }
            else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
            else if (ch !== '\r') { field += ch; }
        }
        if (field.length || row.length) { row.push(field); rows.push(row); }
        return rows;
    }

    function mapRows(rows) {
        var headerAt = -1, i, j, header, idx = {}, out = [], r, cell, m, code;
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
        idx.developer = find(function (h) { return h.indexOf('المطور') >= 0; });
        idx.region = find(function (h) { return h.indexOf('المنطقة') >= 0; });
        idx.area = find(function (h) { return h.indexOf('المساحة') >= 0; });
        idx.price = find(function (h) { return h.indexOf('السعر') >= 0 && h.indexOf('المتر') < 0; });
        idx.ppm = find(function (h) { return h.indexOf('سعر المتر') >= 0; });
        idx.unitType = find(function (h) { return h.indexOf('نوع الوحدة') >= 0; });
        idx.deliveryStatus = find(function (h) { return h.indexOf('حالة التسليم') >= 0; });
        idx.expected = find(function (h) { return h.indexOf('التسليم المتوقع') >= 0 || h.indexOf('تسليم متوقع') >= 0; });
        idx.source = find(function (h) { return h.indexOf('المصدر') >= 0; });
        idx.link = find(function (h) { return h.indexOf('لينك') >= 0 || h.indexOf('الإعلان') >= 0; });
        idx.updated = find(function (h) { return h.indexOf('تحديث') >= 0; });
        idx.status = find(function (h) { return h === 'الحالة'; });

        for (i = headerAt + 1; i < rows.length; i++) {
            r = rows[i];
            cell = function (k) { return (k >= 0 && k < r.length) ? clean(r[k]) : ''; };
            code = cell(idx.code);
            if (!code) continue;
            m = code.match(/^([A-Za-z]+)[\s_\-]*(\d+)$/);
            out.push({
                code: m ? 'KW-' + m[2] : code,
                project: cell(idx.project) || 'غير مذكور',
                developer: cell(idx.developer),
                region: cell(idx.region) || 'غير مذكور',
                area: num(cell(idx.area)),
                price: num(cell(idx.price)),
                ppm: num(cell(idx.ppm)),
                unitType: cell(idx.unitType),
                deliveryStatus: cell(idx.deliveryStatus),
                expected: cell(idx.expected),
                source: cell(idx.source),
                link: cell(idx.link),
                updated: cell(idx.updated),
                status: cell(idx.status)
            });
        }
        return out;
    }

    function visibleUnits() {
        var out = [], i;
        for (i = 0; i < UNITS.length; i++) {
            if (REGION_OUT.test(UNITS[i].region || '')) continue;
            if (!hasPhotos(UNITS[i].project)) continue;
            out.push(UNITS[i]);
        }
        return out;
    }
    function noPhotoCount() {
        var n = 0, i;
        for (i = 0; i < UNITS.length; i++) {
            if (REGION_OUT.test(UNITS[i].region || '')) continue;
            if (hasPhotos(UNITS[i].project)) continue;
            if (NO_PHOTO_REGIONS[regionLabel(UNITS[i].region)]) n++;
        }
        return n;
    }

    function loadData() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', CSV_URL + '&t=' + new Date().getTime(), true);
        xhr.timeout = 25000;
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    UNITS = mapRows(parseCsv(xhr.responseText));
                } catch (e) {
                    UNITS = [];
                }
                loaded = true;
                buildIndex();
                renderAll();
            } else {
                failed();
            }
        };
        xhr.ontimeout = failed;
        xhr.send(null);
    }

    function failed() {
        var g = $('grid');
        if (g) g.innerHTML = '<div class="empty"><p>مش قادرين نحمّل الوحدات دلوقتي. جرّب تحديث الصفحة.</p></div>';
        var n = $('statsNote');
        if (n) n.innerHTML = 'تعذر تحميل البيانات — جرّب تحديث الصفحة';
    }

    function buildIndex() {
        var i, u;
        BY_CODE = {};
        for (i = 0; i < UNITS.length; i++) {
            u = UNITS[i];
            BY_CODE[u.code] = u;
        }
        VIS = visibleUnits();
        PROJECTS = [];
        var seen = {}, p, list = [];
        for (i = 0; i < VIS.length; i++) {
            p = VIS[i].project;
            if (!seen[p]) { seen[p] = { name: p, units: [], region: '', developer: '', min: null }; list.push(seen[p]); }
            seen[p].units.push(VIS[i]);
            seen[p].region = seen[p].region || regionLabel(VIS[i].region);
            seen[p].developer = seen[p].developer || VIS[i].developer;
            if (VIS[i].price != null && (seen[p].min == null || VIS[i].price < seen[p].min)) seen[p].min = VIS[i].price;
        }
        list.sort(function (a, b) {
            if (b.units.length !== a.units.length) return b.units.length - a.units.length;
            return a.name < b.name ? -1 : 1;
        });
        PROJECTS = list;
    }

    /* ---------- render: hero ---------- */
    function regionCounts() {
        var map = {}, i, l;
        for (i = 0; i < VIS.length; i++) {
            l = regionLabel(VIS[i].region);
            map[l] = (map[l] || 0) + 1;
        }
        return map;
    }

    function chipHtml(value, label, count) {
        return '<button type="button" class="chip' + (state.city === value ? ' is-on' : '') + '" data-city="' + esc(value) + '">' +
            esc(label) + ' <b>' + count + '</b></button>';
    }

    function chipsHtml(vis, regions) {
        var listed = {}, extra = [], k, i, j, row, inner, html = '';
        for (i = 0; i < CHIP_ROWS.length; i++) {
            for (j = 0; j < CHIP_ROWS[i].length; j++) listed[CHIP_ROWS[i][j]] = 1;
        }
        for (k in regions) {
            if (regions.hasOwnProperty(k) && regions[k] && !listed[k]) extra.push(k);
        }
        extra.sort();
        for (i = 0; i < CHIP_ROWS.length; i++) {
            inner = '';
            if (i === 0) inner += chipHtml('all', 'كل الوحدات', vis.length);
            row = CHIP_ROWS[i].slice();
            if (i === CHIP_ROWS.length - 1) row = row.concat(extra);
            for (j = 0; j < row.length; j++) {
                if (!regions[row[j]]) continue;
                inner += chipHtml(row[j], row[j], regions[row[j]]);
            }
            if (inner) html += '<div class="chip-row">' + inner + '</div>';
        }
        return html;
    }

    function renderHero() {
        var regions = regionCounts();
        $('chips').innerHTML = chipsHtml(VIS, regions);

        var fawri = 0, soon = 0, latest = '', i;
        for (i = 0; i < VIS.length; i++) {
            if ((VIS[i].deliveryStatus || '').indexOf('فوري') >= 0) fawri++;
            else soon++;
        }
        for (i = 0; i < UNITS.length; i++) if (UNITS[i].updated > latest) latest = UNITS[i].updated;

        var ready = $('heroReady');
        ready.innerHTML = '<i class="dot dot-live"></i><span>' +
            (fawri ? fawri + ' وحدة استلام فوري' : '') +
            (fawri && soon ? ' · ' : '') +
            (soon ? soon + ' وحدة قريب الاستلام' : '') + '</span>';

        $('statUnits').innerHTML = VIS.length;
        $('statProjects').innerHTML = PROJECTS.length;
        $('statFawri').innerHTML = fawri;
        $('statsNote').innerHTML = latest ? 'آخر تحديث للأسعار ' + esc(fmtDate(latest)) : 'أسعار محدثة';

        $('projCount').innerHTML = PROJECTS.length + ' مشروع · ' + VIS.length + ' وحدة';
    }

    /* ---------- render: projects ---------- */
    function projCard(p) {
        var ph = photosOf(p.name);
        var img = ph.length ? '<img src="./photos/' + ph[0] + '" alt="" loading="lazy" />' : '';
        var from = p.min != null ? '<span class="proj-from">تبدأ من <b>' + shortMoney(p.min) + '</b></span>' : '';
        return '<a class="proj rv" href="#units" data-project="' + esc(p.name) + '">' +
            '<div class="proj-media">' + img + '<span class="proj-region">' + esc(p.region) + '</span></div>' +
            '<div class="proj-body">' +
            '<h3>' + esc(p.name) + '</h3>' +
            '<p class="proj-dev">' + esc(p.developer || 'غير مذكور') + '</p>' +
            '<div class="proj-foot"><span class="proj-count">' + p.units.length + ' وحدة</span>' + from + '</div>' +
            '</div></a>';
    }

    function renderProjects() {
        var html = '', i;
        for (i = 0; i < PROJECTS.length; i++) html += projCard(PROJECTS[i]);
        $('rail').innerHTML = html;
        observeReveals();
    }

    /* ---------- render: filters ---------- */
    function bucketLabel(list, value) {
        for (var i = 0; i < list.length; i++) if (list[i].value === value) return list[i].label;
        return '';
    }

    function renderFilterBody() {
        var regions = regionCounts(), names = [], k, i, html = '', types = {}, tnames = [];
        for (k in regions) if (regions.hasOwnProperty(k)) names.push(k);
        names.sort();

        html += '<div class="fgroup"><h4>المنطقة</h4><div class="fchips" data-group="city">';
        html += '<button type="button" class="fchip' + (state.city === 'all' ? ' is-on' : '') + '" data-fcity="all">كل المناطق</button>';
        for (i = 0; i < names.length; i++) {
            html += '<button type="button" class="fchip' + (state.city === names[i] ? ' is-on' : '') + '" data-fcity="' + esc(names[i]) + '">' +
                esc(names[i]) + ' <b>' + regions[names[i]] + '</b></button>';
        }
        html += '</div></div>';

        html += '<div class="fgroup"><h4>المشروع</h4><select class="fsel" id="fProject">';
        html += '<option value="all">كل المشروعات</option>';
        for (i = 0; i < PROJECTS.length; i++) {
            html += '<option value="' + esc(PROJECTS[i].name) + '"' + (state.project === PROJECTS[i].name ? ' selected' : '') + '>' +
                esc(PROJECTS[i].name) + ' (' + PROJECTS[i].units.length + ')</option>';
        }
        html += '</select></div>';

        for (i = 0; i < VIS.length; i++) if (VIS[i].unitType) types[VIS[i].unitType] = 1;
        for (k in types) if (types.hasOwnProperty(k)) tnames.push(k);
        tnames.sort();
        html += '<div class="fgroup"><h4>نوع الوحدة</h4><select class="fsel" id="fType">';
        html += '<option value="all">كل الأنواع</option>';
        for (i = 0; i < tnames.length; i++) {
            html += '<option value="' + esc(tnames[i]) + '"' + (state.unitType === tnames[i] ? ' selected' : '') + '>' + esc(tnames[i]) + '</option>';
        }
        html += '</select></div>';

        html += '<div class="fgroup"><h4>السعر</h4><div class="fchips">';
        for (i = 0; i < PRICE_BUCKETS.length; i++) {
            html += '<button type="button" class="fchip' + (state.price === PRICE_BUCKETS[i].value ? ' is-on' : '') + '" data-fprice="' + PRICE_BUCKETS[i].value + '">' + PRICE_BUCKETS[i].label + '</button>';
        }
        html += '</div></div>';

        html += '<div class="fgroup"><h4>المساحة</h4><div class="fchips">';
        for (i = 0; i < AREA_BUCKETS.length; i++) {
            html += '<button type="button" class="fchip' + (state.area === AREA_BUCKETS[i].value ? ' is-on' : '') + '" data-farea="' + AREA_BUCKETS[i].value + '">' + AREA_BUCKETS[i].label + '</button>';
        }
        html += '</div></div>';

        $('filterBody').innerHTML = html;
        updateFilterCount();
    }

    function updateFilterCount() {
        var n = 0, fc = $('filterCount');
        if (state.city !== 'all') n++;
        if (state.project !== 'all') n++;
        if (state.unitType !== 'all') n++;
        if (state.price !== 'all') n++;
        if (state.area !== 'all') n++;
        fc.innerHTML = n;
        fc.className = 'fc' + (n ? ' is-on' : '');
    }

    function renderActive() {
        var html = '', close = ' <span aria-hidden="true">×</span>';
        if (state.city !== 'all') html += '<button type="button" class="af" data-clear="city"><b>' + esc(state.city) + '</b>' + close + '</button>';
        if (state.project !== 'all') html += '<button type="button" class="af" data-clear="project"><b>' + esc(state.project) + '</b>' + close + '</button>';
        if (state.unitType !== 'all') html += '<button type="button" class="af" data-clear="unitType"><b>' + esc(state.unitType) + '</b>' + close + '</button>';
        if (state.price !== 'all') html += '<button type="button" class="af" data-clear="price"><b>' + bucketLabel(PRICE_BUCKETS, state.price) + '</b>' + close + '</button>';
        if (state.area !== 'all') html += '<button type="button" class="af" data-clear="area"><b>' + bucketLabel(AREA_BUCKETS, state.area) + '</b>' + close + '</button>';
        if (state.q) html += '<button type="button" class="af" data-clear="q"><b>«' + esc(state.q) + '»</b>' + close + '</button>';
        $('activeFilters').innerHTML = html;
    }

    /* ---------- render: units ---------- */
    function priceBucket() {
        for (var i = 0; i < PRICE_BUCKETS.length; i++) if (PRICE_BUCKETS[i].value === state.price) return PRICE_BUCKETS[i];
        return PRICE_BUCKETS[0];
    }
    function areaBucket() {
        for (var i = 0; i < AREA_BUCKETS.length; i++) if (AREA_BUCKETS[i].value === state.area) return AREA_BUCKETS[i];
        return AREA_BUCKETS[0];
    }

    function sortList(list) {
        var s = state.sort;
        list.sort(function (a, b) {
            if (s === 'pa' || s === 'pd') {
                if (a.price == null && b.price == null) return 0;
                if (a.price == null) return 1;
                if (b.price == null) return -1;
                return s === 'pa' ? a.price - b.price : b.price - a.price;
            }
            if (s === 'aa' || s === 'ad') {
                if (a.area == null && b.area == null) return 0;
                if (a.area == null) return 1;
                if (b.area == null) return -1;
                return s === 'aa' ? a.area - b.area : b.area - a.area;
            }
            var pa = a.price != null && a.area ? a.price / a.area : Infinity;
            var pb = b.price != null && b.area ? b.price / b.area : Infinity;
            return pa - pb;
        });
        return list;
    }

    function filtered() {
        var out = [], i, u, q = norm(state.q), pb = priceBucket(), ab = areaBucket(), hay;
        for (i = 0; i < VIS.length; i++) {
            u = VIS[i];
            if (state.city !== 'all' && regionLabel(u.region) !== state.city) continue;
            if (state.project !== 'all' && u.project !== state.project) continue;
            if (state.unitType !== 'all' && u.unitType !== state.unitType) continue;
            if (pb.value !== 'all' && (u.price == null || u.price < pb.min || u.price >= pb.max)) continue;
            if (ab.value !== 'all' && (u.area == null || u.area < ab.min || u.area >= ab.max)) continue;
            if (q) {
                hay = norm(u.code + ' ' + u.project + ' ' + u.region + ' ' + u.developer + ' ' + u.unitType);
                if (hay.indexOf(q) < 0) continue;
            }
            out.push(u);
        }
        return sortList(out);
    }

    function unitCard(u) {
        var ph = photosOf(u.project);
        var img = ph.length ? '<img src="./photos/' + ph[0] + '" alt="" loading="lazy" />' : '';
        var soon = (u.deliveryStatus || '').indexOf('فوري') < 0;
        var price = u.price != null ? '<b>' + nf(u.price) + '</b><i>ج.م</i>' : '<b>عند الطلب</b>';
        var ppm = u.ppm ? '<span>' + nf(u.ppm) + ' ج/م²</span>' : '';
        var on = inCmp(u.code);
        return '<article class="unit rv' + (on ? ' is-cmp' : '') + '">' +
            '<a class="unit-hit" href="#u=' + encodeURIComponent(u.code) + '" data-code="' + esc(u.code) + '" aria-label="تفاصيل الوحدة ' + esc(u.code) + '"></a>' +
            '<div class="unit-media">' + img +
            '<span class="unit-badge' + (soon ? ' is-soon' : '') + '">' + esc(u.deliveryStatus || 'قريب الاستلام') + '</span></div>' +
            '<div class="unit-main">' +
            '<div class="unit-head"><span class="unit-code">' + esc(u.code) + '</span>' +
            '<span class="unit-tags"><span class="unit-type">' + esc(u.unitType || 'وحدة') + '</span>' +
            '<button type="button" class="cmp-btn' + (on ? ' is-on' : '') + '" data-cmp="' + esc(u.code) + '" aria-label="أضف ' + esc(u.code) + ' للمقارنة">' + (on ? '✓' : '+') + '</button></span></div>' +
            '<div class="unit-proj">' + esc(u.project) + '</div>' +
            '<div class="unit-region">' + esc(regionLabel(u.region)) + '</div>' +
            '<div class="unit-specs"><span>' + (u.area ? nf(u.area) + ' م²' : 'مساحة غير مذكورة') + '</span>' + ppm + '</div>' +
            '<div class="unit-price"><small>تبدأ من</small>' + price + '</div>' +
            '</div></article>';
    }

    function renderUnits() {
        var list = filtered();
        var shown = list.slice(0, state.limit);
        var html = '', i;
        for (i = 0; i < shown.length; i++) html += unitCard(shown[i]);
        $('grid').innerHTML = html;
        $('unitCount').innerHTML = list.length + ' وحدة';
        $('empty').style.display = list.length ? 'none' : 'block';
        var more = $('moreBtn');
        if (list.length > shown.length) {
            more.style.display = '';
            more.innerHTML = 'عرض المزيد (' + (list.length - shown.length) + ' وحدة)';
        } else {
            more.style.display = 'none';
        }
        renderActive();
        updateFilterCount();
        observeReveals();
    }

    function renderAll() {
        renderHero();
        renderProjects();
        renderFilterBody();
        renderUnits();
        checkHash();
        var np = $('npLink'), n = noPhotoCount();
        if (np && n) np.innerHTML = 'وحدات من غير صور للمشروع (' + n + ')';
    }

    /* ---------- unit detail ---------- */
    function setBodyClass(name, on) {
        var cur = ' ' + document.body.className + ' ';
        if (on) {
            if (cur.indexOf(' ' + name + ' ') < 0) document.body.className = clean(cur + name);
        } else {
            document.body.className = clean(cur.replace(new RegExp(' ' + name + ' ', 'g'), ' '));
        }
    }

    function setLock() {
        var chat = $('chatPanel'), unit = $('unitModal'), sheet = $('filterSheet'), reel = $('reelModal'), cmp = $('cmpModal');
        var open = chat.className.indexOf('is-open') >= 0 || unit.className.indexOf('is-open') >= 0 ||
            sheet.className.indexOf('is-open') >= 0 || reel.className.indexOf('is-open') >= 0 ||
            cmp.className.indexOf('is-open') >= 0;
        setBodyClass('is-locked', open);
    }

    function openUnit(code) {
        var u = BY_CODE[code];
        if (!u) return;
        var ph = photosOf(u.project), i;
        var main = ph.length ? './photos/' + ph[0] : '';
        var specs = [
            ['المساحة', u.area ? nf(u.area) + ' م²' : 'غير مذكورة'],
            ['سعر المتر', u.ppm ? nf(u.ppm) + ' ج.م' : 'غير مذكور'],
            ['حالة التسليم', u.deliveryStatus || 'غير مذكورة'],
            ['التسليم المتوقع', u.expected || 'غير مذكور'],
            ['نوع الوحدة', u.unitType || 'غير مذكور'],
            ['المنطقة', regionLabel(u.region)],
            ['المطور', u.developer || 'غير مذكور'],
            ['آخر تحديث', fmtDate(u.updated)]
        ];
        var specsHtml = '', k;
        for (k = 0; k < specs.length; k++) {
            specsHtml += '<div class="ud-spec"><small>' + esc(specs[k][0]) + '</small><b dir="auto">' + esc(specs[k][1]) + '</b></div>';
        }
        var thumbs = '';
        for (i = 0; i < ph.length; i++) {
            thumbs += '<button type="button" class="ud-thumb' + (i === 0 ? ' is-on' : '') + '" data-photo="./photos/' + ph[i] + '" aria-label="صورة ' + (i + 1) + '">' +
                '<img src="./photos/' + ph[i] + '" alt="" loading="lazy" /></button>';
        }
        var soon = (u.deliveryStatus || '').indexOf('فوري') < 0;
        $('unitModalIn').innerHTML =
            '<div class="ud-hero">' +
            (main ? '<img id="udMain" src="' + main + '" alt="" />' : '') +
            '<button type="button" class="ud-x" data-close="unit" aria-label="اقفل"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3 1.4 1.4z"/></svg></button>' +
            '<span class="ud-badge' + (soon ? ' is-soon' : '') + '">' + esc(u.deliveryStatus || 'قريب الاستلام') + '</span>' +
            '</div>' +
            '<div class="ud-body">' +
            '<div class="ud-top"><span class="ud-code">' + esc(u.code) + '</span><span class="ud-type">' + esc(u.unitType || 'وحدة') + '</span></div>' +
            '<h3 class="ud-proj">' + esc(u.project) + '</h3>' +
            '<p class="ud-region">' + esc(u.region) + '</p>' +
            '<div class="ud-price"><small>تبدأ من</small>' +
            (u.price != null ? '<b>' + nf(u.price) + '</b><i>ج.م</i>' : '<b style="font-size:19px">السعر عند الطلب</b>') +
            '</div>' +
            '<div class="ud-specs">' + specsHtml + '</div>' +
            (ph.length > 1 ? '<div class="ud-gallery">' + thumbs + '</div>' : '') +
            '<p class="ud-note">الأسعار «تبدأ من» وبتتغير — بنأكد التوفر والسعر النهائي مع المستشار قبل أي حجز.</p>' +
            '</div>' +
            '<div class="ud-bar">' +
            '<button type="button" class="btn btn-brand" data-ask="' + esc(u.code) + '">اسأل فهمي عن الوحدة</button>' +
            '<button type="button" class="btn btn-ghost" data-share="' + esc(u.code) + '" aria-label="شير الوحدة">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M18 16.1c-.8 0-1.5.3-2 .8l-7-4.1c0-.2.1-.5.1-.8s0-.6-.1-.8l7-4.1c.5.5 1.2.8 2 .8a2.9 2.9 0 1 0-2.9-2.9c0 .3 0 .6.1.8L8.2 10a2.9 2.9 0 1 0 0 4l7 4.1c0 .2-.1.5-.1.7A2.9 2.9 0 1 0 18 16.1z"/></svg>' +
            '</button></div>';

        $('unitModal').className = 'modal is-open';
        if (window.KWTrack) window.KWTrack('view_unit', { unit: u.code, project: u.project, value: u.price });
        $('unitModal').scrollTop = 0;
        setLock();
        try { history.replaceState(null, '', '#u=' + encodeURIComponent(u.code)); } catch (e) { }
    }

    function closeUnit() {
        $('unitModal').className = 'modal';
        setLock();
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    }

    /* ---------- compare ---------- */
    var CMP_MAX = 3;
    var CMP = [];

    function inCmp(code) {
        for (var i = 0; i < CMP.length; i++) if (CMP[i] === code) return true;
        return false;
    }

    function cmpToggle(code) {
        var i;
        for (i = 0; i < CMP.length; i++) {
            if (CMP[i] === code) { CMP.splice(i, 1); renderCmp(); return; }
        }
        if (CMP.length >= CMP_MAX) { toast('أقصى عدد للمقارنة ' + CMP_MAX + ' وحدات'); return; }
        CMP.push(code);
        renderCmp();
    }

    function renderCmp() {
        var i, btns = document.querySelectorAll('.cmp-btn'), arts = document.querySelectorAll('.unit');
        for (i = 0; i < btns.length; i++) {
            var on = inCmp(btns[i].getAttribute('data-cmp'));
            btns[i].className = 'cmp-btn' + (on ? ' is-on' : '');
            btns[i].innerHTML = on ? '✓' : '+';
        }
        for (i = 0; i < arts.length; i++) {
            var hit = arts[i].querySelector('.unit-hit');
            var code = hit ? hit.getAttribute('data-code') : '';
            arts[i].className = 'unit rv in' + (inCmp(code) ? ' is-cmp' : '');
        }
        $('cmpNum').innerHTML = CMP.length;
        $('cmpBar').className = 'cmp-bar' + (CMP.length ? ' is-on' : '');
        setBodyClass('cmp-on', CMP.length > 0);
    }

    function cmpRows() {
        return [
            ['السعر', function (u) { return u.price != null ? nf(u.price) + ' ج.م' : '—'; }],
            ['المساحة', function (u) { return u.area ? nf(u.area) + ' م²' : '—'; }],
            ['سعر المتر', function (u) { return u.ppm ? nf(u.ppm) + ' ج.م' : '—'; }],
            ['حالة التسليم', function (u) { return u.deliveryStatus || '—'; }],
            ['التسليم المتوقع', function (u) { return u.expected || '—'; }],
            ['نوع الوحدة', function (u) { return u.unitType || '—'; }],
            ['المشروع', function (u) { return u.project; }],
            ['المنطقة', function (u) { return regionLabel(u.region); }],
            ['المطور', function (u) { return u.developer || '—'; }]
        ];
    }

    function openCmp() {
        if (CMP.length < 2) { toast('اختار وحدتين على الأقل عشان تقارن'); return; }
        var units = [], i, j, rows = cmpRows();
        for (i = 0; i < CMP.length; i++) if (BY_CODE[CMP[i]]) units.push(BY_CODE[CMP[i]]);
        var head = '<tr><th class="cmp-corner">المقارنة</th>';
        for (i = 0; i < units.length; i++) {
            head += '<th><button type="button" class="cmp-x" data-cmp="' + esc(units[i].code) + '" aria-label="شيل من المقارنة">×</button>' +
                '<span class="cmp-code">' + esc(units[i].code) + '</span></th>';
        }
        head += '</tr>';
        var body = '';
        for (j = 0; j < rows.length; j++) {
            body += '<tr><th>' + rows[j][0] + '</th>';
            for (i = 0; i < units.length; i++) body += '<td>' + esc(rows[j][1](units[i])) + '</td>';
            body += '</tr>';
        }
        var foot = '';
        $('cmpIn').innerHTML =
            '<div class="cmp-head"><b>مقارنة ' + units.length + ' وحدات</b>' +
            '<button type="button" class="cmp-x" style="position:static;width:30px;height:30px;font-size:16px" data-close="cmp" aria-label="اقفل">×</button></div>' +
            '<div class="cmp-wrap"><table class="cmp-table"><thead>' + head + '</thead><tbody>' + body + foot + '</tbody></table></div>';
        $('cmpModal').className = 'modal is-open';
        $('cmpModal').scrollTop = 0;
        setLock();
    }

    function closeCmp() {
        $('cmpModal').className = 'modal';
        setLock();
    }

    /* ---------- chat ---------- */
    var chatBusy = false;
    var chatGreeted = false;

    function openChat() {
        $('chatPanel').className = 'chat is-open';
        setLock();
        chatGreeting();
        window.setTimeout(function () { try { $('chatInput').focus(); } catch (e) { } }, 60);
    }

    function closeChat() {
        $('chatPanel').className = 'chat';
        setLock();
    }

    function askFahmy(code) {
        var u = BY_CODE[code];
        if (!u) return;
        closeUnit();
        openChat();
        sendChat('عايز أعرف تفاصيل أكتر عن وحدة ' + u.code + ' في ' + u.project);
    }

    function chatAdd(html, who) {
        var body = $('chatBody');
        var d = document.createElement('div');
        d.className = 'msg ' + (who === 'me' ? 'msg-me' : 'msg-bot');
        d.innerHTML = html;
        body.appendChild(d);
        body.scrollTop = body.scrollHeight;
    }

    function chatGreeting() {
        if (chatGreeted) return;
        chatGreeted = true;
        chatAdd('أهلاً بيك، أنا <b>فهمي</b>، مساعد KW Impact.<br>اسألني أي حاجة: منطقة، سعر متر، وحدات متاحة، أو نصيحة قبل ما تحجز. عندي <b>' + VIS.length + '</b> وحدة في <b>' + PROJECTS.length + '</b> مشروع على الصفحة.', 'bot');
    }

    var REGION_KEYS = {
        'العاصمة الإدارية': ['العاصمة', 'العاصمه', 'الإدارية', 'الادارية', 'الاداريه', 'نيو كابيتال', 'capital'],
        'التجمع الخامس': ['التجمع', 'القاهرة الجديدة', 'القاهره الجديده', 'الخامس'],
        'العلمين': ['العلمين', 'العالمين', 'العلميين', 'العالمين'],
        'الساحل الشمالي': ['الساحل', 'الشمالي', 'راس الحكمة', 'رأس الحكمة', 'الضبعة', 'حنيش'],
        'المستقبل': ['المستقبل']
    };

    function regionInQuestion(q) {
        var t = norm(q), r, keys, j;
        for (r in REGION_KEYS) {
            if (!REGION_KEYS.hasOwnProperty(r)) continue;
            keys = REGION_KEYS[r];
            for (j = 0; j < keys.length; j++) {
                if (t.indexOf(norm(keys[j])) >= 0) return r;
            }
        }
        return null;
    }

    function chatContext(q) {
        var map = {}, order = [], i, r, u, lines = [], units = [], seen = {}, qq = norm(q);
        for (i = 0; i < VIS.length; i++) {
            r = regionLabel(VIS[i].region);
            if (!map[r]) { map[r] = { n: 0, min: null, max: null, fawri: 0, projs: {} }; order.push(r); }
            u = VIS[i];
            map[r].n++;
            map[r].projs[u.project] = 1;
            if (u.price != null) {
                if (map[r].min == null || u.price < map[r].min) map[r].min = u.price;
                if (map[r].max == null || u.price > map[r].max) map[r].max = u.price;
            }
            if ((u.deliveryStatus || '').indexOf('فوري') >= 0) map[r].fawri++;
        }
        lines.push('ملخص المناطق المتاحة على الموقع:');
        for (i = 0; i < order.length; i++) {
            r = order[i];
            var pc = 0, kk;
            for (kk in map[r].projs) if (map[r].projs.hasOwnProperty(kk)) pc++;
            lines.push('- ' + r + ': ' + map[r].n + ' وحدة في ' + pc + ' مشروع' +
                (map[r].min != null ? '، تبدأ من ' + nf(map[r].min) + ' حتى ' + nf(map[r].max) + ' ج.م' : '') +
                (map[r].fawri ? '، منها ' + map[r].fawri + ' استلام فوري' : ''));
        }
        function add(unit) {
            if (!unit || seen[unit.code]) return;
            seen[unit.code] = 1;
            units.push(unit.code + ' | ' + unit.project + ' | ' + regionLabel(unit.region) + ' | ' +
                (unit.area ? nf(unit.area) + 'م' : '؟') + ' | ' + (unit.price != null ? nf(unit.price) : '؟') + ' | ' +
                (unit.deliveryStatus || ''));
        }
        var focus = regionInQuestion(q);
        if (focus) {
            var pool = [], k2;
            for (i = 0; i < VIS.length; i++) if (regionLabel(VIS[i].region) === focus) pool.push(VIS[i]);
            sortList(pool);
            for (k2 = 0; k2 < pool.length && k2 < 30; k2++) add(pool[k2]);
        }
        for (i = 0; i < VIS.length; i++) {
            r = regionLabel(VIS[i].region);
            if (qq && qq.indexOf(norm(VIS[i].project)) >= 0) add(VIS[i]);
            if (units.length > 45) break;
        }
        var cheapest = VIS.slice(0);
        sortList(cheapest);
        for (i = 0; i < cheapest.length && i < 12; i++) add(cheapest[i]);
        lines.push('');
        lines.push('وحدات (كود | مشروع | منطقة | مساحة | سعر يبدأ من | حالة التسليم):');
        for (i = 0; i < units.length; i++) lines.push(units[i]);
        return lines.join('\n');
    }

    // ===== إجابات محلية فورية من قاعدة المعرفة (من غير AI) =====
    var KB = null;
    (function loadKB() {
        try {
            var kx = new XMLHttpRequest();
            kx.open('GET', './kb/fahmy_kb.json?v=8', true);
            kx.onreadystatechange = function () {
                if (kx.readyState !== 4) return;
                if (kx.status >= 200 && kx.status < 300) { try { KB = JSON.parse(kx.responseText); } catch (e) { KB = null; } }
            };
            kx.send();
        } catch (e) { }
    })();

    function kbTokens(v) {
        var a = norm(v).split(' '), out = [], i;
        for (i = 0; i < a.length; i++) if (a[i] && a[i].length > 1) out.push(a[i]);
        return out;
    }

    function arDate(iso) {
        var M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!m) return String(iso || '');
        return parseInt(m[3], 10) + ' ' + (M[parseInt(m[2], 10) - 1] || '') + ' ' + m[1];
    }

    function kbCity(label) {
        if (!KB || !KB.cities) return null;
        var ln = norm(label), i, j, c, al;
        for (i = 0; i < KB.cities.length; i++) {
            c = KB.cities[i];
            if (norm(c.name).indexOf(ln) >= 0 || ln.indexOf(norm(c.name)) >= 0) return c;
            al = c.aliases || [];
            for (j = 0; j < al.length; j++) if (norm(al[j]).indexOf(ln) >= 0 || ln.indexOf(norm(al[j])) >= 0) return c;
        }
        return null;
    }

    function cleanKb(t) {
        var o = String(t == null ? '' : t);
        o = o.replace(/[—–-]\s*(?:مؤكد|سوقي|تأكيد)\s*(?:\(([^)]*)\))?/g, function (m, g1) { return g1 ? '(' + g1 + ')' : ''; });
        o = o.replace(/\((?:مؤكد|سوقي|تأكيد)\)/g, '');
        return o.replace(/\s{2,}/g, ' ');
    }

    function psmLocal(q) {
        var t = norm(q);
        if (!/(سعر|بكام|اسعار)/.test(t) || !/(المتر|متر)/.test(t) || /\d/.test(t)) return null;
        var reg = regionInQuestion(q);
        if (!reg) return null;
        var city = kbCity(reg);
        if (!city) return 'مفيش عندي بيانات عن سعر المتر في ' + esc(reg) + '.';
        var p = city.profile || {};
        var dev = p.psm_developer || (city.avg != null ? { value: city.avg, range: city.range, date: city.date } : null);
        var listed = p.psm_listed || null;
        var out = '<b>سعر المتر في ' + esc(city.name) + '</b>:';
        if (dev && dev.value != null) out += '<br>سعر المطور <b>' + nf(dev.value) + '</b> ج.م/م²' + (dev.range ? ' (النطاق ' + esc(dev.range) + ')' : '') + (dev.date ? ' — تحديث ' + esc(arDate(dev.date)) : '');
        if (listed && listed.value != null) out += '<br>سعر الإعلانات <b>' + nf(listed.value) + '</b> ج.م/م²' + (listed.date ? ' — تحديث ' + esc(arDate(listed.date)) : '');
        out += '<br><small>سعر المطور هو اللي المطور بيبيعه بيه. سعر الإعلانات رقم مطلوب في إعلانات معروضة، مش بيع فعلي.</small>';
        return out;
    }

    function faqLocal(q) {
        if (!KB || !KB.faqs) return null;
        var qTok = kbTokens(q), i, j, k, best = null, bestScore = 0;
        for (i = 0; i < KB.faqs.length; i++) {
            var f = KB.faqs[i], qWords = kbTokens(f.q), kWords = kbTokens((f.k || []).join(' ')), s = 0, mc = 0, bl = 0;
            for (j = 0; j < qTok.length; j++) {
                var w = qTok[j], hit = 0;
                if (w.length < 3) continue;
                for (k = 0; k < qWords.length; k++) if (qWords[k] === w) { hit = 4; break; }
                if (!hit) for (k = 0; k < kWords.length; k++) if (kWords[k] === w) { hit = 1; break; }
                if (hit) { s += hit; mc++; if (w.length > bl) bl = w.length; }
            }
            if (s > bestScore) { bestScore = s; best = { a: f.a, mc: mc, bl: bl }; }
        }
        if (!best) return null;
        if (bestScore >= 8 || (bestScore >= 4 && best.mc >= 2) || (best.mc >= 1 && best.bl >= 6)) return cleanKb(best.a);
        return null;
    }

    var NO_MATCH_MSG = 'اللي بتدور عليه مش متاح عندنا دلوقتي — بس قولنا محتاج إيه بالظبط. كلمنا على واتساب وهنكمل معاك استفسارك ونوفرلك اللي محتاجه.';

    function sanitizeReply(t) {
        var o = String(t == null ? '' : t);
        o = o.replace(/\*\*/g, '');
        o = o.replace(/(^|\n)\s*#{1,6}\s*/g, '$1');
        o = o.replace(/[*#]/g, '');
        if (/(مش متوفر|غير متوفر|مش متاح|غير متاح|مش متاحة|مش موجود|مفيش عندنا|مفيش بيانات)/.test(o)) return NO_MATCH_MSG;
        return o;
    }

    function localAnswer(q) {
        try {
            var t = norm(q);
            if (/^(ازيك|ازايك|اخبارك|عامل ايه|اهلا|هاي|هلا|مرحبا|السلام عليكم|صباح الخير|مساء الخير)/.test(t)) return 'أهلًا بيك، تحت أمرك. تحب أساعدك في إيه؟';
            var purpose = { 'السكن': 'سكن', 'سكن': 'سكن', 'الاستثمار': 'استثمار', 'استثمار': 'استثمار', 'مصيف': 'مصيف' };
            if (purpose[t]) return 'تمام، ' + purpose[t] + '. تحب تدور في منطقة معينة، ولا أرشحلك حسب ميزانيتك؟';
            var codeM = String(toEn(q)).match(/KW-\d{3,}/i);
            if (codeM) {
                var found = null, ci;
                for (ci = 0; ci < VIS.length; ci++) if (String(VIS[ci].code).toUpperCase() === codeM[0].toUpperCase()) { found = VIS[ci]; break; }
                if (!found) return NO_MATCH_MSG;
            }
            var psm = psmLocal(q);
            if (psm) return psm;
            if (/(ضريبه|ضريبة|شهر عقاري|تسجيل|توكيل|رسوم|عقد|قانون|تمليك|تصرف|محامي|بنك|تمويل|يمول|قرض|مبادر|فايد)/.test(t) || /(تأجر|تاجر|ايجار|إيجار)/.test(t)) {
                var fa = faqLocal(q);
                if (fa) return fa;
            }
            return null;
        } catch (e) { return null; }
    }

    function removeTyping() {
        var t = $('typing');
        if (t && t.parentNode) t.parentNode.removeChild(t);
    }

    function sendChat(text) {
        text = clean(text);
        if (!text || chatBusy) return;
        chatAdd(esc(text), 'me');
        var localHit = localAnswer(text);
        if (localHit) { chatAdd(localHit, 'bot'); return; }
        var typing = document.createElement('div');
        typing.className = 'msg msg-bot';
        typing.id = 'typing';
        typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
        $('chatBody').appendChild(typing);
        $('chatBody').scrollTop = $('chatBody').scrollHeight;
        chatBusy = true;

        var done = false;
        function finish(html) {
            if (done) return;
            done = true;
            chatBusy = false;
            removeTyping();
            chatAdd(html, 'bot');
        }

        var xhr = new XMLHttpRequest();
        xhr.open('POST', CHAT_API, true);
        xhr.setRequestHeader('Content-Type', 'text/plain;charset=utf-8');
        xhr.timeout = 12000;
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    var d = JSON.parse(xhr.responseText);
                    if (d && d.ok && d.reply) { finish(sanitizeReply(d.reply)); return; }
                } catch (e) { }
            }
            finish('معلش، الشات مش راضي يرد دلوقتي. كلّمني على <a href="' + TEL + '">' + TEL_TXT + '</a> وأنا أرد عليك فورًا.');
        };
        xhr.ontimeout = function () {
            finish('الشات بياخد وقت أطول من المعتاد. جرّب تاني، أو كلّمني على <a href="' + TEL + '">' + TEL_TXT + '</a>.');
        };
        try {
            xhr.send(JSON.stringify({ q: text, context: chatContext(text), origin: 'kwimpact.github.io' }));
        } catch (e) {
            finish('مش قادر أبعت السؤال. جرّب تاني أو كلّمني على <a href="' + TEL + '">' + TEL_TXT + '</a>.');
        }
    }

    /* ---------- reels ---------- */
    function renderReels() {
        var html = '', i, r;
        for (i = 0; i < REELS.length; i++) {
            r = REELS[i];
            html += '<button type="button" class="reel rv" data-reel="' + i + '">' +
                '<span class="reel-media"><img src="' + esc(r.poster || '') + '" alt="" loading="lazy" />' +
                '<span class="reel-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>' +
                (r.seconds ? '<span class="reel-sec">' + r.seconds + ' ثانية</span>' : '') + '</span>' +
                '<span class="reel-title">' + esc(r.title || '') + '</span></button>';
        }
        $('reelList').innerHTML = html;
        $('reelCount').innerHTML = REELS.length ? REELS.length + ' فيديو' : '';
        observeReveals();
    }

    function loadReels() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', './reels.json?t=' + new Date().getTime(), true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    var d = JSON.parse(xhr.responseText);
                    REELS = (d && d.reels) ? d.reels : [];
                } catch (e) { REELS = []; }
            }
            renderReels();
        };
        xhr.send(null);
    }

    function openReel(i) {
        var r = REELS[i];
        if (!r) return;
        var v = $('reelVideo');
        $('reelTitle').innerHTML = esc(r.title || '');
        v.src = r.video;
        if (r.poster) v.setAttribute('poster', r.poster);
        $('reelModal').className = 'modal modal-reel is-open';
        setLock();
        try { v.play(); } catch (e) { }
    }

    function closeReel() {
        var v = $('reelVideo');
        $('reelModal').className = 'modal modal-reel';
        try { v.pause(); } catch (e) { }
        v.removeAttribute('src');
        setLock();
    }

    /* ---------- scroll / reveal ---------- */
    var io = null;
    function observeReveals() {
        var els = document.querySelectorAll('.rv'), i;
        if (!('IntersectionObserver' in window)) {
            for (i = 0; i < els.length; i++) if (els[i].className.indexOf(' in') < 0) els[i].className += ' in';
            return;
        }
        if (!io) {
            io = new IntersectionObserver(function (entries) {
                for (var j = 0; j < entries.length; j++) {
                    if (entries[j].isIntersecting) {
                        entries[j].target.className += ' in';
                        io.unobserve(entries[j].target);
                    }
                }
            }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
        }
        for (i = 0; i < els.length; i++) if (els[i].className.indexOf(' in') < 0) io.observe(els[i]);
    }

    function scrollToUnits() {
        var el = $('units');
        if (!el) return;
        var y = el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0) - 8;
        try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, y); }
    }

    function shareUnit(code) {
        var u = BY_CODE[code];
        if (!u) return;
        var url = location.origin + location.pathname + '#u=' + encodeURIComponent(code);
        var text = 'وحدة ' + code + ' في ' + u.project + (u.area ? ' — ' + nf(u.area) + ' م²' : '') + (u.price != null ? ' — تبدأ من ' + nf(u.price) + ' ج.م' : '');
        if (navigator.share) {
            try { navigator.share({ title: 'KW Impact — ' + u.project, text: text, url: url }); return; } catch (e) { }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () { toast('تم نسخ لينك الوحدة'); }, function () { toast('انسخ اللينك من شريط العنوان'); });
            return;
        }
        window.prompt('انسخ لينك الوحدة:', url);
    }

    /* ---------- events ---------- */
    var searchTimer = null;
    var fabTimer = null;

    function bind() {
        $('chips').onclick = function (e) {
            var b = closestAttr(e.target, 'data-city');
            if (!b) return;
            state.city = b.getAttribute('data-city');
            state.limit = PAGE;
            renderHero();
            renderFilterBody();
            renderUnits();
            scrollToUnits();
        };

        $('rail').onclick = function (e) {
            var a = closestAttr(e.target, 'data-project');
            if (!a) return;
            e.preventDefault();
            state.project = a.getAttribute('data-project');
            state.city = 'all';
            state.limit = PAGE;
            renderHero();
            renderFilterBody();
            renderUnits();
            scrollToUnits();
        };

        $('grid').onclick = function (e) {
            var c = closestAttr(e.target, 'data-cmp');
            if (c) { e.preventDefault(); cmpToggle(c.getAttribute('data-cmp')); return; }
            var a = closestAttr(e.target, 'data-code');
            if (!a) return;
            e.preventDefault();
            openUnit(a.getAttribute('data-code'));
        };

        $('q').oninput = function () {
            var v = this.value;
            window.clearTimeout(searchTimer);
            searchTimer = window.setTimeout(function () {
                state.q = v;
                state.limit = PAGE;
                renderUnits();
            }, 220);
        };
        $('searchForm').onsubmit = function (e) {
            e.preventDefault();
            state.q = $('q').value;
            state.limit = PAGE;
            renderUnits();
            scrollToUnits();
            $('q').blur();
            return false;
        };

        $('sortSel').onchange = function () {
            state.sort = this.value;
            state.limit = PAGE;
            renderUnits();
        };

        $('moreBtn').onclick = function () {
            state.limit += PAGE;
            renderUnits();
        };

        $('openFilters').onclick = function () {
            $('filterSheet').className = 'sheet is-open';
            setLock();
        };
        $('closeFilters').onclick = function () {
            $('filterSheet').className = 'sheet';
            setLock();
        };
        $('filterSheet').onclick = function (e) {
            if (e.target === $('filterSheet')) {
                $('filterSheet').className = 'sheet';
                setLock();
            }
        };
        $('clearFilters').onclick = function () {
            state.city = 'all';
            state.project = 'all';
            state.unitType = 'all';
            state.price = 'all';
            state.area = 'all';
            state.limit = PAGE;
            renderHero();
            renderFilterBody();
            renderUnits();
        };
        $('filterBody').onclick = function (e) {
            var b = closestAttr(e.target, 'data-fcity');
            if (b) {
                state.city = b.getAttribute('data-fcity');
                state.limit = PAGE;
                renderHero();
                renderFilterBody();
                renderUnits();
                return;
            }
            b = closestAttr(e.target, 'data-fprice');
            if (b) {
                state.price = b.getAttribute('data-fprice');
                state.limit = PAGE;
                renderFilterBody();
                renderUnits();
                return;
            }
            b = closestAttr(e.target, 'data-farea');
            if (b) {
                state.area = b.getAttribute('data-farea');
                state.limit = PAGE;
                renderFilterBody();
                renderUnits();
            }
        };
        $('filterBody').onchange = function (e) {
            var t = e.target;
            if (t.id === 'fProject') state.project = t.value;
            else if (t.id === 'fType') state.unitType = t.value;
            else return;
            state.limit = PAGE;
            renderFilterBody();
            renderUnits();
        };

        $('activeFilters').onclick = function (e) {
            var b = closestAttr(e.target, 'data-clear');
            if (!b) return;
            var k = b.getAttribute('data-clear');
            if (k === 'q') { state.q = ''; $('q').value = ''; }
            else state[k] = 'all';
            state.limit = PAGE;
            renderHero();
            renderFilterBody();
            renderUnits();
        };

        $('resetEmpty').onclick = function () {
            state.city = 'all';
            state.project = 'all';
            state.unitType = 'all';
            state.price = 'all';
            state.area = 'all';
            state.q = '';
            $('q').value = '';
            state.limit = PAGE;
            renderHero();
            renderFilterBody();
            renderUnits();
        };

        $('chatFab').onclick = openChat;
        (function initFabBubble() {
            var b = document.getElementById('fabBubble');
            if (!b) return;
            var KEY = 'kwFabBubbleSeen';
            try { if (sessionStorage.getItem(KEY)) { b.className += ' is-hidden'; return; } } catch (e) { }
            function hide() {
                b.className += ' is-hidden';
                try { sessionStorage.setItem(KEY, '1'); } catch (e) { }
            }
            var x = document.getElementById('fabBubbleX');
            if (x) x.onclick = function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); hide(); };
            $('chatFab').addEventListener('click', hide);
        })();
        $('chatClose').onclick = closeChat;
        $('chatForm').onsubmit = function (e) {
            e.preventDefault();
            var v = $('chatInput').value;
            $('chatInput').value = '';
            sendChat(v);
            return false;
        };

        $('reelList').onclick = function (e) {
            var b = closestAttr(e.target, 'data-reel');
            if (!b) return;
            openReel(parseInt(b.getAttribute('data-reel'), 10));
        };
        $('reelClose').onclick = closeReel;
        $('reelModal').onclick = function (e) {
            if (e.target === $('reelModal')) closeReel();
        };

        $('unitModal').onclick = function (e) {
            var t = e.target;
            if (t === $('unitModal')) { closeUnit(); return; }
            var c = closestAttr(t, 'data-close');
            if (c) { closeUnit(); return; }
            var ask = closestAttr(t, 'data-ask');
            if (ask) { askFahmy(ask.getAttribute('data-ask')); return; }
            var sh = closestAttr(t, 'data-share');
            if (sh) { shareUnit(sh.getAttribute('data-share')); return; }
            var ph = closestAttr(t, 'data-photo');
            if (ph) {
                var src = ph.getAttribute('data-photo');
                var main = $('udMain');
                if (main) main.src = src;
                var thumbs = document.querySelectorAll('.ud-thumb'), i;
                for (i = 0; i < thumbs.length; i++) thumbs[i].className = 'ud-thumb';
                ph.className = 'ud-thumb is-on';
            }
        };

        $('pdfBtn').onclick = function () {
            var list = filtered();
            if (!window.KWPDF) { toast('مولّد الـPDF مش متحمّل'); return; }
            var label = state.city === 'all' ? 'كل الوحدات' : state.city;
            window.KWPDF.print(window.KWPDF.list(list, { filter: label }), 'KW-IMPACT-قايمة-الوحدات');
        };

        $('cmpGo').onclick = openCmp;
        $('cmpClear').onclick = function () { CMP = []; renderCmp(); };
        $('cmpModal').onclick = function (e) {
            if (e.target === $('cmpModal')) { closeCmp(); return; }
            if (closestAttr(e.target, 'data-close')) { closeCmp(); return; }
            var b = closestAttr(e.target, 'data-cmp');
            if (b) {
                cmpToggle(b.getAttribute('data-cmp'));
                if (CMP.length >= 2) openCmp(); else closeCmp();
            }
        };

        window.onscroll = function () {
            var y = window.pageYOffset || document.documentElement.scrollTop || 0;
            var tb = $('topbar');
            if (!tb) return;
            if (y > 300) { if (tb.className.indexOf('is-on') < 0) tb.className = 'topbar is-on'; }
            else if (tb.className.indexOf('is-on') >= 0) tb.className = 'topbar';

            var fab = $('chatFab');
            if (fab && $('chatPanel').className.indexOf('is-open') < 0) {
                fab.className = 'fab is-off';
                window.clearTimeout(fabTimer);
                fabTimer = window.setTimeout(function () { fab.className = 'fab'; }, 420);
            }
        };

        document.onkeydown = function (e) {
            if (e.keyCode !== 27) return;
            if ($('reelModal').className.indexOf('is-open') >= 0) { closeReel(); return; }
            if ($('cmpModal').className.indexOf('is-open') >= 0) { closeCmp(); return; }
            if ($('unitModal').className.indexOf('is-open') >= 0) { closeUnit(); return; }
            if ($('filterSheet').className.indexOf('is-open') >= 0) { $('filterSheet').className = 'sheet'; setLock(); return; }
            if ($('chatPanel').className.indexOf('is-open') >= 0) { $('chatPanel').className = 'chat'; setLock(); }
        };

        window.onhashchange = checkHash;
    }

    function checkHash() {
        var m = String(location.hash || '').match(/^#u=(.+)$/);
        if (m && loaded) {
            var code = decodeURIComponent(m[1]);
            if ($('unitModal').className.indexOf('is-open') < 0) openUnit(code);
        }
    }

    function init() {
        bind();
        loadData();
        loadReels();
        observeReveals();
        window.setTimeout(checkHash, 400);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
