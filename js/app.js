/**
 * 主交互与视图控制器
 * 协调双重视角切换、痛点索引、时间轴筛选、五重深度卷宗阅读、「执线缝合」仪式与 PRO 解锁闭环
 */

(function () {
  var config = window.QIANNIAN_CONFIG;
  var storage = window.QiannianStorage;
  var poster = window.QiannianPoster;

  var state = {
    currentView: 'pain', // 'pain' | 'timeline'
    selectedDynasty: 'ALL',
    activeNodeId: null,
    pendingUnlockNodeId: null
  };

  var els = {};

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

  function isNodeFree(node) {
    if (typeof node.isFree === 'boolean') {
      return node.isFree;
    }
    var idx = config.nodes.indexOf(node);
    return idx > -1 && idx < config.appMeta.freeLimit;
  }

  function canAccessNode(node) {
    return isNodeFree(node) || storage.isProUnlocked();
  }

  function getNodeById(nodeId) {
    for (var i = 0; i < config.nodes.length; i++) {
      if (config.nodes[i].id === nodeId) {
        return config.nodes[i];
      }
    }
    return null;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.remove('opacity-0');
    els.toast.classList.add('opacity-100');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      els.toast.classList.remove('opacity-100');
      els.toast.classList.add('opacity-0');
    }, 2200);
  }

  function cacheElements() {
    els.headerEnlightenedBadge = document.getElementById('header-enlightened-badge');
    els.headerProBadge = document.getElementById('header-pro-badge');
    els.tabPain = document.getElementById('tab-pain');
    els.tabTimeline = document.getElementById('tab-timeline');
    els.viewPain = document.getElementById('view-pain');
    els.viewTimeline = document.getElementById('view-timeline');
    els.painTagPills = document.getElementById('pain-tag-pills');
    els.painCardsList = document.getElementById('pain-cards-list');
    els.readProgressText = document.getElementById('read-progress-text');
    els.dynastyFilterBar = document.getElementById('dynasty-filter-bar');
    els.timelineCountLabel = document.getElementById('timeline-count-label');
    els.timelineList = document.getElementById('timeline-list');
    els.footerTestTools = document.getElementById('footer-test-tools');
    els.btnResetPro = document.getElementById('btn-reset-pro');

    els.detailDrawer = document.getElementById('detail-drawer');
    els.detailHeaderMeta = document.getElementById('detail-header-meta');
    els.detailStitchSeal = document.getElementById('detail-stitch-seal');
    els.detailScrollBody = document.getElementById('detail-scroll-body');
    els.btnCloseDetail = document.getElementById('btn-close-detail');
    els.btnPrevNode = document.getElementById('btn-prev-node');
    els.btnNextNode = document.getElementById('btn-next-node');
    els.btnGeneratePoster = document.getElementById('btn-generate-poster');
    els.btnTopPoster = document.getElementById('btn-top-poster');
    els.posterBtnLabel = document.getElementById('poster-btn-label');

    els.unlockModal = document.getElementById('unlock-modal');
    els.unlockTargetDynasty = document.getElementById('unlock-target-dynasty');
    els.unlockTargetDesc = document.getElementById('unlock-target-desc');
    els.unlockForm = document.getElementById('unlock-form');
    els.unlockCodeInput = document.getElementById('unlock-code-input');
    els.unlockErrorMsg = document.getElementById('unlock-error-msg');
    els.btnCloseUnlock = document.getElementById('btn-close-unlock');
    els.btnAutofillCode = document.getElementById('btn-autofill-code');

    els.toast = document.getElementById('app-toast');
  }

  function renderHeaderStatus() {
    var unlocked = storage.isProUnlocked();
    var total = config.nodes.length;
    var freeCount = config.nodes.filter(isNodeFree).length;
    var stitchedCount = storage.getStitchedIds().length;

    if (unlocked) {
      els.headerProBadge.className = 'text-[11px] px-2.5 py-1 rounded-full gold-seal font-medium cursor-pointer animate-seal shrink-0';
      els.headerProBadge.textContent = '✦ PRO 完整图谱已启封';
      els.footerTestTools.classList.remove('hidden');
    } else {
      els.headerProBadge.className = 'text-[11px] px-2.5 py-1 rounded-full bg-[#1A1714] text-[#D8B573] border border-[#B48A46]/50 font-medium cursor-pointer hover:brightness-110 transition-all shrink-0';
      els.headerProBadge.textContent = '免费 ' + freeCount + '/' + total + ' · 解锁 PRO';
      els.footerTestTools.classList.add('hidden');
    }

    var progressText = '已启示 ' + stitchedCount + '/' + total;
    els.readProgressText.textContent = progressText;
    if (els.headerEnlightenedBadge) {
      els.headerEnlightenedBadge.textContent = progressText;
      if (stitchedCount > 0) {
        els.headerEnlightenedBadge.className = 'text-[10.5px] px-2 py-0.5 rounded-sm bg-[#9E2A2B]/10 text-[#9E2A2B] border border-[#9E2A2B]/40 font-semibold shrink-0';
      } else {
        els.headerEnlightenedBadge.className = 'text-[10.5px] px-2 py-0.5 rounded-sm bg-[#EBE3D3] text-[#7A5C2A] border border-[#D4C7AE] font-medium shrink-0';
      }
    }
  }

  function renderTabs() {
    var isPain = state.currentView === 'pain';
    if (isPain) {
      els.tabPain.className = 'view-tab py-2 px-2 rounded-md text-[13px] font-semibold bg-[#1A1714] text-[#D8B573] shadow-sm transition-all flex items-center justify-center gap-1.5';
      els.tabTimeline.className = 'view-tab py-2 px-2 rounded-md text-[13px] font-medium text-[#5C544B] hover:text-[#1E1B18] transition-all flex items-center justify-center gap-1.5';
      els.viewPain.classList.remove('hidden');
      els.viewTimeline.classList.add('hidden');
    } else {
      els.tabTimeline.className = 'view-tab py-2 px-2 rounded-md text-[13px] font-semibold bg-[#1A1714] text-[#D8B573] shadow-sm transition-all flex items-center justify-center gap-1.5';
      els.tabPain.className = 'view-tab py-2 px-2 rounded-md text-[13px] font-medium text-[#5C544B] hover:text-[#1E1B18] transition-all flex items-center justify-center gap-1.5';
      els.viewTimeline.classList.remove('hidden');
      els.viewPain.classList.add('hidden');
    }
  }

  function renderPainView() {
    var readIds = storage.getReadIds();
    var stitchedIds = storage.getStitchedIds();

    // 1. 顶部痛点速选标签
    var pillsHtml = config.nodes.map(function (node) {
      var accessible = canAccessNode(node);
      var isStitched = stitchedIds.indexOf(node.id) !== -1;
      var suffixMark = '';
      if (!accessible) {
        suffixMark = '<span class="ml-1 text-[10px] text-[#9E2A2B] font-semibold">[PRO]</span>';
      } else if (isStitched) {
        suffixMark = '<span class="ml-1 text-[10px] text-[#9E2A2B] font-semibold">✦</span>';
      }

      return (
        '<button type="button" data-node-id="' + escapeHtml(node.id) + '" ' +
        'class="node-trigger text-[12px] px-2.5 py-1.5 rounded-sm border ' +
        (isStitched ? 'border-[#9E2A2B]/40 bg-[#9E2A2B]/[0.05]' : 'border-[#D4C7AE] bg-[#F4EFE4]') +
        ' hover:border-[#B48A46] hover:bg-[#EBE3D3] text-[#1E1B18] transition-colors flex items-center">' +
        '<span>#' + escapeHtml(node.painTag) + '</span>' +
        suffixMark +
        '</button>'
      );
    }).join('');
    els.painTagPills.innerHTML = pillsHtml;

    // 2. 痛点诊断详情卡片流
    var cardsHtml = config.nodes.map(function (node) {
      var accessible = canAccessNode(node);
      var isRead = readIds.indexOf(node.id) !== -1;
      var isStitched = stitchedIds.indexOf(node.id) !== -1;

      var statusBadge = '';
      if (isNodeFree(node)) {
        statusBadge = '<span class="cinnabar-seal text-[10px] px-2 py-0.5 rounded-sm font-semibold">免费诊断</span>';
      } else if (accessible) {
        statusBadge = '<span class="gold-seal text-[10px] px-2 py-0.5 rounded-sm font-semibold">PRO 已解锁</span>';
      } else {
        statusBadge = '<span class="gold-seal text-[10px] px-2 py-0.5 rounded-sm font-semibold">PRO 完整图谱</span>';
      }

      var progressBadge = '';
      if (isStitched) {
        progressBadge = '<span class="cinnabar-ritual-seal text-[10px] px-1.5 py-0.5 rounded-sm font-serif-cn font-bold">已缝合·得启示</span>';
      } else if (isRead) {
        progressBadge = '<span class="text-[10px] text-[#8C8275] border border-[#D8CEBC] px-1.5 py-0.5 rounded-sm">已读未缝</span>';
      }

      var subBadgesHtml = (node.painBadges || []).map(function (tag) {
        return '<span class="text-[11px] px-2 py-0.5 rounded-sm bg-[#EBE3D3] text-[#5C544B]">' + escapeHtml(tag) + '</span>';
      }).join('');

      var footerAction = !accessible
        ? '<span class="text-[12px] font-medium text-[#9E2A2B] flex items-center gap-1">输入解锁码启封 <span aria-hidden="true">→</span></span>'
        : isStitched
          ? '<span class="text-[12px] font-medium text-[#9E2A2B] flex items-center gap-1">重温启示卷 <span aria-hidden="true">→</span></span>'
          : '<span class="text-[12px] font-medium text-[#7A5C2A] flex items-center gap-1">掀开暗线并缝合 <span aria-hidden="true">→</span></span>';

      return (
        '<article data-node-id="' + escapeHtml(node.id) + '" ' +
        'class="node-trigger pain-card ' + (accessible ? '' : 'is-locked') + ' rounded-sm p-4 cursor-pointer">' +
          '<div class="flex items-start justify-between gap-2 mb-2.5">' +
            '<div class="flex items-center gap-2 min-w-0">' +
              '<span class="font-serif-cn text-[12px] font-bold text-[#8C8275] shrink-0">' + padOrder(node.order) + '</span>' +
              '<h3 class="font-serif-cn text-[17px] font-bold text-[#1E1B18] leading-snug">' + escapeHtml(node.painTag) + '</h3>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
              progressBadge +
              statusBadge +
            '</div>' +
          '</div>' +

          '<p class="text-[13.5px] leading-relaxed text-[#3E3831] pl-3 border-l-2 border-[#B48A46]/60 italic mb-3">' +
            '“' + escapeHtml(node.surfaceQuote) + '”' +
          '</p>' +

          '<div class="flex flex-wrap gap-1.5 mb-3">' + subBadgesHtml + '</div>' +

          '<div class="pt-2.5 border-t border-[#E6DEC9] flex items-center justify-between gap-2">' +
            '<span class="text-[11.5px] text-[#7A5C2A] truncate">' +
              '线索 · ' + escapeHtml(node.dynasty) + '代：' + escapeHtml(node.clueHint) +
            '</span>' +
            '<div class="shrink-0">' + footerAction + '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    els.painCardsList.innerHTML = cardsHtml;
  }

  function renderTimelineView() {
    var stitchedIds = storage.getStitchedIds();

    // 1. 朝代筛选栏
    var filterHtml = config.dynasties.map(function (d) {
      var active = state.selectedDynasty === d.id;
      var cls = active
        ? 'bg-[#1A1714] text-[#D8B573] border-[#B48A46] font-semibold'
        : 'bg-[#F4EFE4] text-[#5C544B] border-[#D4C7AE] hover:border-[#B48A46]';

      return (
        '<button type="button" data-dynasty="' + escapeHtml(d.id) + '" ' +
        'class="dynasty-filter-btn shrink-0 px-3 py-1.5 rounded-sm border text-[12px] transition-colors ' + cls + '">' +
        '<span>' + escapeHtml(d.label) + '</span>' +
        '</button>'
      );
    }).join('');
    els.dynastyFilterBar.innerHTML = filterHtml;

    // 2. 筛选结果
    var filteredNodes = config.nodes.filter(function (node) {
      return state.selectedDynasty === 'ALL' || node.dynasty === state.selectedDynasty;
    });

    els.timelineCountLabel.textContent =
      (state.selectedDynasty === 'ALL' ? '秦至明清 · ' : state.selectedDynasty + '代 · ') +
      '共 ' + filteredNodes.length + ' 处暗线';

    if (filteredNodes.length === 0) {
      els.timelineList.innerHTML =
        '<div class="folio-frame bg-[#FAF7F0] p-6 text-center text-[13px] text-[#8C8275]">' +
        '该朝代暂无收录暗线，欢迎在 <code class="px-1 bg-[#EBE3D3]">js/data.js</code> 中补充新节点。' +
        '</div>';
      return;
    }

    var timelineHtml = filteredNodes.map(function (node) {
      var accessible = canAccessNode(node);
      var isStitched = stitchedIds.indexOf(node.id) !== -1;

      var lockBadge = isNodeFree(node)
        ? '<span class="cinnabar-seal text-[10px] px-1.5 py-0.5 rounded-sm">免费</span>'
        : accessible
          ? '<span class="gold-seal text-[10px] px-1.5 py-0.5 rounded-sm">PRO 已启</span>'
          : '<span class="gold-seal text-[10px] px-1.5 py-0.5 rounded-sm">PRO 完整图谱</span>';

      var stitchedMark = isStitched
        ? '<span class="cinnabar-ritual-seal text-[10px] px-1.5 py-0.5 rounded-sm font-serif-cn font-bold">已缝合</span>'
        : '';

      return (
        '<div class="relative pl-12">' +
          '<!-- 朝代圆形印章节点 -->' +
          '<div class="absolute left-0 top-1.5 w-9 h-9 rounded-full bg-[#1A1714] border border-[#B48A46] text-[#D8B573] font-serif-cn font-bold text-[15px] flex items-center justify-center shadow-sm z-10">' +
            escapeHtml(node.dynasty) +
          '</div>' +

          '<article data-node-id="' + escapeHtml(node.id) + '" ' +
          'class="node-trigger pain-card ' + (accessible ? '' : 'is-locked') + ' rounded-sm p-3.5 cursor-pointer">' +
            '<div class="flex items-center justify-between gap-2 mb-1.5">' +
              '<span class="text-[11px] text-[#8C8275] tracking-wide">' + escapeHtml(node.era) + '</span>' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                stitchedMark +
                lockBadge +
              '</div>' +
            '</div>' +

            '<h3 class="font-serif-cn text-[15.5px] font-bold text-[#1E1B18] leading-snug mb-2">' +
              escapeHtml(node.historyTitle) +
            '</h3>' +

            '<p class="text-[12.5px] text-[#5C544B] leading-relaxed mb-2.5">' +
              escapeHtml(node.clueHint) +
            '</p>' +

            '<div class="pt-2 border-t border-[#E6DEC9] flex items-center justify-between gap-2">' +
              '<span class="text-[11.5px] px-2 py-0.5 rounded-sm bg-[#EBE3D3] text-[#1E1B18] font-medium truncate">' +
                '映射痛点：' + escapeHtml(node.painTag) +
              '</span>' +
              '<span class="text-[11.5px] text-[#7A5C2A] shrink-0">' +
                (accessible ? '查看档案 →' : '待解锁 →') +
              '</span>' +
            '</div>' +
          '</article>' +
        '</div>'
      );
    }).join('');

    els.timelineList.innerHTML = timelineHtml;
  }

  function updateDetailHeaderSeal(isStitched, animate) {
    if (!els.detailStitchSeal) return;
    if (isStitched) {
      els.detailStitchSeal.classList.remove('hidden', 'is-stamping');
      if (animate) {
        void els.detailStitchSeal.offsetWidth;
        els.detailStitchSeal.classList.add('is-stamping');
      }
    } else {
      els.detailStitchSeal.classList.add('hidden');
      els.detailStitchSeal.classList.remove('is-stamping');
    }
  }

  function renderStitchRitualMarkup(node, isStitched) {
    var seamSvg =
      '<svg class="w-full h-5 overflow-visible" viewBox="0 0 320 20" fill="none" aria-hidden="true">' +
        '<line x1="8" y1="10" x2="312" y2="10" stroke="#D8CEBC" stroke-width="1" stroke-dasharray="4 4" />' +
        '<path class="gold-seam-path" d="M 8 10 Q 48 3, 88 10 T 168 10 T 248 10 T 312 10" stroke="#B48A46" stroke-width="2" stroke-linecap="round" />' +
        '<g class="gold-seam-nodes">' +
          '<circle cx="8" cy="10" r="2.8" fill="#D8B573" />' +
          '<circle cx="88" cy="10" r="2.4" fill="#B48A46" />' +
          '<circle cx="168" cy="10" r="3" fill="#D8B573" />' +
          '<circle cx="248" cy="10" r="2.4" fill="#B48A46" />' +
          '<circle cx="312" cy="10" r="2.8" fill="#D8B573" />' +
        '</g>' +
      '</svg>';

    var actionArea = isStitched
      ? '<div class="flex items-center justify-between gap-3 pt-1">' +
          '<div class="text-[12.5px] text-[#5C544B] leading-relaxed">' +
            '金线已合，你已剥离此卷千年异化，接回初衷。' +
          '</div>' +
          '<span id="ritual-card-seal" class="cinnabar-ritual-seal font-serif-cn text-[12px] px-2.5 py-1 rounded-sm font-bold shrink-0">' +
            '已缝合·得启示' +
          '</span>' +
        '</div>'
      : '<div class="space-y-3 text-center">' +
          '<p class="text-[12.5px] text-[#5C544B] leading-relaxed">' +
            '读完冷静的历史拆解，请亲手把这道制度裂痕缝合——带着最初的好意，轻装走向未来。' +
          '</p>' +
          '<button id="btn-stitch-ritual" type="button" ' +
            'class="btn-stitch-gold w-full py-3 px-4 rounded-sm font-serif-cn font-bold text-[14.5px] tracking-[0.16em] inline-flex items-center justify-center gap-2 cursor-pointer">' +
            '<svg class="w-4 h-4 text-[#D8B573]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">' +
              '<path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />' +
            '</svg>' +
            '<span>执线缝合此卷</span>' +
          '</button>' +
        '</div>';

    return (
      '<section id="stitch-ritual-card" data-node-id="' + escapeHtml(node.id) + '" ' +
        'class="stitch-ritual-card ' + (isStitched ? 'is-stitched ' : '') + 'folio-frame bg-[#FAF7F0] p-4 rounded-sm space-y-2.5">' +
        '<div class="flex items-center justify-between">' +
          '<span class="font-serif-cn text-[12px] font-bold tracking-[0.15em] text-[#7A5C2A]">' +
            '以史为线 · 缝合仪式' +
          '</span>' +
          '<span class="text-[10px] text-[#8C8275] uppercase tracking-widest">' +
            (isStitched ? 'RECONCILED' : 'RITUAL') +
          '</span>' +
        '</div>' +
        seamSvg +
        '<div id="stitch-ritual-body">' + actionArea + '</div>' +
      '</section>'
    );
  }

  function renderDetailContent(node) {
    var idx = config.nodes.indexOf(node);
    var isStitched = storage.isNodeStitched(node.id);
    els.detailHeaderMeta.textContent = '卷 ' + padOrder(node.order) + ' · ' + node.dynasty;
    updateDetailHeaderSeal(isStitched, false);

    var badgesHtml = (node.painBadges || []).map(function (tag) {
      return '<span class="text-[11px] px-2 py-0.5 rounded-sm bg-[#E7DEC9] text-[#5C544B]">#' + escapeHtml(tag) + '</span>';
    }).join('');

    var stepsHtml = (node.mechanismSteps || []).map(function (step, i) {
      return (
        '<div class="relative pl-6 pb-3 last:pb-0">' +
          '<span class="absolute left-0 top-1 w-3.5 h-3.5 rounded-full bg-[#12100E] border border-[#D8B573] flex items-center justify-center text-[9px] text-[#D8B573] font-bold">' +
            (i + 1) +
          '</span>' +
          (i < node.mechanismSteps.length - 1
            ? '<span class="absolute left-[6.5px] top-4 bottom-0 w-px bg-[#5E4826]"></span>'
            : '') +
          '<div class="text-[11.5px] font-bold text-[#D8B573] tracking-wide mb-0.5">' + escapeHtml(step.label) + '</div>' +
          '<p class="text-[13px] leading-relaxed text-[#DDD2BE]">' + escapeHtml(step.text) + '</p>' +
        '</div>'
      );
    }).join('');

    var soil = node.modernSoil || {};
    var stitch = node.stitching || {};
    var rev = node.revelation || {};

    els.detailScrollBody.innerHTML =
      '<!-- 标题头 -->' +
      '<div class="space-y-2 pb-2">' +
        '<div class="flex items-center gap-2">' +
          '<span class="cinnabar-seal text-[10px] px-2 py-0.5 rounded-sm font-semibold">当代症状</span>' +
          '<span class="text-[11.5px] text-[#8C8275]">' + escapeHtml(node.era) + '</span>' +
        '</div>' +
        '<h2 class="font-serif-cn text-[22px] font-bold text-[#1E1B18] leading-snug">' +
          escapeHtml(node.painTag) +
        '</h2>' +
        '<div class="flex flex-wrap gap-1.5 pt-0.5">' + badgesHtml + '</div>' +
      '</div>' +

      '<!-- 第一重：现实表象（你以为的自己） -->' +
      '<section class="folio-frame bg-[#FAF7F0] p-4 rounded-sm space-y-2.5">' +
        '<div class="flex items-center justify-between">' +
          '<span class="font-serif-cn text-[14px] font-bold text-[#1E1B18]">一 · 现实表象（你以为的自己）</span>' +
          '<span class="text-[10px] tracking-widest text-[#8C8275] uppercase">SURFACE</span>' +
        '</div>' +
        '<blockquote class="text-[13.5px] leading-relaxed text-[#5C544B] pl-3 border-l-2 border-[#9E2A2B] italic">' +
          '“' + escapeHtml(node.surfaceQuote) + '”' +
        '</blockquote>' +
        '<p class="text-[13.5px] leading-[1.75] text-[#2C2722]">' +
          escapeHtml(node.surfaceDetail) +
        '</p>' +
      '</section>' +

      '<!-- 第二重：当代土壤（今天为何会再次滋生？） -->' +
      '<section class="folio-frame bg-[#FAF7F0] border-t-2 border-t-[#9E2A2B] p-4 rounded-sm space-y-3">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="font-serif-cn text-[14px] font-bold text-[#9E2A2B]">二 · 当代土壤：今天为何会再次滋生？</span>' +
          '<span class="text-[10px] tracking-widest text-[#8C8275] uppercase shrink-0">SOIL</span>' +
        '</div>' +
        '<p class="text-[12px] text-[#5C544B] leading-relaxed">' +
          '历史暗线只是埋在文化基因里的火种，真正让哪怕未读史的当代学生也在今天被它灼伤的，是当下三重现实诱因的共振：' +
        '</p>' +
        '<div class="space-y-2.5">' +
          '<div class="bg-[#F4EFE4] border border-[#DDD2BE] p-3 rounded-sm space-y-1.5">' +
            '<span class="inline-block text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#9E2A2B]/10 text-[#9E2A2B] border border-[#9E2A2B]/30">【代际传导】家庭生存经验交棒</span>' +
            '<p class="text-[13px] leading-[1.72] text-[#2C2722]">' + escapeHtml(soil.intergenerational) + '</p>' +
          '</div>' +
          '<div class="bg-[#F4EFE4] border border-[#DDD2BE] p-3 rounded-sm space-y-1.5">' +
            '<span class="inline-block text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#1A1714] text-[#D8B573] border border-[#B48A46]/50">【宏观大环境】评价筛选与周期挤压</span>' +
            '<p class="text-[13px] leading-[1.72] text-[#2C2722]">' + escapeHtml(soil.macroEnv) + '</p>' +
          '</div>' +
          '<div class="bg-[#F4EFE4] border border-[#DDD2BE] p-3 rounded-sm space-y-1.5">' +
            '<span class="inline-block text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#EBE3D3] text-[#7A5C2A] border border-[#B48A46]/45">【周围微环境】同辈对比与社交共振</span>' +
            '<p class="text-[13px] leading-[1.72] text-[#2C2722]">' + escapeHtml(soil.microEnv) + '</p>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<!-- 暗线牵引分隔符 -->' +
      '<div class="flex flex-col items-center py-1 text-[#7A5C2A]">' +
        '<div class="w-px h-4 bg-[#B48A46]/60"></div>' +
        '<span class="font-serif-cn text-[11px] tracking-[0.2em] px-3 py-1 rounded-full border border-[#B48A46]/40 bg-[#EFE7D6]">' +
          '▼ 穿透当下土壤 · 溯源千年暗线 ▼' +
        '</span>' +
        '<div class="w-px h-4 bg-[#B48A46]/60"></div>' +
      '</div>' +

      '<!-- 第三重：历史暗线（底层基因与驱动机制） -->' +
      '<section class="obsidian-card p-4 rounded-sm space-y-3">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="font-serif-cn text-[14px] font-bold text-[#D8B573]">三 · 历史暗线（千年之前的制度微调）</span>' +
          '<span class="gold-seal text-[11px] px-2 py-0.5 rounded-sm font-serif-cn">' + escapeHtml(node.dynasty) + '</span>' +
        '</div>' +
        '<h3 class="font-serif-cn text-[17px] font-bold text-[#F4EFE4] leading-snug">' +
          escapeHtml(node.historyTitle) +
        '</h3>' +
        '<div class="text-[11.5px] text-[#B48A46] border-b border-[#3A3228] pb-2">' +
          '文献出处：' + escapeHtml(node.historySource) +
        '</div>' +
        '<p class="text-[13.5px] leading-[1.78] text-[#E6DEC9]">' +
          escapeHtml(node.historyDetail) +
        '</p>' +
        '<div class="pt-3 border-t border-[#3A3228] space-y-2.5">' +
          '<div class="text-[12px] font-serif-cn font-bold tracking-wider text-[#D8B573]">' +
            '暗线驱动机制 · 基因如何演变为今日惯性' +
          '</div>' +
          '<div class="pt-0.5">' + stepsHtml + '</div>' +
        '</div>' +
      '</section>' +

      '<!-- 第四重：千年缝合：剥离异化，接回初衷 -->' +
      '<section class="folio-frame bg-[#FAF7F0] border-t-2 border-t-[#B48A46] p-4 rounded-sm space-y-3">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="font-serif-cn text-[14px] font-bold text-[#7A5C2A]">四 · 千年缝合：剥离异化，接回初衷</span>' +
          '<span class="text-[10px] tracking-widest text-[#8C8275] uppercase shrink-0">HEALING</span>' +
        '</div>' +
        '<div class="space-y-2.5">' +
          '<div class="pl-3 border-l-2 border-[#B48A46]">' +
            '<div class="text-[11.5px] font-bold text-[#7A5C2A] mb-0.5">诞生初衷 · 它原本想守护什么</div>' +
            '<p class="text-[13.5px] leading-[1.72] text-[#2C2722]">' + escapeHtml(stitch.originalIntent) + '</p>' +
          '</div>' +
          '<div class="pl-3 border-l-2 border-[#9E2A2B]/65">' +
            '<div class="text-[11.5px] font-bold text-[#9E2A2B] mb-0.5">异化转折 · 它后来如何变成枷锁</div>' +
            '<p class="text-[13.5px] leading-[1.72] text-[#2C2722]">' + escapeHtml(stitch.alienation) + '</p>' +
          '</div>' +
          '<div class="bg-[#EFE7D6]/85 p-3 rounded-sm border border-[#D8CEBC]">' +
            '<div class="text-[11.5px] font-bold text-[#1E1B18] mb-1">与史和解 · 剥离与接回</div>' +
            '<p class="text-[13.5px] leading-[1.75] text-[#1E1B18] font-medium">' + escapeHtml(stitch.reconcile) + '</p>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<!-- 第五重：启示录：写给当今与未来的你 -->' +
      '<section class="obsidian-card p-4 rounded-sm space-y-3">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="font-serif-cn text-[14px] font-bold text-[#D8B573]">五 · 启示录：写给当今与未来的你</span>' +
          '<span class="text-[10px] tracking-widest text-[#B48A46] uppercase shrink-0">FUTURE</span>' +
        '</div>' +
        '<p class="text-[13.5px] leading-[1.78] text-[#E6DEC9]">' +
          escapeHtml(rev.insight) +
        '</p>' +
        '<div class="bg-[#12100E] border border-[#B48A46]/60 p-3.5 rounded-sm space-y-1.5">' +
          '<div class="text-[11px] font-bold tracking-[0.18em] text-[#E26D6E]">【启示箴言】</div>' +
          '<p class="font-serif-cn text-[15px] leading-[1.7] font-bold text-[#D8B573]">' +
            escapeHtml(rev.motto) +
          '</p>' +
        '</div>' +
      '</section>' +

      '<!-- 执线缝合此卷互动仪式 -->' +
      renderStitchRitualMarkup(node, isStitched);

    // 更新上下篇翻页状态
    els.btnPrevNode.disabled = idx <= 0;
    els.btnNextNode.disabled = idx >= config.nodes.length - 1;
    els.detailScrollBody.scrollTop = 0;
  }

  function handleStitchRitual() {
    var node = getNodeById(state.activeNodeId);
    if (!node) return;

    storage.markNodeStitched(node.id);
    renderHeaderStatus();
    renderPainView();
    renderTimelineView();

    // 详情页内部触发金线缝合与朱砂盖章动效，不重置滚动位置
    var card = document.getElementById('stitch-ritual-card');
    var body = document.getElementById('stitch-ritual-body');
    if (card && body) {
      card.classList.add('is-stitched');
      body.innerHTML =
        '<div class="flex items-center justify-between gap-3 pt-1">' +
          '<div class="text-[12.5px] text-[#5C544B] leading-relaxed">' +
            '金线已合，你已剥离此卷千年异化，接回初衷。' +
          '</div>' +
          '<span id="ritual-card-seal" class="cinnabar-ritual-seal is-stamping font-serif-cn text-[12px] px-2.5 py-1 rounded-sm font-bold shrink-0">' +
            '已缝合·得启示' +
          '</span>' +
        '</div>';
    }

    updateDetailHeaderSeal(true, true);
    showToast('✦ 金线已合，已记入「已启示」图鉴');
  }

  function openNodeDetail(nodeId) {
    var node = getNodeById(nodeId);
    if (!node) return;

    if (!canAccessNode(node)) {
      openUnlockModal(node);
      return;
    }

    state.activeNodeId = node.id;
    storage.markNodeRead(node.id);
    renderHeaderStatus();
    renderPainView();

    renderDetailContent(node);
    els.detailDrawer.classList.add('is-open');
    els.detailDrawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDetailDrawer() {
    els.detailDrawer.classList.remove('is-open');
    els.detailDrawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openUnlockModal(targetNode) {
    state.pendingUnlockNodeId = targetNode ? targetNode.id : null;

    if (targetNode) {
      els.unlockTargetDynasty.textContent = '目标节点 · ' + targetNode.dynasty + '代';
      els.unlockTargetDesc.textContent =
        '你正在查看「' + targetNode.painTag + '」。输入解锁码即可永久启封宋、明、清及全部 [PRO 完整图谱] 档案。';
    } else {
      els.unlockTargetDynasty.textContent = '完整图谱启封';
      els.unlockTargetDesc.textContent =
        '输入解锁码即可永久查阅全部 [PRO 完整图谱] 档案，并支持高清诊断海报生成分享。';
    }

    els.unlockCodeInput.value = '';
    els.unlockErrorMsg.classList.add('hidden');
    els.unlockCodeInput.classList.remove('animate-shake', 'border-[#E26D6E]');
    els.unlockModal.classList.add('is-open');
    els.unlockModal.setAttribute('aria-hidden', 'false');

    setTimeout(function () {
      els.unlockCodeInput.focus();
    }, 60);
  }

  function closeUnlockModal() {
    els.unlockModal.classList.remove('is-open');
    els.unlockModal.setAttribute('aria-hidden', 'true');
  }

  function handleUnlockSubmit(event) {
    event.preventDefault();
    var raw = els.unlockCodeInput.value || '';
    var normalized = raw.trim().toUpperCase();
    var expected = config.appMeta.proUnlockCode.toUpperCase();

    if (normalized !== expected) {
      els.unlockErrorMsg.classList.remove('hidden');
      els.unlockCodeInput.classList.remove('animate-shake');
      void els.unlockCodeInput.offsetWidth;
      els.unlockCodeInput.classList.add('animate-shake', 'border-[#E26D6E]');
      return;
    }

    storage.unlockPro();
    closeUnlockModal();
    renderAll();
    showToast('✦ 已永久启封 [PRO 完整图谱]');

    if (state.pendingUnlockNodeId) {
      var targetId = state.pendingUnlockNodeId;
      state.pendingUnlockNodeId = null;
      openNodeDetail(targetId);
    }
  }

  function triggerPosterForActiveNode() {
    var node = getNodeById(state.activeNodeId);
    if (!node) return;

    var originalLabel = els.posterBtnLabel.textContent;
    els.btnGeneratePoster.disabled = true;
    els.posterBtnLabel.textContent = '正在拓印启示海报...';

    poster.generatePoster(node)
      .catch(function (err) {
        showToast(err && err.message ? err.message : '海报生成失败，请稍后重试');
      })
      .finally(function () {
        els.btnGeneratePoster.disabled = false;
        els.posterBtnLabel.textContent = originalLabel;
      });
  }

  function bindEvents() {
    // 顶部视角切换
    els.tabPain.addEventListener('click', function () {
      state.currentView = 'pain';
      renderTabs();
    });

    els.tabTimeline.addEventListener('click', function () {
      state.currentView = 'timeline';
      renderTabs();
    });

    // 顶部状态徽章
    els.headerProBadge.addEventListener('click', function () {
      if (!storage.isProUnlocked()) {
        openUnlockModal(null);
      } else {
        showToast('已永久解锁全部图谱档案');
      }
    });

    // 事件委托：痛点卡片、时间轴朝代筛选及「执线缝合」仪式按钮
    document.addEventListener('click', function (e) {
      var stitchBtn = e.target.closest('#btn-stitch-ritual');
      if (stitchBtn) {
        handleStitchRitual();
        return;
      }

      var nodeEl = e.target.closest('.node-trigger');
      if (nodeEl) {
        var nodeId = nodeEl.getAttribute('data-node-id');
        if (nodeId) {
          openNodeDetail(nodeId);
        }
        return;
      }

      var dynastyBtn = e.target.closest('.dynasty-filter-btn');
      if (dynastyBtn) {
        state.selectedDynasty = dynastyBtn.getAttribute('data-dynasty') || 'ALL';
        renderTimelineView();
      }
    });

    // 详情抽屉导航与关闭
    els.btnCloseDetail.addEventListener('click', closeDetailDrawer);

    els.btnPrevNode.addEventListener('click', function () {
      var cur = getNodeById(state.activeNodeId);
      if (!cur) return;
      var idx = config.nodes.indexOf(cur);
      if (idx > 0) {
        openNodeDetail(config.nodes[idx - 1].id);
      }
    });

    els.btnNextNode.addEventListener('click', function () {
      var cur = getNodeById(state.activeNodeId);
      if (!cur) return;
      var idx = config.nodes.indexOf(cur);
      if (idx > -1 && idx < config.nodes.length - 1) {
        openNodeDetail(config.nodes[idx + 1].id);
      }
    });

    // 海报触发
    els.btnGeneratePoster.addEventListener('click', triggerPosterForActiveNode);
    els.btnTopPoster.addEventListener('click', triggerPosterForActiveNode);

    // PRO 解锁弹窗
    els.unlockForm.addEventListener('submit', handleUnlockSubmit);
    els.btnCloseUnlock.addEventListener('click', closeUnlockModal);
    els.unlockModal.addEventListener('click', function (e) {
      if (e.target === els.unlockModal) {
        closeUnlockModal();
      }
    });
    els.btnAutofillCode.addEventListener('click', function () {
      els.unlockCodeInput.value = config.appMeta.proUnlockCode;
      els.unlockErrorMsg.classList.add('hidden');
      els.unlockCodeInput.classList.remove('border-[#E26D6E]');
      els.unlockCodeInput.focus();
    });

    // 开发者重置测试状态
    els.btnResetPro.addEventListener('click', function () {
      storage.resetProForTest();
      if (els.detailDrawer.classList.contains('is-open')) {
        closeDetailDrawer();
      }
      renderAll();
      showToast('已恢复初始状态：前 3 免费 + 后 3 PRO 锁定');
    });

    // Esc 快捷退出
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (document.getElementById('poster-modal').classList.contains('is-open')) {
        poster.closePosterModal();
      } else if (els.unlockModal.classList.contains('is-open')) {
        closeUnlockModal();
      } else if (els.detailDrawer.classList.contains('is-open')) {
        closeDetailDrawer();
      }
    });
  }

  function renderAll() {
    renderHeaderStatus();
    renderTabs();
    renderPainView();
    renderTimelineView();
  }

  function init() {
    cacheElements();
    bindEvents();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
