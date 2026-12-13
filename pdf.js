/* KW IMPACT — مولّد أوراق PDF من غير سيرفر (ES5) */
(function () {
    'use strict';

    var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

    function esc(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function nf(n) {
        if (n == null || !isFinite(n)) return '';
        return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    function money(n) { return n == null ? 'غير مذكور' : nf(n) + ' ج.م'; }
    function orNone(v) { return (v == null || String(v) === '') ? 'غير مذكور' : String(v); }
    function fmtDate(v) {
        var m = String(v || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (!m) return orNone(v);
        return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
    }
    function today() {
        var d = new Date();
        return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    }

    function head() {
        return '<div class="pdf-head">' +
            '<span class="pdf-logo"><img src="./kw-impact.png" alt="KW IMPACT" /></span>' +
            '<span class="pdf-brand"><b>KW IMPACT Investments</b><i>وسيط عقاري — وحدات سكنية مختارة</i></span>' +
            '<span class="pdf-contact-top">واتساب وتليفون<br /><b dir="ltr">+20 110 668 2232</b></span>' +
            '</div>';
    }

    function foot(extra) {
        return '<div class="pdf-foot">' +
            '<p class="pdf-disc">الأسعار تبدأ من وقابلة للتغير — برجاء التأكيد قبل الحجز.</p>' +
            '<p>KW IMPACT Investments — واتساب وتليفون: <bdi dir="ltr">+20 110 668 2232</bdi> — kwimpact.github.io</p>' +
            '<p>تاريخ التحديث: ' + esc(today()) + (extra ? ' · ' + esc(extra) : '') + '</p>' +
            '</div>';
    }

    function cell(t, v, bold) {
        return '<th>' + esc(t) + '</th><td' + (bold ? ' class="b"' : '') + '>' + v + '</td>';
    }

    function unit(u) {
        var h = '<div class="pdf">' + head();
        var ph = u.photos || [];
        if (ph.length) {
            h += '<div class="pdf-photos' + (ph.length > 1 ? ' two' : '') + '">';
            for (var i = 0; i < ph.length; i++) h += '<img src="./photos/' + esc(ph[i]) + '" alt="" />';
            h += '</div><p class="pdf-credit">صور من كتالوج المشروع</p>';
        }
        var sub = [];
        if (u.developer) sub.push(esc(u.developer));
        if (u.region) sub.push(esc(u.region));
        h += '<h1>' + esc(u.project || '') + '</h1>';
        if (sub.length) h += '<p class="pdf-sub">' + sub.join(' · ') + '</p>';
        if (u.price != null) h += '<div class="pdf-price"><span>يبدأ من</span><strong>' + esc(money(u.price)) + '</strong></div>';
        var pairs = [
            ['كود الوحدة', '<bdi>' + esc(u.code) + '</bdi>'],
            ['المساحة', u.area ? nf(u.area) + ' متر' : ''],
            ['نوع الوحدة', u.unitType || u.type ? esc(u.unitType || u.type) : ''],
            ['حالة التسليم', u.deliveryStatus || u.delivery ? esc(u.deliveryStatus || u.delivery) : ''],
            ['التسليم المتوقع', u.expected ? esc(fmtDate(u.expected)) : ''],
            ['آخر تحديث للسعر', u.updated ? esc(fmtDate(u.updated)) : '']
        ], live = [], k;
        for (k = 0; k < pairs.length; k++) if (pairs[k][1]) live.push(pairs[k]);
        h += '<table class="pdf-specs"><tbody>';
        for (k = 0; k < live.length; k += 2) {
            h += '<tr>' + cell(live[k][0], live[k][1], k < 2);
            h += live[k + 1] ? cell(live[k + 1][0], live[k + 1][1]) : '<th class="fill"></th><td class="fill"></td>';
            h += '</tr>';
        }
        h += '</tbody></table>';
        h += '<div class="pdf-next"><b>الخطوة الجاية</b><p>لو حابب تعاين الوحدة أو تعرف خطط السداد المتاحة، كلّم فهمي على واتساب وابعت الكود <bdi>' + esc(u.code) + '</bdi>.</p></div>';
        h += foot('كود ' + orNone(u.code));
        h += '</div>';
        return h;
    }

    function list(items, meta) {
        meta = meta || {};
        var h = '<div class="pdf">' + head();
        h += '<h1>قايمة الوحدات</h1>';
        h += '<p class="pdf-sub">' + esc(meta.filter || 'كل الوحدات') + ' · ' + items.length + ' وحدة · الأسعار «تبدأ من»</p>';
        h += '<table class="pdf-table"><thead><tr><th>كود الوحدة</th><th>المشروع</th><th>المنطقة</th><th>المساحة</th><th>يبدأ من</th><th>حالة التسليم</th></tr></thead><tbody>';
        for (var i = 0; i < items.length; i++) {
            var u = items[i];
            h += '<tr><td class="c"><bdi>' + esc(u.code) + '</bdi></td>' +
                '<td>' + esc(u.project || '') + '</td>' +
                '<td>' + esc(u.region || '') + '</td>' +
                '<td>' + (u.area ? nf(u.area) + ' م²' : '') + '</td>' +
                '<td class="c p">' + (u.price == null ? '' : esc(money(u.price))) + '</td>' +
                '<td>' + esc(u.deliveryStatus || u.delivery || '') + '</td></tr>';
        }
        h += '</tbody></table>';
        h += foot();
        h += '</div>';
        return h;
    }

    function print(html, title) {
        var box = document.getElementById('printDoc');
        if (!box) return false;
        box.innerHTML = html;
        var old = document.title;
        if (title) document.title = title;
        function restore() {
            document.title = old;
            box.innerHTML = '';
            window.removeEventListener('afterprint', restore);
        }
        window.addEventListener('afterprint', restore);
        setTimeout(function () { try { window.print(); } catch (e) {} }, 450);
        return true;
    }

    window.KWPDF = { unit: unit, list: list, print: print };
})();
