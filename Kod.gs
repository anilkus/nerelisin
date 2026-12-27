// Nerelisin? istatistik servisi. Sadece il ve yüzde tutar, isim tutmaz.
function doPost(e) {
  const d = JSON.parse(e.postData.contents), il = d.il, p = d.p;
  if (!Number.isInteger(il) || il < 1 || il > 81 || !Number.isInteger(p) || p < 0 || p > 100) return cevap_({ ok: false });
  const kilit = LockService.getScriptLock();
  kilit.waitLock(10000);
  try {
    const depo = PropertiesService.getScriptProperties();
    const v = JSON.parse(depo.getProperty('il' + il) || '[0,0,0]');
    depo.setProperty('il' + il, JSON.stringify([v[0] + 1, v[1] + p, v[2] + (p >= 60 ? 1 : 0)]));
  } finally {
    kilit.releaseLock();
  }
  return cevap_({ ok: true });
}

function doGet() {
  const h = PropertiesService.getScriptProperties().getProperties();
  return cevap_({ iller: Object.keys(h).filter(k => /^il\d+$/.test(k)).map(k => {
    const v = JSON.parse(h[k]);
    return { il: +k.slice(2), n: v[0], top: v[1], oral: v[2] };
  }) });
}

function cevap_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
