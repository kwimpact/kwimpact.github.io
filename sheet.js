(function () {
    'use strict';
    var WA_NUMBER = '201106682232';
    var API = '/api/units';
    var AR = { '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4', '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9' };

    var PHOTOS = {
        'entrada': ['entrada-1.jpg', 'entrada-2.jpg'],
        'il mondo': ['ilmondo-1.jpg', 'ilmondo-2.jpg'],
        'capital heights 1': ['capitalheights1-1.jpg', 'capitalheights1-2.jpg'],
        'oia compound': ['oiacompound-1.jpg', 'oiacompound-2.jpg'],
        'scenario': ['scenario-1.jpg', 'scenario-2.jpg'],
        'bleu vert': ['bleuvert-1.jpg', 'bleuvert-2.jpg'],
        'la vista city': ['lavistacity-1.jpg', 'lavistacity-2.jpg'],
        'fifth square al marasem': ['fifthsquarealmarasem-1.jpg', 'fifthsquarealmarasem-2.jpg'],
        '6ixty walk one new capital': ['6ixtywalkonenewcapital-1.jpg', '6ixtywalkonenewcapital-2.jpg'],
        's1-taval': ['s1taval-1.jpg', 's1taval-2.jpg'],
        'midtown new capital villa': ['midtownnewcapitalvilla-1.jpg', 'midtownnewcapitalvilla-2.jpg'],
        'downtown new alamein': ['downtownnewalamein-1.jpg'],
        'hacienda heneish': ['haciendaheneish-1.jpg']
    };

    // نقاط المشروعات: كل نقطة متأكد منها من مصدر صريح (المصادر محفوظة عندنا، مش على الورقة)
    var FACTS = {
        'zahra morshedy group': [
            'على ساحل العلمين عند الكيلو 124',
            '14% مباني و86% مساحات خضراء',
            '200 حمام سباحة و98 لاجون للسباحة'
        ],
        'zahra down town': [
            'في العلمين على الساحل الشمالي',
            'من تطوير مرشدي جروب'
        ],
        'downtown new alamein': [
            'مركز سكني وتجاري متكامل جوه العلمين الجديدة',
            'فيه كل الخدمات الأساسية والترفيهية'
        ],
        'direction white phase one': [
            'على الساحل الشمالي في رأس الحكمة',
            'من تطوير أرابيلا للتطوير العقاري'
        ],
        'kayan-phase 1': [
            'من تطوير أركان بالم',
            'في مدينة 6 أكتوبر'
        ],
        'walk of cairo': [
            'مشروع مفتوح على مساحة 116,000 متر مربع',
            'في قلب الشيخ زايد',
            'تصميم مكتب SOM العالمي'
        ],
        'entrada': ['من تطوير سروح للتطوير العقاري'],
        'il mondo': ['من تطوير RFCO للتطوير العقاري'],
        'capital heights 1': ['من تطوير صفوة أربا'],
        'oia compound': ['من تطوير EDGE Holding'],
        'scenario': ['من تطوير AKAM للتطوير العقاري'],
        'la vista city': ['فلل كاملة التشطيب جاهزة للاستلام عند مدخل العاصمة الإدارية'],
        'fifth square al marasem': ['من تطوير المراسم الدولية للتطوير'],
        's1-taval': [
            'جزء من كمبوند سراي في القاهرة الجديدة',
            'مساحات من 105 لـ 408 متر مربع'
        ],
        'midtown new capital villa': ['من تطوير بتر هوم'],
        'bleu vert': ['كمبوند سكني متكامل في قلب العاصمة الإدارية على محور بن زايد'],
        'le gray': ['في رأس الحكمة على الساحل الشمالي'],
        'tamera': [
            'من تطوير لاسيرينا جروب',
            'في العين السخنة'
        ],
        'hacienda heneish': ['على شاطئ سيدي حنيش بطول كيلومتر'],
        'swan lake west': [
            'مجتمع على التلال على الحدود الغربية للقاهرة',
            'من تطوير حسن علام للعقارات'
        ],
        '6ixty walk one': [
            'في الحي المالي بالعاصمة الإدارية',
            'محلات تجارية'
        ]
    };

    function factsOf(project) {
        var n = norm(project), best = null, bestLen = -1, k;
        if (FACTS[n]) return FACTS[n];
        for (k in FACTS) {
            if (!FACTS.hasOwnProperty(k)) continue;
            if (n.indexOf(k) >= 0 && k.length > bestLen) { best = FACTS[k]; bestLen = k.length; }
        }
        return best || [];
    }

    function esc(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
    function toEn(v) { return String(v == null ? '' : v).replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function (d) { return AR[d] || d; }); }
    function num(v) { var t = toEn(v).replace(/[^\d.\-]/g, ''); if (!t) return null; var n = parseFloat(t); return isFinite(n) ? n : null; }
    function nf(n) { return n == null ? '' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function norm(v) { return clean(v).replace(/[\u064B-\u0652]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').toLowerCase(); }
    function photosOf(p) { return PHOTOS[norm(p)] || []; }
    var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    function fmtDate(v) {
        var m = String(v || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (!m) return clean(v);
        return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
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

    function findUnit(rows, want) {
        var headerAt = -1, i, j, header, idx = {}, codeKey = want.replace(/[^0-9]/g, '');
        for (i = 0; i < rows.length; i++) {
            for (j = 0; j < rows[i].length; j++) {
                if (String(rows[i][j]).indexOf('كود الوحدة') >= 0) { headerAt = i; break; }
            }
            if (headerAt >= 0) break;
        }
        if (headerAt < 0) return null;
        header = rows[headerAt];
        function find(fn) { for (var k = 0; k < header.length; k++) { if (fn(clean(header[k]))) return k; } return -1; }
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

        for (i = headerAt + 1; i < rows.length; i++) {
            var r = rows[i], cell = function (k) { return (k >= 0 && k < r.length) ? clean(r[k]) : ''; };
            var code = cell(idx.code);
            if (!code) continue;
            var digits = code.replace(/[^0-9]/g, '');
            if (digits !== codeKey) continue;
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
        return null;
    }

    function waLink(unit) {
        var msg = 'أهلاً، عايز أعرف تفاصيل وحدة ' + unit.code + ' في مشروع ' + unit.project;
        return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
    }

    function spec(dt, dd) {
        return '<div><dt>' + esc(dt) + '</dt><dd>' + esc(dd || 'غير مذكور') + '</dd></div>';
    }

    function render(unit) {
        var facts = factsOf(unit.project);
        var ph = photosOf(unit.project);
        var photo = ph.length ? './photos/' + ph[0] : '';
        var h = '';
        h += '<div class="doc-head">';
        h += '<span class="logo"><img src="./kw-impact.png" alt="KW IMPACT" /></span>';
        h += '<span class="wa">WhatsApp: 011 0668 2232</span>';
        h += '</div>';
        if (photo) h += '<div class="doc-photo"><img src="' + esc(photo) + '" alt="' + esc(unit.project) + '" /></div><p class="doc-note">صور من كتالوج المشروع</p>';
        h += '<div class="doc-body">';
        h += '<h1>' + esc(unit.project || 'غير مذكور') + '</h1>';
        h += '<p class="doc-sub">' + esc(unit.developer || 'غير مذكور') + ' · ' + esc(unit.region || 'غير مذكور') + '</p>';
        h += '<div class="doc-price"><span class="from">يبدأ من</span><strong>' + esc(unit.price == null ? 'غير مذكور' : nf(unit.price) + ' ج.م') + '</strong></div>';
        h += '<dl class="doc-grid">';
        h += spec('كود الوحدة', unit.code);
        h += spec('المساحة', unit.area == null ? 'غير مذكور' : nf(unit.area) + ' متر');
        h += spec('نوع الوحدة', unit.unitType || unit.type);
        h += spec('حالة التسليم', unit.deliveryStatus || unit.delivery);
        if (unit.expected) h += spec('التسليم المتوقع', fmtDate(unit.expected));
        if (unit.updated) h += spec('آخر تحديث للسعر', fmtDate(unit.updated));
        h += '</dl>';
        if (facts.length) {
            h += '<div class="doc-facts"><h2>عن المشروع</h2><ul>';
            for (var i = 0; i < facts.length; i++) h += '<li>' + esc(facts[i]) + '</li>';
            h += '</ul></div>';
        }
        h += '<div class="doc-foot">';
        h += 'السعر المعروض «يبدأ من» وبيتغير حسب الوحدة والدفعة. كل الوحدات استلام فوري. ';
        h += 'الأرقام والمساحات من كتالوج المشروع، والتأكيد النهائي عند الحجز. ';
        h += 'kw IMPACT Investments — وسيط عقاري.';
        h += '</div></div>';
        document.getElementById('doc').innerHTML = h;
        var wa = document.querySelector('.sheet-actions');
        var a = document.createElement('a');
        a.className = 'btn btn-primary';
        a.href = waLink(unit);
        a.target = '_blank';
        a.rel = 'noopener';
        a.innerHTML = 'كلّمنا واتساب';
        wa.appendChild(a);
        var back = document.getElementById('backBtn');
        back.href = './index.html?unit=' + encodeURIComponent(unit.code);
    }

    function fail(msg) {
        document.getElementById('doc').innerHTML = '<div class="doc-body"><p>' + esc(msg) + '</p></div>';
    }

    function start() {
        var q = String(window.location.search || '').replace(/^\?/, '');
        var params = {};
        q.split('&').forEach ? null : null;
        var parts = q.split('&'), i;
        for (i = 0; i < parts.length; i++) {
            var kv = parts[i].split('=');
            params[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
        }
        var want = params.code || params.unit || '';
        if (!want) { fail('مفيش وحدة محددة. ارجع للصفحة واختار وحدة.'); return; }

        var xhr = new XMLHttpRequest();
        xhr.open('GET', API, true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status < 200 || xhr.status >= 300) { direct(); return; }
            var unit = findUnit(parseCsv(xhr.responseText), want);
            if (!unit) { fail('الوحدة ' + want + ' مش موجودة في الكتالوج.'); return; }
            render(unit);
        };
        xhr.onerror = function () { direct(); };
        xhr.send();

        function direct() {
            var d = new XMLHttpRequest();
            d.open('GET', 'https://docs.google.com/spreadsheets/d/1j0K7nmOWTy7ksXPr90FdlRFHppCK2do3XCLyboI2g_0/gviz/tq?gid=1609579058&tqx=out:csv&t=' + new Date().getTime(), true);
            d.onreadystatechange = function () {
                if (d.readyState !== 4) return;
                if (d.status < 200 || d.status >= 300) { fail('مش قادرين نحمّل بيانات الوحدة دلوقتي.'); return; }
                var unit = findUnit(parseCsv(d.responseText), want);
                if (!unit) { fail('الوحدة ' + want + ' مش موجودة في الكتالوج.'); return; }
                render(unit);
            };
            d.onerror = function () { fail('مش قادرين نحمّل بيانات الوحدة دلوقتي.'); };
            d.send();
        }
    }

    document.getElementById('printBtn').onclick = function () { window.print(); };
    start();
})();
