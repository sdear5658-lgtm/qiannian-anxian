/**
 * 诊断卡片海报生成与预览模块
 * 将「症状定位 + 当代滋生土壤 + 千年暗线缝合 + 【启示箴言】核心视觉金句」导出为高清竖版 PNG
 */

window.QiannianPoster = (function () {
  var currentDataUrl = '';
  var currentFilename = '千年暗线_启示海报.png';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function padOrder(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function buildPosterHtml(node) {
    var orderStr = padOrder(node.order || 1);
    var soil = node.modernSoil || {};
    var stitch = node.stitching || {};
    var rev = node.revelation || {};
    var isStitched = window.QiannianStorage && window.QiannianStorage.isNodeStitched(node.id);
    var mottoText = rev.motto || node.clueHint || '';
    var reconcileText = stitch.reconcile || '';
    var soilSummary = soil.posterSummary || '';

    return (
      '<div class="poster-inner-frame">' +
        '<div>' +
          '<!-- 刊头与朝代朱砂印 -->' +
          '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px;">' +
            '<div>' +
              '<div style="font-size:10px;letter-spacing:2.4px;color:#b48a46;margin-bottom:3px;">ARCHIVES · 千年暗线图鉴</div>' +
              '<div class="font-serif-cn" style="font-size:17px;font-weight:700;color:#f4efe4;letter-spacing:1px;">当代学生隐形驱动力启示卷</div>' +
            '</div>' +
            '<div class="poster-seal-stamp font-serif-cn">' +
              '卷' + escapeHtml(orderStr) + '·' + escapeHtml(node.dynasty) +
            '</div>' +
          '</div>' +

          '<!-- 痛点标题与现实表象宣纸块 -->' +
          '<div class="poster-paper-box" style="padding:12px 13px 11px;">' +
            '<div style="font-size:10px;letter-spacing:1.4px;color:#9e2a2b;font-weight:700;margin-bottom:3px;">症状定位 · 你以为的自己</div>' +
            '<div class="font-serif-cn" style="font-size:18px;font-weight:700;color:#1e1b18;line-height:1.35;margin-bottom:6px;">' +
              '#' + escapeHtml(node.painTag) +
            '</div>' +
            '<div style="font-size:11.8px;line-height:1.58;color:#4a433b;">' +
              '“' + escapeHtml(node.surfaceQuote) + '”' +
            '</div>' +
          '</div>' +

          '<!-- 当代土壤（代际传导 × 宏观环境 × 微环境） -->' +
          '<div style="margin-top:9px;padding:8px 11px;background-color:#221c16;border-left:2px solid #9e2a2b;">' +
            '<div style="font-size:10px;letter-spacing:1.2px;color:#e26d6e;font-weight:700;margin-bottom:3px;">' +
              '当代土壤 · 代际传导 × 环境挤压' +
            '</div>' +
            '<div style="font-size:11.5px;line-height:1.56;color:#e2d8c5;">' +
              escapeHtml(soilSummary) +
            '</div>' +
          '</div>' +

          '<div class="poster-gold-divider" style="margin:11px 0;"></div>' +

          '<!-- 历史暗线与千年缝合 -->' +
          '<div style="margin-bottom:12px;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">' +
              '<span style="font-size:10.5px;letter-spacing:1.5px;color:#d8b573;font-weight:700;">▼ 千年暗线 · 剥离与接回</span>' +
              '<span style="font-size:10px;color:#9b8e7b;">' + escapeHtml(node.era) + '</span>' +
            '</div>' +
            '<div class="font-serif-cn" style="font-size:14.5px;font-weight:700;color:#f4efe4;line-height:1.4;margin-bottom:4px;">' +
              escapeHtml(node.historyTitle) +
            '</div>' +
            '<div style="font-size:10px;color:#9b8e7b;margin-bottom:7px;">' +
              '出处：' + escapeHtml(node.historySource) +
            '</div>' +
            '<div style="font-size:11.5px;line-height:1.58;color:#ddd2be;padding:8px 10px;border-left:2px solid #8e6c37;background-color:#211c16;">' +
              '<span style="color:#d8b573;font-weight:700;">千年缝合：</span>' +
              escapeHtml(reconcileText) +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div>' +
          '<!-- 底部最核心视觉金句：【启示箴言】 -->' +
          '<div style="background-color:#120f0c;border:1.5px solid #c59b5f;padding:12px 12px 11px;margin-bottom:11px;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">' +
              '<span style="font-size:10.5px;font-weight:700;color:#e26d6e;letter-spacing:1.6px;">【启示箴言 · 写给未来的你】</span>' +
              (isStitched
                ? '<span style="font-size:9.5px;color:#e26d6e;border:1px solid #b83b3c;padding:1px 6px 5px;line-height:1.25;display:inline-block;">已缝合·得启示</span>'
                : '') +
            '</div>' +
            '<div class="font-serif-cn" style="font-size:15px;line-height:1.62;font-weight:700;color:#e2be79;letter-spacing:0.35px;">' +
              '“' + escapeHtml(mottoText) + '”' +
            '</div>' +
          '</div>' +

          '<!-- 底部署名与引流呼应 -->' +
          '<div style="padding-top:9px;border-top:1px solid #3c3020;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
            '<div>' +
              '<div class="font-serif-cn" style="font-size:11.5px;font-weight:700;color:#d8b573;letter-spacing:0.8px;">千年暗线 · 测测你的千年宿命感</div>' +
              '<div style="font-size:10px;color:#8c8275;margin-top:2px;">既见当下代际环境之真，亦得千年破局清醒答案</div>' +
            '</div>' +
            '<div style="border:1px solid #8e6c37;padding:3px 7px 6px;text-align:center;color:#d8b573;font-size:10px;line-height:1.25;" class="font-serif-cn">' +
              '启示<br/>图鉴' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function openPosterModal(dataUrl, filename) {
    var modal = document.getElementById('poster-modal');
    var img = document.getElementById('poster-preview-img');
    if (!modal || !img) return;

    currentDataUrl = dataUrl;
    currentFilename = filename;
    img.src = dataUrl;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closePosterModal() {
    var modal = document.getElementById('poster-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function downloadCurrentPoster() {
    if (!currentDataUrl) return;
    var link = document.createElement('a');
    link.href = currentDataUrl;
    link.download = currentFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function generatePoster(node) {
    return new Promise(function (resolve, reject) {
      if (typeof window.html2canvas !== 'function') {
        reject(new Error('海报渲染引擎未就绪，请检查网络连接后刷新重试'));
        return;
      }

      var captureRoot = document.getElementById('poster-capture-root');
      if (!captureRoot) {
        reject(new Error('未找到海报模板容器'));
        return;
      }

      captureRoot.innerHTML = buildPosterHtml(node);

      window.requestAnimationFrame(function () {
        setTimeout(function () {
          window.html2canvas(captureRoot, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#161310',
            scrollX: 0,
            scrollY: 0,
            logging: false
          }).then(function (canvas) {
            var dataUrl = canvas.toDataURL('image/png');
            var safeTag = String(node.painTag || '启示卡片').replace(/[\\/:*?"<>|]/g, '');
            var filename = '千年暗线_' + node.dynasty + '_' + safeTag + '.png';
            openPosterModal(dataUrl, filename);
            resolve(dataUrl);
          }).catch(function (err) {
            reject(err || new Error('海报渲染失败'));
          });
        }, 40);
      });
    });
  }

  function bindModalEvents() {
    var modal = document.getElementById('poster-modal');
    var btnClose = document.getElementById('btn-close-poster');
    var btnCloseSecondary = document.getElementById('btn-close-poster-secondary');
    var btnDownload = document.getElementById('btn-download-poster');

    if (btnClose) btnClose.addEventListener('click', closePosterModal);
    if (btnCloseSecondary) btnCloseSecondary.addEventListener('click', closePosterModal);
    if (btnDownload) btnDownload.addEventListener('click', downloadCurrentPoster);
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          closePosterModal();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindModalEvents);
  } else {
    bindModalEvents();
  }

  return {
    generatePoster: generatePoster,
    closePosterModal: closePosterModal
  };
})();
