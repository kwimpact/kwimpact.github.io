/* KW IMPACT — track.js
   أكواد التتبع (Meta Pixel + Google Analytics 4).
   حط الـ IDs في window.KW_TRACKING جوه index.html، ولو فاضيين مفيش حاجة بتتحمّل. */
(function () {
    'use strict';
    var cfg = window.KW_TRACKING || {};
    var PIXEL = String(cfg.metaPixelId || '').replace(/\D/g, '');
    var GA = String(cfg.ga4Id || '').replace(/[^A-Za-z0-9-]/g, '');

    function addScript(src) {
        var s = document.createElement('script');
        s.async = true; s.src = src;
        document.head.appendChild(s);
    }

    if (PIXEL) {
        var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!window._fbq) window._fbq = n;
        n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
        addScript('https://connect.facebook.net/en_US/fbevents.js');
        window.fbq('init', PIXEL);
        window.fbq('track', 'PageView');
    }
    if (GA) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA));
        window.gtag('js', new Date());
        window.gtag('config', GA);
    }

    function fb(name, data) { try { if (window.fbq) window.fbq('track', name, data || {}); } catch (e) { } }
    function ga(name, data) { try { if (window.gtag && GA) window.gtag('event', name, data || {}); } catch (e) { } }

    /* KWTrack('whatsapp' | 'call' | 'view_unit', { unit, project, value }) */
    window.KWTrack = function (ev, d) {
        d = d || {};
        var unit = d.unit || '';
        if (ev === 'whatsapp' || ev === 'call') {
            fb('Contact', { content_name: unit || 'general', method: ev });
            ga('generate_lead', { method: ev, unit_code: unit });
        } else if (ev === 'view_unit') {
            fb('ViewContent', { content_ids: [unit], content_type: 'product', content_name: d.project || '', value: Number(d.value) || 0, currency: 'EGP' });
            ga('view_item', { currency: 'EGP', value: Number(d.value) || 0, items: [{ item_id: unit, item_name: d.project || '' }] });
        }
    };

    /* الضغط على لينكات الواتساب والاتصال الموجودة في الصفحة بيتحسب */
    document.addEventListener('click', function (e) {
        var a = e.target;
        while (a && a.tagName !== 'A') a = a.parentNode;
        if (!a || !a.getAttribute) return;
        var href = a.getAttribute('href') || '';
        if (href.indexOf('https://wa.me/') === 0 || href.indexOf('https://api.whatsapp.com/') === 0) window.KWTrack('whatsapp');
        else if (href.indexOf('tel:') === 0) window.KWTrack('call');
    }, true);
})();
