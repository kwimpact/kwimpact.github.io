(function () {
    'use strict';

    var WA_NUMBER = '201106682232';
    var API = '/api/units';
    var AR = { '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4', '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9' };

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

    var state = { search: '', city: 'all', project: 'all', type: 'all', unitType: 'all', deliveryStatus: 'all', price: 'all', area: 'all', sort: 'pa', limit: 40 };
    var PAGE = 40;
    var UNITS = [];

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
    function cityOf(region) {
        if (region.indexOf('العاصمة') >= 0) return 'العاصمة الإدارية';
        if (region.indexOf('القاهرة الجديدة') >= 0 || region.indexOf('التجمع') >= 0) return 'القاهرة الجديدة';
        return 'غير محدد';
    }
    function photosOf(project) { return PHOTOS[norm(project)] || []; }
    function hasPhotos(project) { return photosOf(project).length > 0; }
    // المناطق دي وحداتها بتظهر حتى لو مشروعها من غير صور كتالوج (بمربع فاضي واضح، مش صورة)
    var NO_PHOTO_REGIONS = { 'الشروق': 1, 'الشيخ زايد': 1, '٦ أكتوبر': 1, 'نيو زايد': 1, 'السخنة': 1 };
    function visibleUnits() {
        var out = [], i;
        for (i = 0; i < UNITS.length; i++) {
            if (REGION_OUT.test(UNITS[i].region || '')) continue;
            if (hasPhotos(UNITS[i].project)) out.push(UNITS[i]);
        }
        return out;
    }
    // وحدات المناطق اللي مشاريعها من غير صور كتالوج — بتظهر في صفحة لوحدها
    function noPhotoUnits() {
        var out = [], i;
        for (i = 0; i < UNITS.length; i++) {
            if (REGION_OUT.test(UNITS[i].region || '')) continue;
            if (hasPhotos(UNITS[i].project)) continue;
            if (NO_PHOTO_REGIONS[regionLabel(UNITS[i].region)]) out.push(UNITS[i]);
        }
        return out;
    }

    var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    function fmtDate(v) {
        var m = String(v || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (!m) return clean(v) || 'غير مذكور';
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
            var m = code.match(/^([A-Za-z]+)[\s_\-]*(\d+)$/);
            var region = cell(idx.region);
            out.push({
                code: m ? 'KW-' + m[2] : code,
                project: cell(idx.project) || 'غير مذكور',
                developer: cell(idx.developer),
                region: region || 'غير مذكور',
                city: cityOf(region),
                type: cell(idx.type),
                area: num(cell(idx.area)),
                price: num(cell(idx.price)),
                delivery: cell(idx.delivery),
                unitType: cell(idx.unitType),
                deliveryStatus: cell(idx.deliveryStatus),
                expected: cell(idx.expected),
                updated: cell(idx.updated)
            });
        }
        return out;
    }

    function waLink(unit) {
        var parts = ['أهلاً فهمي، مهتم بوحدة كود ' + unit.code, 'في ' + unit.project];
        if (unit.area) parts.push('— ' + nf(unit.area) + ' متر');
        if (unit.price) parts.push('— تبدأ من ' + nf(unit.price) + ' ج.م');
        parts.push('ممكن تأكيد التوفر والتفاصيل؟');
        return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(parts.join(' '));
    }

    function galleryHtml(images, alt, tall, region) {
        if (!images.length) {
            return '<div class="gal' + (tall ? ' gal-tall' : '') + ' gal-empty"><div class="gal-empty-in">' +
                (region ? '<span class="gal-empty-region">' + esc(region) + '</span>' : '') +
                '<span class="gal-empty-note">مفيش صور للمشروع</span></div></div>';
        }
        var html = '<div class="gal' + (tall ? ' gal-tall' : '') + '"><div class="gal-track">';
        for (var i = 0; i < images.length; i++) {
            html += '<img src="./photos/' + images[i] + '" alt="' + esc(alt) + '" loading="lazy" />';
        }
        html += '</div><div class="gal-dots">';
        for (var d = 0; d < images.length; d++) html += '<span class="dot' + (d === 0 ? ' dot-on' : '') + '"></span>';
        html += '</div></div>';
        html += '<p class="gal-note">صور من كتالوج المشروع</p>';
        return html;
    }


    // ===== اختيار الوحدات المميزة =====
    var CURATED = [];

    function ppm(u) { return (u.price != null && u.area) ? u.price / u.area : null; }

    // ===== العائد الإيجاري: افتراضات إيجار من إعلانات إيجار حقيقية (ج.م/م²/شهر) =====
    // العاصمة: إعلان 180 م² بـ15,000 شهري (83/م²) + متوسط 12-30 ألف للشقة.
    // التجمع الخامس: متوسط 20-45 ألف للشقة المتوسطة + إعلان 130 م² مفروشة بـ30,000.
    // المستقبل: إعلانات 120 م² بـ15,000-16,000 شهري.
    // العلمين/الساحل: إيجار موسمي بالليلة — مفيش إيجار سنوي موثوق، فمفيش رقم افتراضي.
    var RENT = {
        'العاصمة الإدارية': { lo: 85, hi: 150 },
        'التجمع الخامس': { lo: 120, hi: 230 },
        'المستقبل': { lo: 115, hi: 133 }
    };

    function rentInfo(u) { return RENT[regionLabel(u.region)] || null; }

    function unitYield(u, monthly) {
        var r = rentInfo(u);
        if (!u.price || !u.area) return null;
        var m = monthly != null ? monthly : (r ? r.lo * u.area : null);
        if (!m) return null;
        return (m * 12) / u.price * 100;
    }

    function projYield(p) {
        var best = null, i, u;
        for (i = 0; i < p.units.length; i++) {
            u = p.units[i];
            if (u.price == null || !u.area) continue;
            if (best == null || u.price < best.price) best = u;
        }
        return best ? unitYield(best) : null;
    }


    function curate() {
        var i, j, byProject = {}, avg = {}, list = [], vis = visibleUnits();
        for (i = 0; i < vis.length; i++) {
            var k = vis[i].project;
            if (!byProject[k]) byProject[k] = [];
            byProject[k].push(vis[i]);
        }
        for (k in byProject) {
            if (!byProject.hasOwnProperty(k)) continue;
            var arr = byProject[k], sum = 0, n = 0;
            for (j = 0; j < arr.length; j++) { var v = ppm(arr[j]); if (v) { sum += v; n++; } }
            avg[k] = n ? sum / n : null;
        }
        for (i = 0; i < vis.length; i++) {
            var u = vis[i], score = 0, why = [];
            var status = (u.deliveryStatus || '') + ' ' + (u.delivery || '');
            if (status.indexOf('فوري') >= 0) { score += 40; why.push('استلام فوري'); }
            var p = ppm(u), a = avg[u.project];
            if (p && a) {
                if (p < a * 0.67) { score += 30; why.push('سعر المتر في أقل ثلث للمشروع'); }
                else if (p < a) { score += 20; why.push('سعر المتر أقل من متوسط المشروع'); }
            }
            if (byProject[u.project].length >= 15) { score += 10; why.push('مشروع عليه وحدات كتير متاحة'); }
            if (u.area && u.area >= 90 && u.area <= 180) { score += 20; why.push('مساحة مطلوبة (' + nf(u.area) + ' م²)'); }
            u.score = score;
            u.why = why;
            list.push(u);
        }
        list.sort(function (x, y) { return y.score - x.score || (x.price || 0) - (y.price || 0); });
        var fawri = [], qarib = [], perProject = {}, out = [];
        for (i = 0; i < list.length; i++) {
            if ((list[i].deliveryStatus || '').indexOf('فوري') >= 0) fawri.push(list[i]);
            else qarib.push(list[i]);
        }
        out = out.concat(fawri);
        var added = 0;
        for (i = 0; i < qarib.length && added < 150; i++) {
            var c2 = perProject[qarib[i].project] || 0;
            if (c2 >= 3) continue;
            perProject[qarib[i].project] = c2 + 1;
            out.push(qarib[i]);
            added++;
        }
        CURATED = out;
    }

    function filterUnits(pool) {
        var pb = null, ab = null, i;
        for (i = 0; i < PRICE_BUCKETS.length; i++) if (PRICE_BUCKETS[i].value === state.price) pb = PRICE_BUCKETS[i];
        for (i = 0; i < AREA_BUCKETS.length; i++) if (AREA_BUCKETS[i].value === state.area) ab = AREA_BUCKETS[i];
        var needle = norm(state.search), list = [];
        for (i = 0; i < pool.length; i++) {
            var u = pool[i];
            if (state.city !== 'all' && regionLabel(u.region) !== state.city) continue;
            if (state.project !== 'all' && u.project !== state.project) continue;
            if (state.type !== 'all' && u.type !== state.type) continue;
            if (state.unitType !== 'all' && u.unitType !== state.unitType) continue;
            if (state.deliveryStatus !== 'all' && u.deliveryStatus !== state.deliveryStatus) continue;
            if (pb && u.price != null && (u.price < pb.min || u.price >= pb.max)) continue;
            if (ab && u.area != null && (u.area < ab.min || u.area >= ab.max)) continue;
            if (needle) {
                var hay = norm(u.code + ' ' + u.project + ' ' + u.developer + ' ' + u.region);
                if (hay.indexOf(needle) < 0) continue;
            }
            list.push(u);
        }
        return list;
    }

    function filtered() {
        var list = filterUnits(visibleUnits());
        list.sort(function (a, b) {
            if (state.sort === 'pa') return (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price);
            if (state.sort === 'pd') return (b.price == null ? -1 : b.price) - (a.price == null ? -1 : a.price);
            if (state.sort === 'aa') return (a.area == null ? Infinity : a.area) - (b.area == null ? Infinity : b.area);
            return (b.area == null ? -1 : b.area) - (a.area == null ? -1 : a.area);
        });
        return list;
    }

    function countBy(fn) {
        var map = {}, i, k, pool = visibleUnits();
        for (i = 0; i < pool.length; i++) { k = fn(pool[i]); map[k] = (map[k] || 0) + 1; }
        return map;
    }

    // ===== المناطق: كل منطقة لوحدها بالترتيب المطلوب =====
    var REGION_ORDER = ['العاصمة الإدارية', 'التجمع الخامس', 'الشروق', 'المستقبل', 'الشيخ زايد', '٦ أكتوبر', 'نيو زايد', 'العلمين', 'السخنة', 'الساحل الشمالي'];

    function regionRank(label) {
        for (var i = 0; i < REGION_ORDER.length; i++) if (REGION_ORDER[i] === label) return i;
        return REGION_ORDER.length;
    }

    function sortRegions(names) {
        var a = names.slice();
        a.sort(function (x, y) { return regionRank(x) - regionRank(y); });
        return a;
    }

    var REGION_OUT = /مدينتي|العبور|بدر/;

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

    function regionCounts() {
        var vis = visibleUnits(), map = {}, names = [], i;
        for (i = 0; i < vis.length; i++) {
            var lab = regionLabel(vis[i].region);
            map[lab] = (map[lab] || 0) + 1;
        }
        for (var k in map) if (map.hasOwnProperty(k)) names.push(k);
        return { map: map, names: sortRegions(names) };
    }

    function renderRegionSheet() {
        var rc = regionCounts(), html = '', j;
        for (j = 0; j < rc.names.length; j++) {
            html += '<button type="button" class="region-item' + (rc.names[j] === state.city ? ' is-on' : '') + '" data-city="' + esc(rc.names[j]) + '"><span>' + esc(rc.names[j]) + '</span><b>' + rc.map[rc.names[j]] + '</b></button>';
        }
        document.getElementById('regionList').innerHTML = html;
    }

    // ===== شيبس المناطق: ٣ صفوف ثابتة بترتيب العميل =====
    var CHIP_ROWS = [
        ['العاصمة الإدارية', 'المستقبل'],
        ['التجمع الخامس', 'العلمين', 'الساحل الشمالي']
    ];

    function chipsHtml(vis, regions) {
        var listed = {}, extra = [], k, i, j, row, inner, html = '';
        for (i = 0; i < CHIP_ROWS.length; i++) {
            for (j = 0; j < CHIP_ROWS[i].length; j++) listed[CHIP_ROWS[i][j]] = 1;
        }
        for (k in regions) {
            if (regions.hasOwnProperty(k) && regions[k] && !listed[k]) extra.push(k);
        }
        extra = sortRegions(extra);
        for (i = 0; i < CHIP_ROWS.length; i++) {
            inner = '';
            if (i === 0) {
                inner += '<button type="button" class="chip' + (state.city === 'all' ? ' chip-on' : '') + '" data-city="all">كل الوحدات <b>' + vis.length + '</b></button>';
            }
            row = CHIP_ROWS[i].slice();
            if (i === CHIP_ROWS.length - 1) row = row.concat(extra);
            for (j = 0; j < row.length; j++) {
                if (!regions[row[j]]) continue;
                inner += '<button type="button" class="chip' + (row[j] === state.city ? ' chip-on' : '') + '" data-city="' + esc(row[j]) + '">' + esc(row[j]) + ' <b>' + regions[row[j]] + '</b></button>';
            }
            if (inner) html += '<div class="chip-row">' + inner + '</div>';
        }
        return html;
    }

    function renderHero() {
        var vis = visibleUnits();
        var regions = {}, projects = {}, i3;
        for (i3 = 0; i3 < vis.length; i3++) {
            var rl = regionLabel(vis[i3].region);
            regions[rl] = (regions[rl] || 0) + 1;
            projects[vis[i3].project] = (projects[vis[i3].project] || 0) + 1;
        }
        var projectCount = 0, k;
        for (k in projects) if (projects.hasOwnProperty(k)) projectCount++;

        document.getElementById('chips').innerHTML = chipsHtml(vis, regions);
        var npLink = document.getElementById('npLink');
        if (npLink) {
            var npn = noPhotoUnits().length;
            if (npn) npLink.innerHTML = 'وحدات من غير صور للمشروع (' + npn + ')';
        }
        renderRegionSheet();

        var latest = '';
        for (var u = 0; u < UNITS.length; u++) if (UNITS[u].updated > latest) latest = UNITS[u].updated;
        var readyEl = document.getElementById('heroReady');
        var st = {}, readyCount = 0, soonCount = 0, otherCount = 0, key, pool2 = vis, i4;
        for (i4 = 0; i4 < pool2.length; i4++) {
            var sk = pool2[i4].deliveryStatus || '';
            st[sk] = (st[sk] || 0) + 1;
        }
        for (key in st) if (st.hasOwnProperty(key)) {
            if (key.indexOf('فوري') >= 0) readyCount += st[key];
            else if (key) soonCount += st[key];
            else otherCount += st[key];
        }
        if (readyEl) {
            if (!soonCount) readyEl.innerHTML = 'كل الوحدات استلام فوري';
            else readyEl.innerHTML = (readyCount ? readyCount + ' وحدة استلام فوري · ' : '') + soonCount + ' وحدة قريب الاستلام';
        }

        var shownCount = vis.length;
        document.getElementById('stats').innerHTML = '<span>' + shownCount + ' وحدة مختارة</span><span>' + projectCount + ' مشروع</span>' + (latest ? '<span>آخر تحديث ' + esc(fmtDate(latest)) + '</span>' : '');
        var fawriCount = 0, fi;
        for (fi = 0; fi < vis.length; fi++) if ((vis[fi].deliveryStatus || '').indexOf('فوري') >= 0) fawriCount++;
        var sc = document.getElementById('statCards');
        if (sc) {
            sc.innerHTML = '<div class="stat-card"><b>' + shownCount + '</b><span>وحدة مختارة</span></div>' +
                '<div class="stat-card"><b>' + projectCount + '</b><span>مشروع متاح</span></div>' +
                '<div class="stat-card"><b>' + fawriCount + '</b><span>استلام فوري</span></div>';
        }
        document.getElementById('projCount').textContent = projectCount + ' مشروع';
        document.getElementById('unitCount').textContent = vis.length + ' وحدة';
    }

    function renderRail() {
        var seen = {}, names = [], i;
        var vis = visibleUnits();
        for (i = 0; i < vis.length; i++) { if (!seen[vis[i].project]) { seen[vis[i].project] = 1; names.push(vis[i].project); } }
        // اللي ليه صور الأول في الريل كمان
        var withPh = [], noPh = [];
        for (i = 0; i < names.length; i++) (hasPhotos(names[i]) ? withPh : noPh).push(names[i]);
        names = withPh.concat(noPh);
        var html = '';
        for (i = 0; i < names.length; i++) {
            var name = names[i], count = 0, min = null, dev = '', reg = '';
            for (var j = 0; j < vis.length; j++) {
                if (vis[j].project !== name) continue;
                count++;
                dev = dev || vis[j].developer;
                reg = reg || regionLabel(vis[j].region);
                if (vis[j].price != null && (min == null || vis[j].price < min)) min = vis[j].price;
            }
            html += '<article class="proj">' + galleryHtml(photosOf(name), name, false, reg) +
                '<div class="proj-body"><h3>' + esc(name) + '</h3><p class="proj-dev">' + esc(dev || 'غير مذكور') + '</p>' +
                '<div class="proj-foot"><span class="proj-count">' + count + ' وحدة</span>' +
                (min != null ? '<span class="proj-from">تبدأ من <strong>' + nf(min) + ' ج.م</strong></span>' : '') + '</div>' +
                '<button type="button" class="chip" data-project="' + esc(name) + '">شوف وحدات المشروع</button></div></article>';
        }
        document.getElementById('rail').innerHTML = html;
    }

    function pill(label, key, options, current) {
        var html = '<label class="pill"><span>' + esc(label) + '</span><select data-key="' + key + '">';
        for (var i = 0; i < options.length; i++) {
            html += '<option value="' + esc(options[i].value) + '"' + (options[i].value === current ? ' selected' : '') + '>' + esc(options[i].label) + '</option>';
        }
        return html + '</select></label>';
    }

    function renderFilters() {
        var types = countBy(function (u) { return u.type; });
        var typeOptions = [{ value: 'all', label: 'كل الأنواع' }];
        for (var t in types) if (types.hasOwnProperty(t)) typeOptions.push({ value: t, label: t });

        var projects = countBy(function (u) { return u.project; });
        var projectOptions = [{ value: 'all', label: 'كل المشاريع' }];
        for (var p in projects) if (projects.hasOwnProperty(p)) projectOptions.push({ value: p, label: p });

        var unitTypes = countBy(function (u) { return u.unitType || ''; });
        var unitTypeOptions = [{ value: 'all', label: 'كل أنواع الوحدات' }];
        for (var ut in unitTypes) if (unitTypes.hasOwnProperty(ut) && ut) unitTypeOptions.push({ value: ut, label: ut });

        var statuses = countBy(function (u) { return u.deliveryStatus || ''; });
        var statusOptions = [{ value: 'all', label: 'كل حالات التسليم' }];
        for (var st in statuses) if (statuses.hasOwnProperty(st) && st) statusOptions.push({ value: st, label: st });

        var rcF = regionCounts(), regCount = rcF.map, regNames = rcF.names, ri;
        var regionHtml = '<label class="pill"><span>المنطقة</span><select data-key="city">';
        regionHtml += '<option value="all"' + (state.city === 'all' ? ' selected' : '') + '>كل المناطق</option>';
        for (ri = 0; ri < regNames.length; ri++) {
            regionHtml += '<option value="' + esc(regNames[ri]) + '"' + (regNames[ri] === state.city ? ' selected' : '') + '>' + esc(regNames[ri]) + ' (' + regCount[regNames[ri]] + ')</option>';
        }
        regionHtml += '</select></label>';
        var html = regionHtml + pill('المشروع', 'project', projectOptions, state.project) +
            (unitTypeOptions.length > 1 ? pill('نوع الوحدة', 'unitType', unitTypeOptions, state.unitType) : pill('النوع', 'type', typeOptions, state.type)) +
            (statusOptions.length > 1 ? pill('حالة التسليم', 'deliveryStatus', statusOptions, state.deliveryStatus) : '') +
            pill('المساحة', 'area', AREA_BUCKETS, state.area) +
            pill('السعر', 'price', PRICE_BUCKETS, state.price) +
            pill('الترتيب', 'sort', [
                { value: 'pa', label: 'الأرخص أولاً' },
                { value: 'pd', label: 'الأغلى أولاً' },
                { value: 'aa', label: 'الأصغر مساحة' },
                { value: 'ad', label: 'الأكبر مساحة' }
            ], state.sort);
        document.getElementById('filters').innerHTML = html;
        var active = 0;
        for (var key2 in state) {
            if (!state.hasOwnProperty(key2) || key2 === 'limit' || key2 === 'search' || key2 === 'sort') continue;
            if (state[key2] && state[key2] !== 'all') active++;
        }
        var fc = document.getElementById('filterCount');
        if (fc) fc.innerHTML = active ? '(' + active + ')' : '';
    }

    // ===== كارت واحد لكل مشروع =====
    var PROJECT_PAGE = 8;

    function groupByProject(units) {
        var map = {}, out = [], i, u, p;
        for (i = 0; i < units.length; i++) {
            u = units[i];
            p = map[u.project];
            if (!p) { p = map[u.project] = { name: u.project, region: u.region, developer: u.developer, units: [], fawri: 0, score: 0 }; out.push(p); }
            p.units.push(u);
            if ((u.deliveryStatus || '').indexOf('فوري') >= 0) p.fawri++;
            if (u.score && u.score > p.score) p.score = u.score;
        }
        for (i = 0; i < out.length; i++) {
            p = out[i];
            p.minPrice = null; p.minArea = null; p.maxArea = null;
            for (var j = 0; j < p.units.length; j++) {
                var x = p.units[j];
                if (x.price != null && (p.minPrice == null || x.price < p.minPrice)) p.minPrice = x.price;
                if (x.area != null) {
                    if (p.minArea == null || x.area < p.minArea) p.minArea = x.area;
                    if (p.maxArea == null || x.area > p.maxArea) p.maxArea = x.area;
                }
            }
            p.count = p.units.length;
        }
        return out;
    }

    function areaRange(p) {
        if (p.minArea == null) return 'المساحات غير مذكورة';
        if (p.maxArea == null || Math.round(p.maxArea) === Math.round(p.minArea)) return nf(p.minArea) + ' م²';
        return nf(p.minArea) + ' لـ ' + nf(p.maxArea) + ' م²';
    }

    function projectWa(name) {
        return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent('عايز أعرف تفاصيل وحدات مشروع ' + name);
    }

    function projectCardHtml(p) {
        var badge = p.fawri ? '<span class="badge badge-now">فوري · ' + p.fawri + ' وحدة</span>' : '<span class="badge">قريب الاستلام</span>';
        return '<article class="card card-project" data-project="' + esc(p.name) + '">' +
            '<div class="card-media">' + galleryHtml(photosOf(p.name), p.name, false, regionLabel(p.region)) + badge + '</div>' +
            '<div class="card-body">' +
            '<div class="card-head"><h3>' + esc(p.name) + '</h3><span class="card-region">' + esc(p.region || '') + '</span></div>' +
            '<div class="card-price"><span><span class="from">يبدأ من</span><strong>' + money(p.minPrice) + '</strong></span></div>' +
            '<div class="card-meta"><span>' + areaRange(p) + '</span><span class="dot-sep">·</span><span>' + p.count + ' وحدة متاحة</span></div>' +
            '<div class="card-actions"><button type="button" class="btn btn-secondary btn-compact" data-project-open="' + esc(p.name) + '">وحدات المشروع</button></div>' +
            '</div></article>';
    }

    function renderGrid(keepLimit) {
        var cur = filtered(), all = filterUnits(visibleUnits()), byName = {}, i;
        for (i = 0; i < all.length; i++) {
            if (!byName[all[i].project]) byName[all[i].project] = [];
            byName[all[i].project].push(all[i]);
        }
        var base = groupByProject(cur), out = [], p;
        for (i = 0; i < base.length; i++) {
            p = base[i];
            if (byName[p.name] && byName[p.name].length) {
                var merged = groupByProject(byName[p.name])[0];
                merged.fawri = p.fawri;
                merged.score = p.score;
                out.push(merged);
            } else {
                out.push(p);
            }
        }
        // المشروعات اللي ليها صور الأول، واللي من غير صور في آخر القايمة
        var photoP = [], plainP = [];
        for (i = 0; i < out.length; i++) {
            if (hasPhotos(out[i].name)) photoP.push(out[i]); else plainP.push(out[i]);
        }
        var order = function (a, b) {
            if ((b.fawri > 0) !== (a.fawri > 0)) return b.fawri > 0 ? 1 : -1;
            return b.score - a.score || (a.minPrice == null ? Infinity : a.minPrice) - (b.minPrice == null ? Infinity : b.minPrice);
        };
        photoP.sort(order);
        plainP.sort(order);
        if (!keepLimit) state.limit = PROJECT_PAGE;
        var shown = Math.min(out.length, Math.max(state.limit || PROJECT_PAGE, photoP.length + PROJECT_PAGE));
        var nowList = [], soonList = [], nowUnits = 0, soonUnits = 0;
        for (i = 0; i < photoP.length; i++) {
            if (photoP[i].fawri > 0) { nowList.push(photoP[i]); nowUnits += photoP[i].count; }
            else { soonList.push(photoP[i]); soonUnits += photoP[i].count; }
        }
        var plainUnits = 0;
        for (i = 0; i < plainP.length; i++) plainUnits += plainP[i].count;
        var html = '', taken = 0;
        if (nowList.length) {
            html += '<div class="grid-head"><h3>استلام فوري</h3><span>' + nowList.length + ' مشروع · ' + nowUnits + ' وحدة</span></div>';
            for (i = 0; i < nowList.length && taken < shown; i++, taken++) html += projectCardHtml(nowList[i]);
        }
        if (soonList.length && taken < shown) {
            html += '<div class="grid-head"><h3>قريب الاستلام</h3><span>' + soonList.length + ' مشروع · ' + soonUnits + ' وحدة</span></div>';
            for (i = 0; i < soonList.length && taken < shown; i++, taken++) html += projectCardHtml(soonList[i]);
        }
        if (plainP.length && taken < shown) {
            html += '<div class="grid-head grid-head-plain"><h3>من غير صور للمشروع</h3><span>' + plainP.length + ' مشروع · ' + plainUnits + ' وحدة</span></div>';
            html += '<p class="grid-note">المشروعات دي مفيش ليها صور كتالوج، فمكان الصورة فاضي — الوحدات والأسعار زي ما هي.</p>';
            for (i = 0; i < plainP.length && taken < shown; i++, taken++) html += projectCardHtml(plainP[i]);
        }
        var more = '';
        if (out.length > shown) {
            more = '<div class="more-wrap"><button type="button" class="btn btn-secondary" id="moreBtn">شوف ' + Math.min(PROJECT_PAGE, out.length - shown) + ' مشروع كمان (' + (out.length - shown) + ' فاضلة)</button></div>';
        }
        document.getElementById('grid').innerHTML = html + more;
        document.getElementById('empty').style.display = out.length ? 'none' : 'block';
        var uc = document.getElementById('unitCount');
        if (uc) uc.innerHTML = out.length + ' مشروع · ' + (nowUnits + soonUnits + plainUnits) + ' وحدة';
        var mb = document.getElementById('moreBtn');
        if (mb) mb.onclick = function () { state.limit = (state.limit || PROJECT_PAGE) + PROJECT_PAGE; renderGrid(true); };
    }

    // ===== شير الوحدة والمقارنة =====
    var CMP = [];
    var CMP_MAX = 3;
    var cmpFrom = 'main';
    var toastTimer = null;

    function toast(msg) {
        var el = document.getElementById('toast');
        if (!el) return;
        el.innerHTML = msg;
        el.className = 'toast toast-on';
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.className = 'toast'; }, 2800);
    }

    function unitUrl(code) {
        var loc = window.location;
        return loc.protocol + '//' + loc.host + loc.pathname + '?unit=' + encodeURIComponent(code);
    }

    function findUnit(code) {
        for (var i = 0; i < UNITS.length; i++) if (UNITS[i].code === code) return UNITS[i];
        return null;
    }

    function copyText(txt) {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ta.setSelectionRange(0, txt.length); } catch (e1) {}
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        document.body.removeChild(ta);
        return ok;
    }

    function linkToast(url) {
        var el = document.getElementById('toast');
        if (!el) return;
        el.innerHTML = 'لينك الوحدة جاهز — اضغط عليه وانسخه:<br><input class="toast-link" readonly value="' + esc(url) + '" />';
        el.className = 'toast toast-on toast-tap';
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.className = 'toast'; }, 12000);
        var inp = el.querySelector('.toast-link');
        if (inp) {
            inp.onclick = function () { try { this.select(); } catch (e) {} };
            try { inp.select(); } catch (e2) {}
        }
    }

    function shareUnit(code) {
        var u = findUnit(code);
        if (!u) return;
        var url = unitUrl(code);
        var title = (u.project || '') + ' — ' + code;
        if (navigator.share) {
            var pr = null;
            try { pr = navigator.share({ title: title, text: title, url: url }); } catch (e3) { pr = null; }
            if (pr) {
                if (pr['catch']) pr['catch'](function () {});
                return;
            }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () {
                toast('اتنسخ لينك الوحدة — ابعته لأي حد');
            }, function () {
                if (copyText(url)) toast('اتنسخ لينك الوحدة — ابعته لأي حد');
                else linkToast(url);
            });
            return;
        }
        if (copyText(url)) toast('اتنسخ لينك الوحدة — ابعته لأي حد');
        else linkToast(url);
    }

    function inCmp(code) {
        for (var i = 0; i < CMP.length; i++) if (CMP[i] === code) return true;
        return false;
    }

    function cmpToggle(code) {
        var i;
        for (i = 0; i < CMP.length; i++) {
            if (CMP[i] === code) {
                CMP.splice(i, 1);
                syncCmp();
                return;
            }
        }
        if (CMP.length >= CMP_MAX) {
            toast('المقارنة بتاخد ' + CMP_MAX + ' وحدات بالكتير — امسح وحدة الأول');
            return;
        }
        CMP.push(code);
        syncCmp();
    }

    function syncCmp() {
        var btns = document.querySelectorAll('[data-cmp]'), i, on;
        for (i = 0; i < btns.length; i++) {
            on = inCmp(btns[i].getAttribute('data-cmp'));
            btns[i].className = 'btn btn-compact ' + (on ? 'btn-primary' : 'btn-secondary');
            btns[i].innerHTML = on ? 'اتضافت' : 'قارن';
        }
        var bar = document.getElementById('cmpBar');
        if (!bar) return;
        if (!CMP.length) {
            bar.style.display = 'none';
            return;
        }
        bar.style.display = 'flex';
        var num = document.getElementById('cmpNum');
        if (num) num.innerHTML = CMP.length;
    }

    function cmpValue(u, key) {
        if (key === 'project') return u.project ? esc(u.project) : '';
        if (key === 'region') return regionLabel(u.region) ? esc(regionLabel(u.region)) : '';
        if (key === 'area') return u.area ? nf(u.area) + ' م²' : '';
        if (key === 'price') return u.price != null ? money(u.price) : '';
        if (key === 'ppm') return ppm(u) ? nf(Math.round(ppm(u))) + ' ج.م' : '';
        if (key === 'yield') { var y = unitYield(u); return y ? y.toFixed(1) + '%' : ''; }
        if (key === 'delivery') return esc(u.deliveryStatus || u.delivery || '');
        return '';
    }

    function showCompare() {
        var units = [], i, u, page = document.getElementById('cmpPage');
        for (i = 0; i < CMP.length; i++) {
            u = findUnit(CMP[i]);
            if (u) units.push(u);
        }
        if (units.length < 2) {
            toast('اختار وحدة تانية على الأقل عشان تقارن');
            return;
        }
        var keys = ['project', 'region', 'area', 'price', 'ppm', 'yield', 'delivery'];
        var labels = { project: 'المشروع', region: 'المنطقة', area: 'المساحة', price: 'السعر (يبدأ من)', ppm: 'سعر المتر', yield: 'العائد التقديري', delivery: 'الاستلام' };
        var head = '<tr><th class="cmp-corner"></th>', j, cells, any;
        for (i = 0; i < units.length; i++) head += '<th><bdi>' + esc(units[i].code) + '</bdi></th>';
        head += '</tr>';
        var body = '';
        for (j = 0; j < keys.length; j++) {
            cells = '';
            any = false;
            for (i = 0; i < units.length; i++) {
                var v = cmpValue(units[i], keys[j]);
                if (v) any = true;
                cells += '<td>' + (v || '—') + '</td>';
            }
            if (!any) continue;
            body += '<tr><th>' + labels[keys[j]] + '</th>' + cells + '</tr>';
        }
        var foot = '<tr><th></th>';
        for (i = 0; i < units.length; i++) foot += '<td><button type="button" class="btn btn-secondary btn-compact" data-open="' + esc(units[i].code) + '">افتح الوحدة</button></td>';
        foot += '</tr>';

        cmpFrom = (document.getElementById('unitPage').style.display === 'block') ? 'unit' : 'main';
        page.innerHTML = '<div class="page"><div class="unit-page">' +
            '<div class="unit-bar"><button type="button" class="back" id="cmpBack">رجوع للوحدات</button><span class="unit-bar-code">مقارنة ' + units.length + ' وحدة</span></div>' +
            '<div class="sheet-body"><h2>مقارنة الوحدات</h2>' +
            '<p class="sheet-dev">المقارنة على السعر المعروض «يبدأ من» والعائد التقديري، وبتتأكد مع المستشار قبل الحجز.</p>' +
            '<div class="cmp-wrap"><table class="cmp-table"><thead>' + head + '</thead><tbody>' + body + foot + '</tbody></table></div>' +
            '</div></div></div>';
        page.style.display = 'block';
        document.getElementById('mainWrap').style.display = 'none';
        document.getElementById('unitPage').style.display = 'none';
        window.scrollTo(0, 0);
        document.getElementById('cmpBack').onclick = function () {
            page.style.display = 'none';
            page.innerHTML = '';
            var up = document.getElementById('unitPage');
            if (cmpFrom === 'unit' && up && up.innerHTML) up.style.display = 'block';
            else document.getElementById('mainWrap').style.display = '';
            window.scrollTo(0, 0);
        };
        page.onclick = function (e) {
            var t = e.target;
            while (t && t !== page && !t.getAttribute('data-open')) t = t.parentNode;
            if (!t || t === page) return;
            page.style.display = 'none';
            page.innerHTML = '';
            showUnit(t.getAttribute('data-open'));
        };
    }

    function projectUnitRow(u) {
        return '<div class="urow">' +
            '<div class="urow-main"><bdi class="urow-code">' + esc(u.code) + '</bdi>' +
            '<div class="urow-spec">' + (u.area ? nf(u.area) + ' م²' : 'المساحة غير مذكورة') + ' · ' + esc(u.deliveryStatus || u.delivery || 'غير مذكور') + '</div></div>' +
            '<div class="urow-price"><span class="from">يبدأ من</span><strong>' + money(u.price) + '</strong></div>' +
            '<div class="urow-actions">' +
            '<button type="button" class="btn btn-secondary btn-compact" data-unit="' + esc(u.code) + '">التفاصيل</button>' +
            '<button type="button" class="btn btn-secondary btn-compact" data-share="' + esc(u.code) + '">شير الوحدة</button>' +
            '<button type="button" class="btn btn-compact ' + (inCmp(u.code) ? 'btn-primary' : 'btn-secondary') + '" data-cmp="' + esc(u.code) + '">' + (inCmp(u.code) ? 'اتضافت ✓' : 'قارن') + '</button>' +
            '</div></div>';
    }

    function showProject(name) {
        var all = filterUnits(visibleUnits()), mine = [], i, key, seen = {}, uniq = [];
        for (i = 0; i < all.length; i++) if (all[i].project === name) mine.push(all[i]);
        if (!mine.length) return;
        mine.sort(function (a, b) { return (b.score || 0) - (a.score || 0) || (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price); });
        for (i = 0; i < mine.length; i++) {
            key = mine[i].area == null ? 'x' + i : String(Math.round(mine[i].area));
            if (seen[key]) continue;
            seen[key] = 1;
            uniq.push(mine[i]);
        }
        var p = groupByProject(mine)[0];
        var rows = '', shown = Math.min(uniq.length, 6);
        for (i = 0; i < shown; i++) rows += projectUnitRow(uniq[i]);
        var page = document.getElementById('unitPage');
        page.innerHTML = '<div class="page"><div class="unit-page">' +
            '<div class="unit-bar"><button type="button" class="back" id="backBtn">رجوع للمشروعات</button><span class="unit-bar-code">' + p.count + ' وحدة</span></div>' +
            '<div class="sheet-media">' + galleryHtml(photosOf(name), name, true, regionLabel(p.region)) + '</div>' +
            '<div class="sheet-body"><h2>' + esc(name) + '</h2>' +
            '<p class="sheet-dev">' + esc((p.developer ? p.developer + ' · ' : '') + regionLabel(p.region)) + '</p>' +
            '<div class="proj-stats"><div><b>' + p.count + '</b><span>وحدة متاحة</span></div>' +
            '<div><b>' + money(p.minPrice) + '</b><span>يبدأ من</span></div>' +
            '<div><b>' + areaRange(p) + '</b><span>المساحات</span></div></div>' +

            '<h3 class="proj-units-head">الوحدات المتاحة</h3>' +
            '<div class="cmp-bar" id="cmpBar"><span class="cmp-bar-txt">المقارنة: <b id="cmpNum">0</b> من ' + CMP_MAX + '</span>' +
            '<button type="button" class="btn btn-primary btn-compact" id="cmpGo">قارن</button>' +
            '<button type="button" class="cmp-clear" id="cmpClear">مسح</button></div>' +
            '<div class="proj-units" id="projUnits">' + rows + '</div>' +
            (uniq.length > 6 ? '<div class="more-wrap"><button type="button" class="btn btn-secondary" id="moreUnits">شوف باقي ' + (uniq.length - 6) + ' وحدة</button></div>' : '') +

            '</div></div></div>';
        page.style.display = 'block';
        document.getElementById('mainWrap').style.display = 'none';
        window.scrollTo(0, 0);
        document.getElementById('backBtn').onclick = function () {
            page.style.display = 'none';
            page.innerHTML = '';
            document.getElementById('mainWrap').style.display = '';
            if (String(window.location.hash || '').indexOf('#p=') === 0) window.location.hash = '';
            window.scrollTo(0, 0);
        };
        var roiBtn = document.getElementById('roiBtn');
        if (roiBtn) roiBtn.onclick = function () {
            openChat('احسبلي ROI لوحدة في ' + name + (p.minPrice != null ? ' بـ ' + nf(p.minPrice) + ' جنيه' : '') + ' وإيجارها المتوقع في الشهر');
        };
        var mu = document.getElementById('moreUnits');
        if (mu) mu.onclick = function () {
            var box = document.getElementById('projUnits'), html = '', k;
            for (k = 6; k < uniq.length; k++) html += projectUnitRow(uniq[k]);
            box.innerHTML = html;
            mu.parentNode.style.display = 'none';
            syncCmp();
        };
        var cg = document.getElementById('cmpGo');
        if (cg) cg.onclick = showCompare;
        var cc = document.getElementById('cmpClear');
        if (cc) cc.onclick = function () { CMP.length = 0; syncCmp(); };
        syncCmp();
        page.onclick = function (e) {
            var t = e.target;
            while (t && t !== page && !t.getAttribute('data-unit') && !t.getAttribute('data-share') && !t.getAttribute('data-cmp')) t = t.parentNode;
            if (!t || t === page) return;
            var code = t.getAttribute('data-share') || t.getAttribute('data-cmp') || t.getAttribute('data-unit');
            if (t.getAttribute('data-share')) { shareUnit(code); return; }
            if (t.getAttribute('data-cmp')) { cmpToggle(code); return; }
            showUnit(code);
        };
    }

    function showUnit(code) {
        var u = null, i;
        for (i = 0; i < UNITS.length; i++) if (UNITS[i].code === code) u = UNITS[i];
        if (!u) return;
        var page = document.getElementById('unitPage');
        var sub = [], specs = [
            ['المساحة', u.area ? nf(u.area) + ' متر' : ''],
            ['النوع', u.type ? esc(u.type) : ''],
            ['كود الوحدة', '<bdi>' + esc(u.code) + '</bdi>'],
            ['نوع الوحدة', u.unitType ? esc(u.unitType) : ''],
            ['حالة التسليم', u.deliveryStatus ? esc(u.deliveryStatus) : ''],
            ['التسليم المتوقع', u.expected ? esc(u.expected) : ''],
            ['آخر تحديث', u.updated ? esc(fmtDate(u.updated)) : '']
        ], specHtml = '', j;
        if (u.developer) sub.push(esc(u.developer));
        if (regionLabel(u.region)) sub.push(esc(regionLabel(u.region)));
        for (j = 0; j < specs.length; j++) {
            if (specs[j][1]) specHtml += '<div><dt>' + specs[j][0] + '</dt><dd>' + specs[j][1] + '</dd></div>';
        }
        var rr = rentInfo(u), defRent = (rr && u.area) ? Math.round(rr.lo * u.area / 100) * 100 : 0, roiHtml = '';
        if (u.price != null) {
            roiHtml = '<div class="roi-box"><h3>العائد الإيجاري التقديري</h3>' +
                '<p class="roi-note">' + (rr
                    ? 'تقدير على أساس إيجار ' + nf(rr.lo) + '–' + nf(rr.hi) + ' ج.م للمتر في الشهر في المنطقة — مش عرض إيجار مؤكد.'
                    : 'مفيش بيانات إيجار سنوي موثوقة للمنطقة دي — اكتب الإيجار المتوقع في الشهر.') + '</p>' +
                '<div class="roi-input"><label for="rentIn">الإيجار الشهري المفترض</label><input id="rentIn" type="number" inputmode="numeric" step="500" value="' + (defRent || '') + '" placeholder="جنيه/شهر" /></div>' +
                '<div class="roi-out" id="roiOut">—</div></div>';
        }
        var priceHtml = u.price == null ? '' :
            '<div class="sheet-price"><span class="from">تبدأ من</span><strong>' + money(u.price) + '</strong>' +
            (u.area ? '<span class="sheet-area">' + nf(u.area) + ' م²</span>' : '') + '</div>';
        page.innerHTML = '<div class="page"><div class="unit-page">' +
            '<div class="unit-bar"><button type="button" class="back" id="backBtn">رجوع للوحدات</button><span class="unit-bar-code"><bdi>' + esc(u.code) + '</bdi></span></div>' +
            '<div class="sheet-media">' + galleryHtml(photosOf(u.project), u.project, true, regionLabel(u.region)) + '</div>' +
            '<div class="sheet-body"><h2>' + esc(u.project) + '</h2>' +
            (sub.length ? '<p class="sheet-dev">' + sub.join(' · ') + '</p>' : '') +
            priceHtml +
            '<div class="sheet-cta sheet-cta-top"><button type="button" class="btn btn-secondary" data-pdf="1">تحميل PDF</button></div>' +
            '<dl class="specs">' + specHtml + '</dl>' +
            roiHtml +
            (u.price == null ? '' : '<p class="sheet-note">السعر المعروض هو أقل سعر متاح لنوع الوحدة ده، وبيتأكد مع المستشار قبل الحجز.</p>') +
            '</div></div></div>';
        page.style.display = 'block';
        document.getElementById('mainWrap').style.display = 'none';
        window.scrollTo(0, 0);
        document.getElementById('backBtn').onclick = function () {
            page.style.display = 'none';
            page.innerHTML = '';
            document.getElementById('mainWrap').style.display = '';
            window.scrollTo(0, 0);
        };
        page.onclick = function (e) {
            var t = e.target;
            while (t && t !== page && !t.getAttribute('data-pdf')) t = t.parentNode;
            if (!t || t === page) return;
            unitPdf(u);
        };
        var rin = document.getElementById('rentIn');
        if (rin) {
            var upd = function () {
                var v = parseFloat(String(rin.value).replace(/[^\d.]/g, ''));
                var out = document.getElementById('roiOut');
                if (!out) return;
                if (!v || !u.price) { out.innerHTML = '<span>اكتب الإيجار الشهري فوق وأنا أحسب العائد.</span>'; return; }
                var g = v * 12 / u.price * 100;
                out.innerHTML = 'العائد الإجمالي <b>' + g.toFixed(1) + '%</b><span class="dot-sep">·</span>صافي بعد 8% مصاريف <b>' + (g * 0.92).toFixed(1) + '%</b>';
            };
            rin.oninput = upd;
            upd();
        }
    }

    function unitPdf(u) {
        if (!window.KWPDF) return;
        window.KWPDF.print(window.KWPDF.unit({
            code: u.code, project: u.project, developer: u.developer,
            region: regionLabel(u.region), area: u.area, price: u.price,
            type: u.type, unitType: u.unitType, deliveryStatus: u.deliveryStatus,
            expected: u.expected, updated: u.updated,
            photos: photosOf(u.project).slice(0, 2)
        }), u.code);
    }

    function listPdf() {
        if (!window.KWPDF) return;
        var all = filtered(), items = [], i, label = 'كل الوحدات';
        if (state.city !== 'all') label = state.city;
        if (state.project !== 'all') label = state.project;
        if (state.search) label = 'نتيجة البحث: ' + state.search;
        for (i = 0; i < all.length && i < 120; i++) {
            items.push({
                code: all[i].code, project: all[i].project, region: regionLabel(all[i].region),
                area: all[i].area, price: all[i].price,
                deliveryStatus: all[i].deliveryStatus || all[i].delivery
            });
        }
        window.KWPDF.print(window.KWPDF.list(items, { filter: label }), 'KW-IMPACT-قايمة-الوحدات');
    }

    function bind() {
        var rc = document.getElementById('reelClose');
        if (rc) rc.onclick = closeReel;
        var rm = document.getElementById('reelModal');
        if (rm) rm.onclick = function (e) { if (e.target === rm) closeReel(); };

        document.getElementById('q').oninput = function () { state.search = this.value; renderGrid(); };

        var rs = document.getElementById('regionSearch');
        if (rs) rs.oninput = function () {
            var needle = norm(this.value), items = document.querySelectorAll('#regionList .region-item'), i;
            for (i = 0; i < items.length; i++) {
                items[i].style.display = (!needle || norm(items[i].innerText).indexOf(needle) >= 0) ? 'flex' : 'none';
            }
        };
        var rl = document.getElementById('regionList');
        if (rl) rl.onclick = function (e) {
            var t = e.target;
            while (t && t !== this && !t.getAttribute('data-city')) t = t.parentNode;
            if (!t || t === this) return;
            state.city = t.getAttribute('data-city');
            document.getElementById('regionSheet').style.display = 'none';
            renderHero(); renderGrid();
            document.getElementById('unitsSec').scrollIntoView(true);
        };

        var of = document.getElementById('openFilters');
        if (of) of.onclick = function () {
            var fs = document.getElementById('filterSheet');
            fs.style.display = 'block';
            document.body.classList.add('sheet-open');
        };
        var cf = document.getElementById('closeFilters');
        if (cf) cf.onclick = function () {
            document.getElementById('filterSheet').style.display = 'none';
            document.body.classList.remove('sheet-open');
        };
        document.getElementById('chips').onclick = function (e) {
            var t = e.target;
            while (t && t !== this && !t.getAttribute('data-city')) t = t.parentNode;
            if (!t || t === this) return;
            state.city = t.getAttribute('data-city');
            renderHero(); renderGrid();
        };
        document.getElementById('rail').onclick = function (e) {
            var t = e.target;
            while (t && t !== this && !t.getAttribute('data-project')) t = t.parentNode;
            if (!t || t === this) return;
            state.project = t.getAttribute('data-project');
            renderFilters(); renderGrid();
            document.getElementById('unitsSec').scrollIntoView(true);
        };
        document.getElementById('filters').onchange = function (e) {
            var key = e.target.getAttribute('data-key');
            if (!key) return;
            state[key] = e.target.value;
            renderGrid();
        };
        document.getElementById('grid').onclick = function (e) {
            var t = e.target;
            while (t && t !== this && !t.getAttribute('data-project') && !t.getAttribute('data-project-open')) t = t.parentNode;
            if (!t || t === this) return;
            showProject(t.getAttribute('data-project') || t.getAttribute('data-project-open'));
        };
        var lp = document.getElementById('listPdf');
        if (lp) lp.onclick = listPdf;
        document.getElementById('resetEmpty').onclick = function () {
            state = { search: '', city: 'all', project: 'all', type: 'all', unitType: 'all', deliveryStatus: 'all', price: 'all', area: 'all', sort: 'pa' };
            document.getElementById('q').value = '';
            renderHero(); renderFilters(); renderGrid();
        };
    }

    function showError(msg) {
        document.getElementById('stats').innerHTML = '<span>' + esc(msg) + '</span>';
        document.getElementById('grid').innerHTML = '<div class="empty"><p>' + esc(msg) + '</p></div>';
    }

    function load() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', API + '?t=' + new Date().getTime(), true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    UNITS = mapRows(parseCsv(xhr.responseText));
                    if (!UNITS.length) { showError('مفيش وحدات في الشيت دلوقتي.'); return; }
                    curate();
                    renderHero(); renderRail(); renderFilters(); renderGrid();
                    deepLink();
                } catch (err) { showError('مقدرناش نقرا بيانات الوحدات. جرّب تحدّث الصفحة.'); }
            } else {
                loadDirect();
            }
        };
        xhr.onerror = function () { loadDirect(); };
        xhr.send(null);
    }

    // لو مفيش سيرفر (زي GitHub Pages) بنجيب الشيت من جوجل على طول
    function loadDirect() {
        var url = 'https://docs.google.com/spreadsheets/d/1j0K7nmOWTy7ksXPr90FdlRFHppCK2do3XCLyboI2g_0/gviz/tq?gid=1609579058&tqx=out:csv&t=' + new Date().getTime();
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    UNITS = mapRows(parseCsv(xhr.responseText));
                    if (!UNITS.length) { showError('مفيش وحدات في الشيت دلوقتي.'); return; }
                    curate();
                    renderHero(); renderRail(); renderFilters(); renderGrid();
                    deepLink();
                } catch (err) { showError('مقدرناش نقرا بيانات الوحدات. جرّب تحدّث الصفحة.'); }
            } else {
                showError('البيانات مش راجعة دلوقتي. جرّب تحدّث الصفحة.');
            }
        };
        xhr.onerror = function () { showError('البيانات مش راجعة دلوقتي. جرّب تحدّث الصفحة.'); };
        xhr.send(null);
    }

    function deepLink() {
        var hash = String(window.location.hash || '');
        if (hash.indexOf('#p=') === 0) { showProject(decodeURIComponent(hash.slice(3))); return; }
        var want = String(window.location.search || '').match(/[?&]unit=([^&]+)/);
        if (!want) return;
        var code = decodeURIComponent(want[1]), k;
        for (k = 0; k < UNITS.length; k++) {
            if (UNITS[k].code === code || UNITS[k].code.replace(/[^0-9]/g, '') === code.replace(/[^0-9]/g, '')) { showUnit(UNITS[k].code); return; }
        }
    }


    // ===== ريلز معلومات عقارية =====
    var REELS = [];

    function reelCard(r, idx) {
        var soon = !r.video;
        var h = '<button type="button" class="reel' + (soon ? ' is-soon' : '') + '" data-i="' + idx + '">';
        h += '<span class="reel-thumb" style="' + (r.poster ? "background-image:url('" + esc(r.poster) + "')" : '') + '">';
        h += '<span class="play">' + (soon ? '…' : '&#9654;') + '</span>';
        if (r.seconds) h += '<span class="badge">' + esc(r.seconds) + ' ث</span>';
        h += '</span><span class="reel-cap">' + esc(r.title || 'ريل جديد') + '</span></button>';
        return h;
    }

    function renderReels() {
        var box = document.getElementById('reels');
        if (!box) return;
        var html = '', i;
        if (!REELS.length) {
            var sec = document.getElementById('reelsSec');
            if (sec) sec.style.display = 'none';
            return;
        }
        for (i = 0; i < REELS.length; i++) html += reelCard(REELS[i], i);
        box.innerHTML = html;
        var count = document.getElementById('reelCount');
        if (count) count.innerHTML = REELS.length + ' فيديو';
        for (i = 0; i < box.childNodes.length; i++) {
            box.childNodes[i].onclick = function () {
                var k = parseInt(this.getAttribute('data-i'), 10);
                if (k < 0 || !REELS[k]) return;
                openReel(k);
            };
        }
    }

    function openReel(k) {
        var r = REELS[k];
        var modal = document.getElementById('reelModal');
        var video = document.getElementById('reelVideo');
        document.getElementById('reelTitle').innerHTML = esc(r.title || '');
        video.src = r.video;
        if (r.poster) video.setAttribute('poster', r.poster);
        modal.style.display = 'flex';
        try { video.play(); } catch (e) { }
    }

    function closeReel() {
        var modal = document.getElementById('reelModal');
        var video = document.getElementById('reelVideo');
        modal.style.display = 'none';
        try { video.pause(); } catch (e) { }
        video.removeAttribute('src');
    }

    function loadReels() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', './reels.json?t=' + new Date().getTime(), true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    REELS = (data && data.reels) ? data.reels : [];
                } catch (e) { REELS = []; }
            }
            renderReels();
        };
        xhr.send(null);
    }


    // ===== شات فهمي =====
    var CHAT_API = 'https://script.google.com/macros/s/AKfycbzbsX4S4TT6lU8qSAELNpokmBZ2kfVYIRAtow0yaywYHGWZxZyC3VQ7JhDPhUbMDvCC/exec'; // لينك Apps Script Web App بعد النشر
    var chatStarted = false;

    // ===== خريطة المناطق: كل وحدات الموقع (بالصور واللي من غير صور) =====
    var REGION_KEYS = {
        'العاصمة الإدارية': ['العاصمة الإدارية', 'العاصمة', 'العاصمه', 'الادارية', 'الاداريه', 'نيو كابيتال'],
        'التجمع الخامس': ['التجمع الخامس', 'التجمع', 'القاهرة الجديدة', 'القاهره الجديده', 'الخامس'],
        'العلمين': ['العلمين', 'العالمين', 'العلميين'],
        'الساحل الشمالي': ['الساحل الشمالي', 'الساحل', 'الشمالي', 'راس الحكمة', 'سيدي حنيش', 'الضبعة'],
        'الشيخ زايد': ['الشيخ زايد', 'زايد'],
        '٦ أكتوبر': ['اكتوبر', 'أكتوبر', '٦ اكتوبر'],
        'نيو زايد': ['نيو زايد', 'حدائق اكتوبر'],
        'السخنة': ['السخنة', 'السخنه'],
        'المستقبل': ['المستقبل', 'مدينة المستقبل']
    };

    function regionGroups() {
        var vis = visibleUnits(), np = noPhotoUnits(), map = {}, order = [], i, u, r, g, k;
        function blank(label) { return { label: label, n: 0, np: 0, min: null, max: null, fawri: 0, projs: {}, units: [], npUnits: [] }; }
        for (i = 0; i < vis.length; i++) {
            u = vis[i];
            r = regionLabel(u.region || '') || 'غير مذكورة';
            if (!map[r]) { map[r] = blank(r); order.push(r); }
            g = map[r];
            g.n++;
            g.units.push(u);
            if (u.price != null) {
                if (g.min == null || u.price < g.min) g.min = u.price;
                if (g.max == null || u.price > g.max) g.max = u.price;
            }
            if ((u.deliveryStatus || '').indexOf('فوري') >= 0) g.fawri++;
            g.projs[u.project] = 1;
        }
        for (i = 0; i < np.length; i++) {
            u = np[i];
            r = regionLabel(u.region || '') || 'غير مذكورة';
            if (!map[r]) { map[r] = blank(r); order.push(r); }
            map[r].np++;
            map[r].npUnits.push(u);
            map[r].projs[u.project] = 1;
        }
        return { order: order, map: map };
    }

    function projCountOf(g) {
        var n = 0, k;
        for (k in g.projs) if (g.projs.hasOwnProperty(k)) n++;
        return n;
    }

    function kbCity(label) {
        if (!KB || !KB.cities) return null;
        var ln = looseNorm(label), i, j, c, al;
        for (i = 0; i < KB.cities.length; i++) {
            c = KB.cities[i];
            if (looseNorm(c.name).indexOf(ln) >= 0 || ln.indexOf(looseNorm(c.name)) >= 0) return c;
            al = c.aliases || [];
            for (j = 0; j < al.length; j++) {
                if (looseNorm(al[j]).indexOf(ln) >= 0 || ln.indexOf(looseNorm(al[j])) >= 0) return c;
            }
        }
        return null;
    }

    function regionInQuestion(q) {
        var gs = regionGroups(), t = looseNorm(q || ''), qTok = tokensOf(q || ''), i, j, r, keys, k;
        if (!t) return null;
        for (i = 0; i < gs.order.length; i++) {
            r = gs.order[i];
            if (t.indexOf(looseNorm(r)) >= 0) return r;
        }
        for (i = 0; i < gs.order.length; i++) {
            r = gs.order[i];
            keys = REGION_KEYS[r] || [];
            for (j = 0; j < keys.length; j++) {
                k = looseNorm(keys[j]);
                if (k && t.indexOf(k) >= 0) return r;
            }
        }
        for (i = 0; i < gs.order.length; i++) {
            r = gs.order[i];
            if (fuzzyHas(qTok, r)) return r;
            keys = REGION_KEYS[r] || [];
            for (j = 0; j < keys.length; j++) if (fuzzyHas(qTok, keys[j])) return r;
        }
        return null;
    }

    var REGION_FILLER = ('معلومات معلومه عن عايز عاوز اعرف عندك عندكم في فيه ايه وحدات وحده شقق شقه ' +
        'متاح المتاح متاحه لو سمحت قوللي قولي ممكن تفاصيل هو هي يعني من على يا فهمي انا حابب ' +
        'اشوف تكون اللي موجود موجوده فيها عليه كده بخصوص اكتر أكثر برضو كمان اقول قول').split(' ');

    function regionOnly(q) {
        var label = regionInQuestion(q);
        if (!label) return null;
        var toks = tokensOf(q), ln = looseNorm(label), keys = REGION_KEYS[label] || [],
            known = {}, i, j, t, kt, rest = 0;
        for (i = 0; i < REGION_FILLER.length; i++) known[REGION_FILLER[i]] = 1;
        for (i = 0; i < keys.length; i++) {
            kt = tokensOf(keys[i]);
            for (j = 0; j < kt.length; j++) known[kt[j]] = 1;
        }
        for (i = 0; i < toks.length; i++) {
            t = toks[i];
            if (known[t]) continue;
            if (ln.indexOf(t) >= 0) continue;
            rest++;
        }
        return rest === 0 ? label : null;
    }

    function arPhrase(n, one, two, few, many) {
        if (n === 2) return two;
        return n + ' ' + arCount(n, one, two, few, many);
    }

    function arCount(n, one, two, few, many) {
        if (n === 1) return one;
        if (n === 2) return two;
        if (n >= 3 && n <= 10) return few;
        return many;
    }

    function regionAnswer(label) {
        var gs = regionGroups(), g = gs.map[label], city = kbCity(label), i, u, out, list;
        if (!g) return null;
        out = '<b>' + esc(label) + '</b>';
        if (city && city.line) out += ': ' + esc(city.line);
        if (g.n > 0) {
            var pn = projCountOf(g);
            out += '<br>عندنا دلوقتي <b>' + arPhrase(g.n, 'وحدة', 'وحدتين', 'وحدات', 'وحدة') + '</b> في <b>' + arPhrase(pn, 'مشروع', 'مشروعين', 'مشروعات', 'مشروع') + '</b> في ' + esc(label);
            if (g.fawri === 1) out += '، منها وحدة واحدة استلام فوري';
            else if (g.fawri === 2) out += '، منها وحدتين استلام فوري';
            else if (g.fawri > 2) out += '، منها <b>' + arPhrase(g.fawri, 'وحدة', 'وحدتين', 'وحدات', 'وحدة') + '</b> استلام فوري';
            if (g.min != null) out += '، والأسعار <b>تبدأ من ' + money(g.min) + '</b>';
            out += '.';
            list = g.units.slice(0);
            list.sort(function (a, b) { return (a.price == null ? 1e15 : a.price) - (b.price == null ? 1e15 : b.price); });
            out += '<ul style="margin:8px 0;padding-inline-start:18px">';
            for (i = 0; i < list.length && i < 3; i++) {
                u = list[i];
                out += '<li style="margin-bottom:6px">' + esc(u.project);
                if (u.area) out += ' — ' + nf(u.area) + ' م²';
                if (u.price != null) out += ' — يبدأ من ' + money(u.price);
                if (u.deliveryStatus || u.delivery) out += ' — ' + esc(u.deliveryStatus || u.delivery);
                out += '</li>';
            }
            out += '</ul>';
            out += 'عايز وحدات بمساحة أو ميزانية معينة في ' + esc(label) + '؟ اكتبلي المساحة أو السعر وأنا أفلترها.';
            return out;
        }
        if (g.np > 0) {
            var npn = projCountOf(g);
            out += '<br>الوحدات المتاحة عندنا في ' + esc(label) + ' من غير صور للمشروع — <b>' + arPhrase(g.np, 'وحدة', 'وحدتين', 'وحدات', 'وحدة') + '</b> في <b>' + arPhrase(npn, 'مشروع', 'مشروعين', 'مشروعات', 'مشروع') + '</b>.';
            out += ' موجودة كلها في صفحة <a href="./no-photos.html" target="_blank" rel="noreferrer">وحدات من غير صور للمشروع</a>، وكل وحدة ليها صفحة تفاصيل كاملة.';
            return out;
        }
        return null;
    }

    function chatContext(q) {
        var gs = regionGroups(), lines = [], unitLines = [], seen = {}, i, j, g, r, u, k, add, focus;
        lines.push('ملخص المناطق المتاحة على الموقع:');
        for (i = 0; i < gs.order.length; i++) {
            r = gs.order[i];
            g = gs.map[r];
            if (!g.n) {
                lines.push('- ' + r + ': ' + g.np + ' وحدة من غير صور للمشروع (في صفحة منفصلة)');
                continue;
            }
            lines.push('- ' + r + ': ' + g.n + ' وحدة في ' + projCountOf(g) + ' مشروع' +
                (g.min != null ? '، تبدأ من ' + nf(g.min) + ' حتى ' + nf(g.max) + ' ج.م' : '') +
                (g.fawri ? '، منها ' + g.fawri + ' استلام فوري' : '') +
                (g.np ? ' (+ ' + g.np + ' وحدة من غير صور)' : ''));
        }
        add = function (u) {
            if (!u || seen[u.code]) return;
            seen[u.code] = 1;
            unitLines.push(u.code + ' | ' + u.project + ' | ' + regionLabel(u.region || '') + ' | ' +
                (u.area ? nf(u.area) + 'م' : '؟') + ' | ' + (u.price != null ? nf(u.price) : '؟') + ' | ' +
                (u.deliveryStatus || u.delivery || ''));
        };
        focus = regionInQuestion(q);
        if (focus && gs.map[focus]) {
            g = gs.map[focus];
            for (i = 0; i < g.units.length && i < 8; i++) add(g.units[i]);
        }
        for (i = 0; i < gs.order.length; i++) {
            g = gs.map[gs.order[i]];
            for (j = 0; j < g.units.length && j < 2; j++) add(g.units[j]);
        }
        lines.push('');
        lines.push('وحدات (كود | مشروع | منطقة | مساحة | سعر يبدأ من | حالة التسليم):');
        for (i = 0; i < unitLines.length; i++) lines.push(unitLines[i]);
        return lines.join('\n');
    }

    function chatRemote(q, done) {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', CHAT_API, true);
        xhr.setRequestHeader('Content-Type', 'text/plain;charset=utf-8');
        xhr.timeout = 12000;
        xhr.ontimeout = function () { done(null); };
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    var d = JSON.parse(xhr.responseText);
                    if (d && d.ok && d.reply) { done(d.reply); return; }
                } catch (e) { }
            }
            done(null);
        };
        xhr.send(JSON.stringify({ q: q, context: chatContext(q), origin: 'kwimpact.github.io' }));
    }

    function chatAdd(text, who) {
        var body = document.getElementById('chatBody');
        var d = document.createElement('div');
        d.className = 'msg ' + (who === 'me' ? 'msg-me' : 'msg-bot');
        d.innerHTML = text;
        body.appendChild(d);
        body.scrollTop = body.scrollHeight;
    }


    // ===== فهم العامية والأخطاء الإملائية =====
    function lev(a, b) {
        var m = a.length, n = b.length, i, j, prev = [], cur = [];
        if (!m) return n;
        if (!n) return m;
        for (j = 0; j <= n; j++) prev[j] = j;
        for (i = 1; i <= m; i++) {
            cur[0] = i;
            for (j = 1; j <= n; j++) {
                cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
            }
            prev = cur.slice();
        }
        return prev[n];
    }

    function looseNorm(v) {
        return norm(v).replace(/[\u0640]/g, '').replace(/[^\u0621-\u064a0-9\s]/g, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    }

    function tokensOf(v) {
        var t = looseNorm(v).split(' '), out = [], i;
        for (i = 0; i < t.length; i++) if (t[i] && t[i].length > 1) out.push(t[i]);
        return out;
    }

    function fuzzyHas(queryTokens, phrase) {
        var words = tokensOf(phrase), i, j;
        if (!words.length) return false;
        var hit = 0;
        for (i = 0; i < words.length; i++) {
            var w = words[i], found = false;
            if (w.length < 4) continue;
            for (j = 0; j < queryTokens.length; j++) {
                var q = queryTokens[j];
                if (q === w || (q.length >= 4 && lev(q, w) <= 1)) { found = true; break; }
            }
            if (found) hit++;
        }
        return hit > 0 && hit >= Math.ceil(words.length / 2);
    }

    var ALIASES = [
        { keys: ['العاصمة', 'الادارية', 'الاداريه', 'العاصمه', 'الجديدة', 'نيو كابيتال', 'capital'], region: 'العاصمة الإدارية الجديدة' },
        { keys: ['التجمع', 'القاهرة الجديدة', 'القاهره الجديده', 'الخامس', 'جولدن سكوير'], region: 'القاهرة الجديدة' },
        { keys: ['العلمين', 'العالمين', 'العلميين'], region: 'العلمين' },
        { keys: ['الساحل', 'الشمالي', 'راس الحكمة', 'رأس الحكمة', 'سيدي حنيش', 'سيدى حنيش', 'الضبعة'], region: 'الساحل' },
        { keys: ['زايد', 'الشيخ زايد', 'شيخ زايد'], region: 'الشيخ زايد' },
        { keys: ['اكتوبر', 'أكتوبر', '٦ اكتوبر'], region: 'اكتوبر' },
        { keys: ['السخنة', 'السخنه', 'عين السخنة'], region: 'السخنة' },
        { keys: ['المستقبل', 'مدينة المستقبل'], region: 'مدينة المستقبل' }
    ];

    function aliasRegion(queryTokens, qLoose) {
        var i, j;
        for (i = 0; i < ALIASES.length; i++) {
            for (j = 0; j < ALIASES[i].keys.length; j++) {
                var k = looseNorm(ALIASES[i].keys[j]);
                if (!k) continue;
                if (qLoose.indexOf(k) >= 0 || fuzzyHas(queryTokens, ALIASES[i].keys[j])) return ALIASES[i].region;
            }
        }
        return null;
    }


    // ===== قاعدة المعرفة العقارية =====
    var KB = null;

    function loadKB() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', './kb/fahmy_kb.json?v=7', true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try { KB = JSON.parse(xhr.responseText); } catch (e) { KB = null; }
            }
        };
        xhr.send();
    }

    function overlapScore(qTokens, text) {
        var words = tokensOf(text), i, j, score = 0;
        for (i = 0; i < qTokens.length; i++) {
            var q = qTokens[i];
            if (q.length < 3) continue;
            for (j = 0; j < words.length; j++) {
                var w = words[j];
                if (q === w) { score += 2; break; }
                if (q.length >= 4 && w.length >= 4 && lev(q, w) <= 1) { score += 1; break; }
            }
        }
        return score;
    }

    function arDate(iso) {
        var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!m) return String(iso || '');
        return parseInt(m[3], 10) + ' ' + (MONTHS[parseInt(m[2], 10) - 1] || '') + ' ' + m[1];
    }

    function matchedTokenCount(qTokens, text) {
        var words = tokensOf(text), i, j, n = 0;
        for (i = 0; i < qTokens.length; i++) {
            var q = qTokens[i];
            if (q.length < 3) continue;
            for (j = 0; j < words.length; j++) {
                var w = words[j];
                if (q === w || (q.length >= 4 && w.length >= 4 && lev(q, w) <= 1)) { n++; break; }
            }
        }
        return n;
    }

    function kbScore(qTokens, f) {
        var qWords = tokensOf(f.q), kWords = tokensOf((f.k || []).join(' ')), i, j, s = 0, mc = 0, bl = 0, hit, w;
        for (i = 0; i < qTokens.length; i++) {
            var q = qTokens[i];
            if (q.length < 3) continue;
            hit = 0;
            for (j = 0; j < qWords.length; j++) {
                w = qWords[j];
                if (q === w || (q.length >= 4 && w.length >= 4 && lev(q, w) <= 1)) { hit = 4; break; }
            }
            if (!hit) {
                for (j = 0; j < kWords.length; j++) {
                    w = kWords[j];
                    if (q === w || (q.length >= 4 && w.length >= 4 && lev(q, w) <= 1)) { hit = 1; break; }
                }
            }
            if (hit) { s += hit; mc++; if (q.length > bl) bl = q.length; }
        }
        return { s: s, mc: mc, bl: bl };
    }

    var AREA_UNCOVERED = [
        ['الرحاب', 'الرحاب'], ['مدينتي', 'مدينتي'], ['العبور', 'العبور'], ['بدر', 'مدينة بدر'],
        ['الشروق', 'الشروق'], ['حدائق أكتوبر', 'حدائق أكتوبر'], ['حدائق اكتوبر', 'حدائق أكتوبر'],
        ['المنيا', 'المنيا'], ['اسيوط', 'أسيوط'], ['أسيوط', 'أسيوط'], ['طنطا', 'طنطا'],
        ['الاسكندرية', 'الإسكندرية'], ['الإسكندرية', 'الإسكندرية'], ['بورسعيد', 'بورسعيد'],
        ['الاسماعيلية', 'الإسماعيلية'], ['أسوان', 'أسوان'], ['اسوان', 'أسوان'], ['الاقصر', 'الأقصر'],
        ['شرم الشيخ', 'شرم الشيخ'], ['الغردقة', 'الغردقة'], ['الغردقه', 'الغردقة'],
        ['مرسى علم', 'مرسى علم'], ['العين السخنة', 'العين السخنة']
    ];

    function uncoveredArea(qLoose) {
        var i;
        for (i = 0; i < AREA_UNCOVERED.length; i++) {
            if (qLoose.indexOf(looseNorm(AREA_UNCOVERED[i][0])) >= 0) return AREA_UNCOVERED[i][1];
        }
        return null;
    }

    function ourRegionsLine() {
        var gs = regionGroups(), out = [], i;
        for (i = 0; i < gs.order.length; i++) out.push(gs.order[i]);
        return out.join(' · ');
    }

    function psmAnswer(label) {
        var city = kbCity(label), p, dev, listed, out;
        if (!city) return null;
        p = city.profile || {};
        dev = p.psm_developer || (city.avg != null ? { value: city.avg, range: city.range, date: city.date } : null);
        listed = p.psm_listed || null;
        if (!dev && !listed) return null;
        out = '<b>سعر المتر في ' + esc(city.name) + '</b>:';
        if (dev && dev.value != null) out += '<br>سعر المطور <b>' + nf(dev.value) + '</b> ج.م/م²' + (dev.range ? ' (النطاق ' + esc(dev.range) + ')' : '') + (dev.date ? ' — تحديث ' + esc(arDate(dev.date)) : '');
        if (listed && listed.value != null) out += '<br>سعر الإعلانات <b>' + nf(listed.value) + '</b> ج.م/م²' + (listed.date ? ' — تحديث ' + esc(arDate(listed.date)) : '');
        out += '<br><small>سعر المطور هو اللي المطور بيبيعه بيه. سعر الإعلانات رقم مطلوب في إعلانات معروضة، مش بيع فعلي.</small>';
        return out;
    }

    // شيل أي لافتة درجة ثقة من نص القاعدة (مؤكد/سوقي/تأكيد) قبل ما توصل للعميل
    function cleanKbText(t) {
        var out = String(t == null ? '' : t);
        out = out.replace(/[—–-]\s*(?:مؤكد|سوقي|تأكيد)\s*(?:\(([^)]*)\))?/g, function (m, g1) { return g1 ? '(' + g1 + ')' : ''; });
        out = out.replace(/\((?:مؤكد|سوقي|تأكيد)\)/g, '');
        out = out.replace(/\s{2,}/g, ' ');
        out = out.replace(/\s+([.،,])/g, '$1');
        return out.replace(/^\s+|\s+$/g, '');
    }

    function kbAnswer(q) {
        if (!KB) return null;
        var qTokens = tokensOf(q), i, best = null, bestScore = 0, score;

        for (i = 0; i < KB.faqs.length; i++) {
            var f = KB.faqs[i];
            var sc = kbScore(qTokens, f);
            if (sc.s > bestScore) { bestScore = sc.s; best = { a: f.a, q: f.q, tag: f.t, mc: sc.mc, bl: sc.bl }; }
        }
        if (best && (bestScore >= 8 || (bestScore >= 4 && best.mc >= 2) || (best.mc >= 1 && best.bl >= 6))) {
            return esc(cleanKbText(best.a));
        }

        var gBest = null, gScore = 0;
        for (i = 0; i < KB.glossary.length; i++) {
            score = overlapScore(qTokens, KB.glossary[i].ar + ' ' + (KB.glossary[i].en || '') + ' ' + KB.glossary[i].def);
            if (score > gScore) { gScore = score; gBest = KB.glossary[i]; }
        }
        if (gBest && gScore >= 3) {
            return '<b>' + esc(gBest.ar) + '</b>: ' + esc(cleanKbText(gBest.def));
        }

        var cBest = null, cScore = 0;
        for (i = 0; i < KB.cities.length; i++) {
            var ct = KB.cities[i];
            score = overlapScore(qTokens, ct.name + ' ' + (ct.aliases || []).join(' ') + ' ' + (ct.line || ''));
            if (score > cScore) { cScore = score; cBest = ct; }
        }
        if (cBest && cScore >= 3) {
            return '<b>' + esc(cBest.name) + '</b>: ' + esc(cleanKbText(cBest.line || '')) +
                '<div class="kb-src">متوسط المتر ' + (cBest.avg != null ? String(cBest.avg).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' ج.م' : '—') +
                ' · النطاق ' + esc(cBest.range || '—') + ' · تحديث ' + esc(cBest.date || '') + '</div>';
        }

        var iBest = null, iScore = 0;
        if (KB.intents) {
            for (i = 0; i < KB.intents.length; i++) {
                var it = KB.intents[i];
                score = overlapScore(qTokens, (it.examples || []).join(' ') + ' ' + (it.keywords || []).join(' '));
                if (score > iScore) { iScore = score; iBest = it; }
            }
            if (iBest && iScore >= 2 && iBest.reply) {
                var needsNumbers = /حس|احسب|قسط|عائد|roi/i.test(iBest.reply) || /حس|احسب/i.test((iBest.keywords || []).join(' '));
                if (!needsNumbers || /\d/.test(String(toEn(q))) || /احسب|احسبلي|احسبهالي/.test(q)) return esc(cleanKbText(iBest.reply));
            }
        }
        return null;
    }

    function chatAnswer(q) {
        var t = looseNorm(q), qTokens = tokensOf(q), pool = visibleUnits(), hits = [], i;
        // سؤال عن سعر متر منطقة: لازم يخص المنطقة اللي اتسألت، وميتحولش لبحث وحدات
        var isRegionPsm = /(سعر|بكام|اسعار|أسعار)/.test(t) && /(المتر|متر)/.test(t);
        if (isRegionPsm && !/\d/.test(t)) {
            var psmReg = regionInQuestion(q), psmAns;
            if (psmReg) {
                psmAns = psmAnswer(psmReg);
                if (psmAns) return psmAns;
                return 'مفيش عندي بيانات عن سعر المتر في ' + esc(psmReg) + ' نفسها. عندنا بيانات عن: ' + esc(ourRegionsLine()) + '.';
            }
            var kbFirst = kbAnswer(q);
            if (kbFirst) return kbFirst;
            return 'سعر المتر بيختلف من منطقة للتانية. قولي المنطقة: ' + esc(ourRegionsLine()) + '؟';
        }
        // تقدير سعر شقة بمساحة (مش بحث وحدات)
        if (/\d{2,4}\s*(?:متر|م2|م²)/.test(t) && /(تعمل|سعرها|بتعمل|تكلف|تمن)/.test(t) && !/(عندكم|متاح|متوفر|موجود|عايز|عاوز)/.test(t)) {
            var estAns = kbAnswer(q);
            if (estAns) return estAns;
        }
        // تحية قصيرة: رد مختصر من غير تعريف ولا استجواب
        if (/^(ازيك|إزيك|ازايك|اخبارك|أخبارك|عامل ايه|ايه الاخبار|اهلا|أهلا|هاي|هلا|مرحبا|السلام عليكم|صباح الخير|مساء الخير|صباح النور|مساء النور|تمام|ازيك يا فهمي)/.test(t) && qTokens.length <= 5) {
            return 'أهلًا بيك، تحت أمرك. تحب أساعدك في إيه؟';
        }
        // كلمة واحدة عن الغرض (سكن/استثمار/إيجار/مصيف) → سؤال واحد واضح
        var PURPOSE = { 'السكن': 'سكن', 'سكن': 'سكن', 'اسكن': 'سكن', 'الاستثمار': 'استثمار', 'استثمار': 'استثمار', 'ايجار': 'إيجار', 'الإيجار': 'إيجار', 'مصيف': 'مصيف', 'شراء': 'شراء' };
        if (qTokens.length === 1 && PURPOSE[qTokens[0]]) {
            return 'تمام، ' + PURPOSE[qTokens[0]] + '. تحب تدور في منطقة معينة، ولا أرشحلك حسب ميزانيتك؟';
        }
        // أسئلة الإيجار والتأجير تروح للقاعدة الأول
        if (/(تأجر|تاجر|تأجير|تاجير|ايجار|إيجار|أجر|اجر|دخل سنوي|موسمي)/.test(t)) {
            var rentAns = kbAnswer(q);
            if (rentAns) return rentAns;
            return 'الإيجار بيتحدد بالمنطقة والمساحة والتشطيب. عندي متوسطات إيجار مطلوبة لـ: العاصمة الإدارية · التجمع الخامس · مدينة المستقبل · العلمين · الساحل الشمالي. قولي المنطقة والمساحة (وهل مفروشة ولا لا) وأنا أقولك الرقم بتاريخه.';
        }
        // سؤال قانوني/ضريبي/تمويل مش بحث وحدات
        if (/(ضريبه|ضريبة|شهر عقاري|شهر العقاري|تسجيل|توكيل|رسوم|عقد|قانون|تمليك|تصرف|محامي|محكمه|محكمة|نزاع|ايجار قديم|إيجار قديم|بنك|تمويل|يمول|قرض|مبادره|مبادرة|فايده|فائدة|نسبه القسط|نسبة القسط)/.test(t)) {
            var legalAns = kbAnswer(q);
            if (legalAns) return legalAns;
        }
        if (!pool.length) return 'لسه بحمّل الوحدات، جرّب بعد ثانية.';

        var wantFawri = t.indexOf('فور') >= 0 || fuzzyHas(qTokens, 'فوري') || t.indexOf('جاهز') >= 0;
        var wantQarib = !wantFawri && (/قريب\s*(الاستلام|التسليم)/.test(t) || t.indexOf('قريب الاستلام') >= 0);

        var regionHit = null, regions = {}, k, alias = aliasRegion(qTokens, t);
        for (i = 0; i < pool.length; i++) regions[pool[i].region] = 1;
        for (k in regions) {
            if (!regions.hasOwnProperty(k)) continue;
            if (alias && looseNorm(k).indexOf(looseNorm(alias)) >= 0) { regionHit = k; break; }
            if (t.indexOf(looseNorm(k)) >= 0 || fuzzyHas(qTokens, k)) { regionHit = k; break; }
        }
        var unkArea = regionHit ? null : uncoveredArea(t);
        if (unkArea) {
            return 'مفيش عندي بيانات عن ' + esc(unkArea) + '. الوحدات المتاحة عندنا دلوقتي في: ' + esc(ourRegionsLine()) + '.';
        }
        var projectHit = null;
        for (i = 0; i < pool.length; i++) {
            var pn = looseNorm(pool[i].project);
            if (pn.length > 3 && (t.indexOf(pn) >= 0 || fuzzyHas(qTokens, pool[i].project))) { projectHit = pool[i].project; break; }
        }
        var qe = String(toEn(q));
        var areaMatch = qe.match(/(\d{2,4})\s*(?:متر|م2|م²|م\b)/);
        var wantArea = areaMatch ? parseInt(areaMatch[1], 10) : null;
        var nums = qe.match(/\d{3,9}/g) || [];
        var wantPrice = null;
        for (i = 0; i < nums.length; i++) {
            var v = parseInt(nums[i], 10);
            if (v >= 1000) wantPrice = v;
        }
        if (!wantPrice && t.indexOf('مليون') >= 0) {
            var m = String(toEn(q)).match(/(\d+([.,]\d+)?)\s*مليون/);
            if (m) wantPrice = parseFloat(m[1].replace(',', '.')) * 1000000;
        }

        for (i = 0; i < pool.length; i++) {
            var u = pool[i];
            if (regionHit && u.region !== regionHit) continue;
            if (projectHit && u.project !== projectHit) continue;
            if (wantFawri && (u.deliveryStatus || '').indexOf('فوري') < 0) continue;
            if (wantQarib && (u.deliveryStatus || '').indexOf('فوري') >= 0) continue;
            if (wantArea && (!u.area || Math.abs(u.area - wantArea) > 20)) continue;
            if (wantPrice && (u.price == null || u.price > wantPrice)) continue;
            hits.push(u);
        }
        var UNIT_WORDS = ['شقه', 'شقة', 'وحدات', 'وحده', 'وحدة', 'متر', 'مساحه', 'مساحة', 'مليون', 'فوري', 'قريب'];
        var hasUnitWord = false, wi;
        for (wi = 0; wi < UNIT_WORDS.length; wi++) if (t.indexOf(looseNorm(UNIT_WORDS[wi])) >= 0) { hasUnitWord = true; break; }
        var unitSignal = !!(projectHit || wantArea || wantPrice || wantFawri || wantQarib || hasUnitWord);
        if (!unitSignal) {
            var kbOnly = kbAnswer(q);
            if (kbOnly) return kbOnly;
            if (regionHit) {
                var regOnlyAns = regionAnswer(regionHit);
                if (regOnlyAns) return regOnlyAns;
            }
            return 'عايز تسكن ولا تستثمر؟ وقولي المنطقة اللي بتفكر فيها وأنا أرشحلك.';
        }
        var isAvailabilityQ = /(متاح|متوفر|موجود|فاضي)/.test(t) && !regionHit && !wantArea && !wantPrice && !projectHit;
        if (isAvailabilityQ) {
            var fawriN = 0, ui;
            for (ui = 0; ui < pool.length; ui++) if ((pool[ui].deliveryStatus || '').indexOf('فوري') >= 0) fawriN++;
            var regN = Object.keys(regions).length;
            return 'عندنا دلوقتي <b>' + pool.length + '</b> وحدة في ' + arPhrase(regN, 'منطقة', 'منطقتين', 'مناطق', 'منطقة') +
                '، منها <b>' + fawriN + '</b> استلام فوري. تحب أشوفلك حاجة بمساحة أو ميزانية معينة؟';
        }
        if (!hits.length) {
            return 'مفيش وحدة مطابقة للوصف ده دلوقتي. جرّب تقولي المشروع أو المنطقة أو المساحة، أو اسألني عن الإجراءات والأسعار والمناطق.';
        }
        hits.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
        var out = 'لقيت <b>' + hits.length + '</b> وحدة مناسبة' + (regionHit ? ' في ' + esc(regionHit) : '') + (wantArea ? ' حوالي ' + wantArea + ' متر' : '') + ':';
        out += '<ul style="margin:8px 0;padding-inline-start:18px">';
        for (i = 0; i < hits.length && i < 3; i++) {
            var u2 = hits[i];
            out += '<li style="margin-bottom:6px">' + esc(u2.project) + ' — ' + (u2.area ? nf(u2.area) + ' م²' : 'مساحة غير مذكورة') + ' — يبدأ من ' + money(u2.price) + ' — ' + esc(u2.deliveryStatus || u2.delivery || '') + '</li>';
        }
        out += '</ul>';
        out += 'تحب تفاصيل أكتر عن أي وحدة منهم؟ اكتبلي كود الوحدة أو اسم المشروع.';
        return out;
    }

    var CHAT_WELCOME = 'أهلاً بيك، أنا فهمي، مساعدك العقاري من kw IMPACT Investments.<br><br>' +
        'اسألني أي حاجة: منطقة، سعر متر، وحدات متاحة، أقساط، الشهر العقاري، ضريبة التصرف، عائد إيجاري، أو نصيحة قبل ما تحجز.<br><br>' +
        'وأحسبلك العائد الاستثماري ROI والعائد الإيجاري على أي وحدة بنفسك — قولي السعر والإيجار المتوقع وأنا أحسبها.';

    function openChat(prefill) {
        var panel = document.getElementById('chatPanel');
        var fab = document.getElementById('chatFab');
        if (!panel) return;
        panel.style.display = 'flex';
        if (fab) fab.style.display = 'none';
        if (!chatStarted) {
            chatStarted = true;
            chatAdd(CHAT_WELCOME, 'bot');
        }
        var inp = document.getElementById('chatInput');
        if (prefill) { inp.value = prefill; }
        var body = document.getElementById('chatBody');
        if (body) body.scrollTop = body.scrollHeight;
        if (prefill && inp) { try { inp.focus(); } catch (e) { } }
    }

    function moneyTokens(text) {
        var t = toEn(String(text || '')).replace(/[٬,]/g, ''), out = [], re = /(\d+(?:\.\d+)?)\s*(مليون|الف|ألف|k|K)?/g, m;
        while ((m = re.exec(t))) {
            var v = parseFloat(m[1]), u = m[2] || '';
            if (u === 'مليون') v *= 1000000;
            else if (u === 'الف' || u === 'ألف' || u === 'k' || u === 'K') v *= 1000;
            if (!isNaN(v)) out.push(v);
        }
        return out;
    }

    function roiAnswer(q) {
        var s = toEn(String(q || ''));
        if (!/(roi|عائد|ايجار|إيجار|ايراد|إيراد|استثمار)/i.test(s)) return '';
        var nums = moneyTokens(q).filter(function (n) { return n >= 500; });
        if (nums.length < 2) return '';
        var price = Math.max.apply(null, nums);

        var numUnit = function (v, u) {
            if (u === 'ألف' || u === 'الف' || u === 'k' || u === 'K') return v * 1000;
            if (u === 'مليون') return v * 1000000;
            return v;
        };

        // الإيجار: من الرقم اللي جنبه «إيجار» أو «شهري» مش أصغر رقم في الرسالة
        var rent = null, monthly = null;
        var rentM = s.match(/(?:إيجار|ايجار|الإيجار|الايجار|ايراد|إيراد)[^\d]{0,15}?(\d[\d,\.]*)\s*(ألف|الف|مليون|k|K)?/);
        if (rentM) {
            rent = numUnit(parseFloat(String(rentM[1]).replace(/,/g, '')), rentM[2]);
            var after = s.slice(rentM.index + rentM[0].length, rentM.index + rentM[0].length + 20);
            var pm = after.match(/شهر|سنة|سنوي/);
            if (pm) monthly = pm[0].indexOf('شهر') === 0;
        }
        if (rent == null) {
            var rentAfterM = s.match(/(\d[\d,\.]*)\s*(ألف|الف|مليون|k|K)?\s*(?:جنيه|ج\.م)?\s*(?:في الشهر|شهري|شهريا|شهريًا)/);
            if (rentAfterM) {
                rent = numUnit(parseFloat(String(rentAfterM[1]).replace(/,/g, '')), rentAfterM[2]);
                monthly = true;
            }
        }
        if (rent == null) {
            var rest = nums.filter(function (n) { return n !== price; });
            rent = rest.length ? Math.min.apply(null, rest) : null;
        }
        if (!rent) return '';
        if (monthly == null) monthly = !/في السنة|سنوي|سنويا|سنويًا/.test(s);
        var annual = monthly ? rent * 12 : rent;
        if (!annual || annual <= 0 || annual >= price) return '';

        // الشغور لو مذكور
        var vacMonths = 0;
        if (/شهرين\s*(فاضي|فاضى|شاغر|فاضيين)|شهرين فاضي/.test(s)) vacMonths = 2;
        else if (/شهر\s*(فاضي|فاضى|شاغر)/.test(s)) vacMonths = 1;
        var vacancy = vacMonths * (monthly ? rent : rent / 12);

        // مصاريف التشغيل لو مذكورة
        var expenses = null;
        var expRe = /(?:مصاريف|مصروفات|تشغيل)\D{0,15}?(\d[\d,\.]*)\s*(ألف|الف|مليون|k|K)?/;
        var em = s.match(expRe);
        if (em) {
            expenses = numUnit(parseFloat(String(em[1]).replace(/,/g, '')), em[2]);
            if (expenses >= price) expenses = null;
        }

        var pct = function (v) { var t = (Math.round(v * 100) / 100).toFixed(2); return t.replace(/\.?0+$/, '') + '%'; };
        var gross = (annual / price) * 100;
        var netAmount = annual - vacancy - (expenses != null ? expenses : annual * 0.08);
        var net = (netAmount / price) * 100;
        var payback = netAmount > 0 ? price / netAmount : null;

        var rows = '<tr><td>تكلفة الوحدة</td><td>' + nf(price) + ' ج.م</td></tr>' +
            '<tr><td>الإيجار السنوي</td><td>' + nf(annual) + ' ج.م</td></tr>';
        if (vacMonths) rows += '<tr><td>شغور ' + (vacMonths === 1 ? 'شهر' : vacMonths + ' شهور') + '</td><td>' + nf(vacancy) + ' ج.م</td></tr>';
        rows += '<tr><td>مصاريف التشغيل</td><td>' + (expenses != null ? nf(expenses) + ' ج.م' : '٨٪ مقدّرة (' + nf(annual * 0.08) + ' ج.م)') + '</td></tr>' +
            '<tr><td>العائد الإجمالي</td><td>' + pct(gross) + '</td></tr>' +
            '<tr><td>العائد الصافي</td><td>' + pct(net) + '</td></tr>' +
            (payback ? '<tr><td>سنوات الاسترداد</td><td>' + payback.toFixed(1) + ' سنة</td></tr>' : '');

        return '<div class="roi-box"><b>حساب العائد</b>' +
            '<table class="roi-table">' + rows + '</table>' +
            '<small>حساب تقريبي من الأرقام اللي كتبتها، وبيتأكد مع المستشار قبل أي قرار.</small></div>';
    }

    function unitsFromText(text) {
        var re = /KW-\d+/g, m, seen = {}, codes = [], units = [], i, j;
        while ((m = re.exec(String(text || '')))) { if (!seen[m[0]]) { seen[m[0]] = 1; codes.push(m[0]); } }
        for (i = 0; i < codes.length; i++) {
            for (j = 0; j < UNITS.length; j++) if (UNITS[j].code === codes[i]) { units.push(UNITS[j]); break; }
        }
        return units.slice(0, 3);
    }

    function chatUnitCards(units) {
        var html = '', i, u;
        for (i = 0; i < units.length; i++) {
            u = units[i];
            html += '<div class="chat-unit">' +
                '<span class="chat-unit-top"><bdi>' + esc(u.code) + '</bdi><span>' + (u.area ? nf(u.area) + ' م²' : '') + '</span></span>' +
                '<span class="chat-unit-mid">' + esc(u.project) + '</span>' +
                '<span class="chat-unit-bot"><i>يبدأ من</i><b>' + money(u.price) + '</b></span></div>';
        }
        return '<div class="chat-units">' + html + '</div>';
    }

    function chatFollowUps(q, reply) {
        var body = document.getElementById('chatBody');
        if (!body) return;
        var units = unitsFromText(reply);
        var wrap = document.createElement('div');
        wrap.className = 'chat-followups';
        var html = units.length ? chatUnitCards(units) : '';
        if (!html) return;
        wrap.innerHTML = html;
        body.appendChild(wrap);
        body.scrollTop = body.scrollHeight;
    }

    function chatBind() {
        var fab = document.getElementById('chatFab');
        var panel = document.getElementById('chatPanel');
        if (!fab || !panel) return;
        fab.onclick = function () { openChat(''); };
        document.getElementById('chatClose').onclick = function () {
            panel.style.display = 'none';
            fab.style.display = 'flex';
        };
        document.getElementById('chatForm').onsubmit = function (e) {
            e.preventDefault();
            var inp = document.getElementById('chatInput');
            var q = clean(inp.value);
            if (!q) return;
            chatAdd(esc(q), 'me');
            inp.value = '';
            var roi = roiAnswer(q);
            if (roi) { chatAdd(roi, 'bot'); return; }
            var regOnly = regionOnly(q), regText = regOnly ? regionAnswer(regOnly) : null;
            if (regText) { chatAdd(regText, 'bot'); return; }
            var fast = chatAnswer(q);
            if (fast && fast.indexOf('عايز تسكن ولا تستثمر؟') !== 0) { chatAdd(fast, 'bot'); return; }
            if (CHAT_API) {
                chatAdd('بيدور على المعلومة…', 'bot');
                chatRemote(q, function (reply) {
                    var body = document.getElementById('chatBody');
                    var last = body.lastChild;
                    if (last) body.removeChild(last);
                    if (reply) {
                        if (!unitsFromText(reply).length && /مش متاح|غير متاح|مش عندي|مش متوفر|مفيش بيانات|مش موجود/.test(reply)) {
                            var reg = regionInQuestion(q), regFix = reg ? regionAnswer(reg) : null;
                            if (regFix) { chatAdd(regFix, 'bot'); return; }
                        }
                        chatAdd(esc(reply).replace(/\n/g, '<br>'), 'bot');
                        chatFollowUps(q, reply);
                    } else {
                        chatAdd(chatAnswer(q), 'bot');
                    }
                });
            } else {
                chatAdd(chatAnswer(q), 'bot');
            }
        };
    }

    function reveal() {
        var els = document.querySelectorAll('.sec, .stat-card, .trust-item'), i;
        if (!('IntersectionObserver' in window)) {
            for (i = 0; i < els.length; i++) els[i].className += ' in';
            return;
        }
        var io = new IntersectionObserver(function (entries) {
            for (var k = 0; k < entries.length; k++) {
                if (entries[k].isIntersecting) { entries[k].target.className += ' in'; io.unobserve(entries[k].target); }
            }
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
        for (i = 0; i < els.length; i++) { els[i].className += ' reveal'; io.observe(els[i]); }
    }

    function start() {
        bind();
        chatBind();
        loadKB();
        loadReels();
        reveal();
        load();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
