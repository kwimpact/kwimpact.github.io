/**
 * kw IMPACT — وسيط Gemini للشات
 * المفتاح محفوظ في Script Properties باسم GEMINI_API_KEY
 */

var ALLOWED_ORIGIN = 'https://kwimpact.github.io';
var FALLBACK_MODELS = ['gemini-3-flash-preview', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'];
var MAX_PER_MINUTE = 20;

function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      try { body = JSON.parse(e.postData.contents); } catch (err) { body = {}; }
    }
    var origin = '';
    if (e && e.parameter && e.parameter.origin) origin = e.parameter.origin;
    if (e && e.headers && e.headers.origin) origin = e.headers.origin;

    var cache = CacheService.getScriptCache();
    var ip = (e && e.parameter && e.parameter.ip) ? e.parameter.ip : 'anon';
    var key = 'rl_' + ip;
    var hits = Number(cache.get(key) || 0);
    if (hits >= MAX_PER_MINUTE) {
      return json({ ok: false, error: 'rate_limited' });
    }
    cache.put(key, String(hits + 1), 60);

    var question = String(body.q || '').slice(0, 800);
    var context = String(body.context || '').slice(0, 6000);
    if (!question) return json({ ok: false, error: 'empty' });

    var apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey) return json({ ok: false, error: 'no_key' });

    var prompt = 'أنت «فهمي»، مساعد عقاري مصري من kw IMPACT Investments. ' +
      'اتكلم بالمصري العامي بس، من غير فصحى. كن مختصر ومفيد. ' +
      'ممنوع تخترع أرقام أو أسعار أو مساحات. لو المعلومة مش في البيانات قول إنها مش متاحة واسأله يكتب مشروع أو منطقة أو مساحة. ' +
      'الأسعار دايمًا «تبدأ من». لو في وحدات مطابقة في البيانات اللي تحت، اذكر ٣ منها بالظبط بالشكل ده: كود — مشروع — مساحة — «يبدأ من» سعر. متقولش «عندي كذا اختيار» من غير ما تكتب الوحدات نفسها. في الآخر اعرض عليه يكلم فهمي على واتساب لو حب يحجز أو يشوف بنفسه. ' +
      'دي بيانات الوحدات المتاحة (كود | مشروع | منطقة | مساحة | سعر يبدأ من | حالة التسليم):\n' +
      context + '\n\nسؤال العميل: ' + question;

    var models = pickModels(apiKey);
    if (!models.length) models = FALLBACK_MODELS;

    var payload = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 500 }
    };
    var lastError = 'no_model';
    for (var mi = 0; mi < models.length; mi++) {
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + models[mi] + ':generateContent?key=' + apiKey;
      var res = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify(payload),
        muteHttpExceptions: true
      });
      var code = res.getResponseCode();
      var data = {};
      try { data = JSON.parse(res.getContentText()); } catch (err) { data = {}; }
      if (code !== 200) { lastError = 'gemini_' + code + '_' + models[mi]; continue; }
      var text = '';
      try { text = data.candidates[0].content.parts[0].text; } catch (err) { text = ''; }
      if (text) return json({ ok: true, reply: text, model: models[mi] });
      lastError = 'empty_reply_' + models[mi];
    }
    return json({ ok: false, error: lastError });
  } catch (err) {
    return json({ ok: false, error: 'server_error' });
  }
}


function pickModels(apiKey) {
  try {
    var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=' + apiKey, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return [];
    var data = JSON.parse(res.getContentText());
    var out = [], i, m, name, methods;
    for (i = 0; i < (data.models || []).length; i++) {
      m = data.models[i];
      name = String(m.name || '').replace('models/', '');
      methods = m.supportedGenerationMethods || [];
      if (methods.indexOf('generateContent') < 0) continue;
      if (name.indexOf('flash') < 0) continue;
      if (/image|tts|audio|live|thinking|computer/.test(name)) continue;
      out.push({ name: name, ver: parseFloat((name.match(/gemini-([0-9]+(\.[0-9]+)?)/) || [0, 0])[1]) || 0 });
    }
    out.sort(function (a, b) { return b.ver - a.ver; });
    var names = [];
    for (i = 0; i < out.length; i++) names.push(out[i].name);
    return names;
  } catch (err) {
    return [];
  }
}

function doGet() {
  return json({ ok: true, service: 'kwimpact-chat' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
