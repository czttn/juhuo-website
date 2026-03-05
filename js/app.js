/**
 * 剧火 JuHuo - 主应用逻辑
 * 技术栈：jQuery + Bootstrap 5 + Swiper.js
 */

$(function () {
  'use strict';

  // ========================================
  // 全局变量与工具函数
  // ========================================
  var dramasData = [];
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';

  /**
   * 加载短剧数据
   */
  function loadDramas(callback) {
    $.getJSON('data/dramas.json')
      .done(function (data) {
        dramasData = data;
        if (typeof callback === 'function') callback(data);
      })
      .fail(function () {
        console.error('无法加载短剧数据');
      });
  }

  /**
   * 生成短剧卡片 HTML
   */
  function createDramaCard(drama, animDelay) {
    var delay = animDelay || 0;
    return (
      '<div class="col-6 col-md-4 col-lg-3 col-xl-2 animate__animated animate__fadeInUp" style="animation-delay:' + delay + 'ms">' +
        '<a href="player.html?id=' + drama.id + '" class="text-decoration-none">' +
          '<div class="drama-card" data-testid="drama-card-' + drama.id + '">' +
            '<div class="card-cover">' +
              '<img src="' + escapeHtml(drama.cover) + '" alt="' + escapeHtml(drama.title) + '" loading="lazy">' +
              '<div class="play-overlay"><i class="bi bi-play-circle-fill"></i></div>' +
              '<span class="badge-popularity"><i class="bi bi-fire"></i> ' + formatPopularity(drama.popularity) + '</span>' +
              '<span class="badge-episodes">全' + drama.totalEpisodes + '集</span>' +
            '</div>' +
            '<div class="card-body">' +
              '<div class="card-title" title="' + escapeHtml(drama.title) + '">' + escapeHtml(drama.title) + '</div>' +
              '<div class="card-meta">' +
                '<span>' + escapeHtml(drama.category) + '</span>' +
                '<span>' + drama.updateTime + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</a>' +
      '</div>'
    );
  }

  /**
   * 生成推荐卡片（播放页侧边栏用）
   */
  function createRecommendCard(drama) {
    return (
      '<a href="player.html?id=' + drama.id + '" class="text-decoration-none d-flex mb-3 recommend-item" data-testid="recommend-card-' + drama.id + '">' +
        '<div style="width:100px;min-width:100px;height:140px;border-radius:var(--radius-sm);overflow:hidden;margin-right:0.8rem;">' +
          '<img src="' + escapeHtml(drama.cover) + '" alt="' + escapeHtml(drama.title) + '" ' +
            'style="width:100%;height:100%;object-fit:cover;" loading="lazy">' +
        '</div>' +
        '<div class="d-flex flex-column justify-content-center">' +
          '<div style="font-weight:600;font-size:0.95rem;margin-bottom:0.3rem;color:var(--text-primary);">' + escapeHtml(drama.title) + '</div>' +
          '<div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:0.2rem;">' + escapeHtml(drama.category) + ' · 全' + drama.totalEpisodes + '集</div>' +
          '<div style="font-size:0.8rem;color:var(--accent-primary);"><i class="bi bi-fire"></i> ' + formatPopularity(drama.popularity) + '</div>' +
        '</div>' +
      '</a>'
    );
  }

  /**
   * 格式化热度数字
   */
  function formatPopularity(num) {
    if (num >= 10000) return (num / 10000).toFixed(1) + '万';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  }

  /**
   * HTML 转义防止 XSS
   */
  function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /**
   * 获取 URL 参数
   */
  function getUrlParam(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  // ========================================
  // 搜索功能（全局）
  // ========================================
  function initSearch() {
    var $input = $('#searchInput');
    var $btn = $('#searchBtn');

    function doSearch() {
      var keyword = $.trim($input.val());
      if (keyword.length > 0 && keyword.length <= 100) {
        window.location.href = 'search.html?q=' + encodeURIComponent(keyword);
      }
    }

    $btn.on('click', doSearch);
    $input.on('keypress', function (e) {
      if (e.which === 13) {
        e.preventDefault();
        doSearch();
      }
    });

    // 如果在搜索页，回填关键词
    var q = getUrlParam('q');
    if (q) {
      $input.val(q);
    }
  }

  // ========================================
  // 首页逻辑
  // ========================================
  function initHomePage() {
    loadDramas(function (dramas) {
      // 轮播：取热度前 3
      var topDramas = dramas.slice().sort(function (a, b) { return b.popularity - a.popularity; }).slice(0, 3);
      var slidesHtml = '';
      $.each(topDramas, function (i, drama) {
        slidesHtml +=
          '<div class="swiper-slide">' +
            '<img class="slide-bg" src="' + escapeHtml(drama.cover) + '" alt="' + escapeHtml(drama.title) + '">' +
            '<div class="slide-content">' +
              '<div class="slide-title">' + escapeHtml(drama.title) + '</div>' +
              '<div class="slide-desc">' + escapeHtml(drama.description) + '</div>' +
              '<a href="player.html?id=' + drama.id + '" class="btn-play"><i class="bi bi-play-fill"></i> 立即观看</a>' +
            '</div>' +
          '</div>';
      });
      $('#heroSlides').html(slidesHtml);

      // 初始化 Swiper
      new Swiper('.heroSwiper', {
        loop: true,
        autoplay: { delay: 4000, disableOnInteraction: false },
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        effect: 'fade',
        fadeEffect: { crossFade: true }
      });

      // 热门短剧：按热度排序，取前 6
      var popular = dramas.slice().sort(function (a, b) { return b.popularity - a.popularity; }).slice(0, 6);
      var popularHtml = '';
      $.each(popular, function (i, drama) {
        popularHtml += createDramaCard(drama, i * 80);
      });
      $('#popularList').html(popularHtml);

      // 最近更新：按更新时间排序，取前 6
      var latest = dramas.slice().sort(function (a, b) { return new Date(b.updateTime) - new Date(a.updateTime); }).slice(0, 6);
      var latestHtml = '';
      $.each(latest, function (i, drama) {
        latestHtml += createDramaCard(drama, i * 80);
      });
      $('#latestList').html(latestHtml);
    });
  }

  // ========================================
  // 分类页逻辑
  // ========================================
  function initCategoryPage() {
    var currentSort = getUrlParam('sort') || 'popularity';
    var pageSize = 8;
    var currentShown = pageSize;

    loadDramas(function (dramas) {
      // 设置初始排序按钮状态
      $('.btn-filter').removeClass('active');
      $('.btn-filter[data-sort="' + currentSort + '"]').addClass('active');

      function renderList() {
        var sorted = dramas.slice().sort(function (a, b) {
          if (currentSort === 'updateTime') {
            return new Date(b.updateTime) - new Date(a.updateTime);
          }
          return b.popularity - a.popularity;
        });

        var visible = sorted.slice(0, currentShown);
        var html = '';
        $.each(visible, function (i, drama) {
          html += createDramaCard(drama, i * 60);
        });
        $('#categoryList').html(html);

        // 显示/隐藏加载更多按钮
        if (currentShown < sorted.length) {
          $('#loadMoreBtn').show();
        } else {
          $('#loadMoreBtn').hide();
        }
      }

      renderList();

      // 排序切换
      $('.btn-filter').on('click', function () {
        $('.btn-filter').removeClass('active');
        $(this).addClass('active');
        currentSort = $(this).data('sort');
        currentShown = pageSize;
        renderList();
      });

      // 加载更多
      $('#loadMoreBtn').on('click', function () {
        currentShown += pageSize;
        renderList();
      });
    });
  }

  // ========================================
  // 播放页逻辑
  // ========================================
  function initPlayerPage() {
    var dramaId = parseInt(getUrlParam('id'), 10);
    var epParam = parseInt(getUrlParam('ep'), 10) || 1;

    if (!dramaId) {
      window.location.href = 'index.html';
      return;
    }

    loadDramas(function (dramas) {
      var drama = null;
      for (var i = 0; i < dramas.length; i++) {
        if (dramas[i].id === dramaId) {
          drama = dramas[i];
          break;
        }
      }

      if (!drama) {
        window.location.href = 'index.html';
        return;
      }

      var currentEp = Math.min(Math.max(epParam, 1), drama.episodes.length);

      // 更新页面标题和面包屑
      document.title = drama.title + ' - 剧火 JuHuo';
      $('#breadcrumbTitle').text(drama.title);

      // 填充短剧信息
      $('#dramaTitle').text(drama.title);
      $('#dramaCategory').text(drama.category);
      $('#dramaDesc').text(drama.description);

      function playEpisode(epNum) {
        currentEp = epNum;
        var episode = drama.episodes[epNum - 1];
        if (!episode) return;

        // 更新视频源
        var $video = $('#videoPlayer');
        $video.find('source').attr('src', episode.url);
        $video[0].load();
        $video[0].play().catch(function() {
          // 自动播放可能被浏览器阻止，忽略错误
        });

        // 更新集数信息
        $('#dramaEpInfo').text('正在播放：第' + episode.ep + '集 - ' + episode.title + ' (' + episode.duration + ')');

        // 更新剧集按钮状态
        $('.episode-btn').removeClass('active');
        $('.episode-btn[data-ep="' + epNum + '"]').addClass('active');

        // 更新上一集/下一集按钮
        $('#prevEpBtn').prop('disabled', epNum <= 1);
        $('#nextEpBtn').prop('disabled', epNum >= drama.episodes.length);

        // 更新 URL（不刷新页面）
        var newUrl = 'player.html?id=' + drama.id + '&ep=' + epNum;
        window.history.replaceState(null, '', newUrl);
      }

      // 渲染剧集按钮
      var epHtml = '';
      $.each(drama.episodes, function (i, ep) {
        epHtml += '<button class="episode-btn' + (ep.ep === currentEp ? ' active' : '') + '" data-ep="' + ep.ep + '" data-testid="episode-btn-' + ep.ep + '">' +
          '第' + ep.ep + '集' +
        '</button>';
      });
      $('#episodeGrid').html(epHtml);

      // 剧集按钮点击
      $('#episodeGrid').on('click', '.episode-btn', function () {
        playEpisode(parseInt($(this).data('ep'), 10));
      });

      // 上一集/下一集
      $('#prevEpBtn').on('click', function () {
        if (currentEp > 1) playEpisode(currentEp - 1);
      });
      $('#nextEpBtn').on('click', function () {
        if (currentEp < drama.episodes.length) playEpisode(currentEp + 1);
      });

      // 视频播放结束自动下一集
      $('#videoPlayer').on('ended', function () {
        if (currentEp < drama.episodes.length) {
          playEpisode(currentEp + 1);
        }
      });

      // 播放当前集
      playEpisode(currentEp);

      // 相关推荐：同分类或随机，排除当前
      var recommends = dramas.filter(function (d) { return d.id !== drama.id; });
      // 优先同分类
      recommends.sort(function (a, b) {
        var aMatch = a.category === drama.category ? 1 : 0;
        var bMatch = b.category === drama.category ? 1 : 0;
        if (bMatch !== aMatch) return bMatch - aMatch;
        return b.popularity - a.popularity;
      });
      recommends = recommends.slice(0, 5);

      var recHtml = '';
      $.each(recommends, function (i, d) {
        recHtml += createRecommendCard(d);
      });
      $('#recommendList').html(recHtml);
    });
  }

  // ========================================
  // 搜索结果页逻辑
  // ========================================
  function initSearchPage() {
    var keyword = getUrlParam('q') || '';

    if (!keyword) {
      window.location.href = 'index.html';
      return;
    }

    // 显示搜索关键词（转义后）
    $('#searchKeyword').text(keyword);

    loadDramas(function (dramas) {
      var lowerKeyword = keyword.toLowerCase();
      var results = dramas.filter(function (d) {
        return d.title.toLowerCase().indexOf(lowerKeyword) !== -1 ||
               d.description.toLowerCase().indexOf(lowerKeyword) !== -1 ||
               d.category.toLowerCase().indexOf(lowerKeyword) !== -1;
      });

      if (results.length > 0) {
        $('#searchCount').text('找到 ' + results.length + ' 部相关短剧');
        var html = '';
        $.each(results, function (i, drama) {
          html += createDramaCard(drama, i * 80);
        });
        $('#searchResults').html(html);
        $('#noResults').hide();
      } else {
        $('#searchCount').text('');
        $('#searchResults').empty();
        $('#noResults').show();
      }
    });
  }

  // ========================================
  // 页面路由初始化
  // ========================================
  initSearch();

  if (currentPage === 'index.html' || currentPage === '' || currentPage === '/') {
    initHomePage();
  } else if (currentPage === 'category.html') {
    initCategoryPage();
  } else if (currentPage === 'player.html') {
    initPlayerPage();
  } else if (currentPage === 'search.html') {
    initSearchPage();
  }
});
