(function() {
  var PLAYED_KEY = 'intro_played';

  if (sessionStorage.getItem(PLAYED_KEY)) {
    var ov = document.getElementById('introOverlay');
    if (ov) { ov.classList.add('hidden'); ov.style.display = 'none'; }
    window.__introActive = false;
    return;
  }

  window.__introActive = true;

  var canvas = document.getElementById('introCanvas');
  var overlay = document.getElementById('introOverlay');
  var ctx = canvas.getContext('2d');

  var HERB_NAMES = [
    '\u4EBA\u53C2', '\u5F53\u5F52', '\u9EC4\u8302', '\u91D1\u94F6\u82B1',
    '\u7518\u8349', '\u67B8\u675E', '\u7075\u829D', '\u4E09\u4E03',
    '\u4E39\u53C2', '\u9EC4\u8FDE', '\u5DDD\u828E', '\u767D\u672F',
    '\u830F\u82D3', '\u767D\u828D', '\u9648\u76AE', '\u534A\u590F',
    '\u9EBB\u9EC4', '\u6842\u679D', '\u67F4\u80E1', '\u8FDE\u7FD8',
    '\u7EA2\u82B1', '\u5927\u9EC4', '\u9644\u5B50', '\u4E94\u5473\u5B50',
    '\u9E7F\u8338', '\u7267\u7AF9', '\u5C71\u836F', '\u5510\u53E4\u7279',
    '\u8F66\u524D\u5B50', '\u77F3\u659B', '\u5DDD\u68F0', '\u6C89\u9999'
  ];

  var TECH_BLUE = '#00d4ff';
  var TECH_CYAN = '#48cae4';
  var TECH_DEEP = '#0077b6';
  var GOLD = '#c9a96e';
  var GOLD_LIGHT = '#f0d898';
  var WHITE = '#e8f4f8';

  var W, H, startTime = 0, animationId;
  var particles = [];
  var nodes = [];
  var herbs = [];
  var scanY = 0;
  var particleCount = 200;
  var nodeCount = 40;
  var totalDuration = 3200;

  function resize() {
    W = window.innerWidth || 1920;
    H = window.innerHeight || 1080;
    if (W <= 0) W = 1920;
    if (H <= 0) H = 1080;
    canvas.width = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);
  }

  function initScene() {
    var isMobile = W < 768;
    particleCount = isMobile ? 80 : 200;
    nodeCount = isMobile ? 20 : 40;
    totalDuration = isMobile ? 2800 : 3200;

    particles = [];
    for (var i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.5 - 0.3,
        size: 0.8 + Math.random() * 1.8,
        alpha: 0.3 + Math.random() * 0.5,
        color: Math.random() > 0.6 ? TECH_BLUE : TECH_CYAN,
        trail: []
      });
    }

    nodes = [];
    for (var j = 0; j < nodeCount; j++) {
      nodes.push({
        x: W * 0.15 + Math.random() * W * 0.7,
        y: H * 0.15 + Math.random() * H * 0.7,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.04,
        size: 1.5 + Math.random() * 2,
        alpha: 0.4 + Math.random() * 0.4
      });
    }

    herbs = [];
    for (var k = 0; k < 40; k++) {
      var nameIdx = Math.floor(Math.random() * HERB_NAMES.length);
      var xPos = W * 0.05 + Math.random() * W * 0.9;
      var yPos;
      var titleTop = H * 0.28;
      var titleBottom = H * 0.55;
      var avoidCenter = W > 480;
      if (avoidCenter) {
        do {
          yPos = H * 0.04 + Math.random() * H * 0.88;
        } while (yPos > titleTop && yPos < titleBottom);
      } else {
        yPos = H * 0.04 + Math.random() * H * 0.88;
      }
      herbs.push({
        name: HERB_NAMES[nameIdx],
        x: xPos,
        y: yPos,
        alpha: 0,
        targetAlpha: isMobile ? (0.65 + Math.random() * 0.25) : (0.75 + Math.random() * 0.25),
        appearTime: 100 + Math.random() * 1000,
        fadeTime: 2200 + Math.random() * 700,
        size: isMobile ? (12 + Math.random() * 12) : (22 + Math.random() * 20),
        active: false,
        done: false
      });
    }
  }

  function drawDotGrid() {
    var spacing = 36;
    ctx.fillStyle = 'rgba(0,160,200,0.06)';
    for (var x = spacing; x < W; x += spacing) {
      for (var y = spacing; y < H; y += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawScanLine(y, alpha) {
    if (alpha < 0.01) return;
    var grad = ctx.createLinearGradient(0, y - 40, 0, y + 40);
    grad.addColorStop(0, 'rgba(0,212,255,0)');
    grad.addColorStop(0.4, 'rgba(0,212,255,' + (alpha * 0.15) + ')');
    grad.addColorStop(0.5, 'rgba(0,212,255,' + (alpha * 0.35) + ')');
    grad.addColorStop(0.6, 'rgba(0,212,255,' + (alpha * 0.15) + ')');
    grad.addColorStop(1, 'rgba(0,212,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y - 40, W, 82);
  }

  function drawHUD() {
    var alpha = 0.12;
    ctx.strokeStyle = 'rgba(0,180,216,' + alpha + ')';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    ctx.strokeStyle = 'rgba(0,180,216,' + (alpha * 0.6) + ')';
    ctx.lineWidth = 0.3;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    var cornerLen = 28;
    ctx.strokeStyle = 'rgba(0,212,255,' + (alpha * 2) + ')';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(16, 16 + cornerLen); ctx.lineTo(16, 16); ctx.lineTo(16 + cornerLen, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - 16 - cornerLen, 16); ctx.lineTo(W - 16, 16); ctx.lineTo(W - 16, 16 + cornerLen); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, H - 16 - cornerLen); ctx.lineTo(16, H - 16); ctx.lineTo(16 + cornerLen, H - 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - 16 - cornerLen, H - 16); ctx.lineTo(W - 16, H - 16); ctx.lineTo(W - 16, H - 16 - cornerLen); ctx.stroke();

    ctx.fillStyle = 'rgba(0,212,255,' + (alpha * 1.5) + ')';
    ctx.font = '10px "Consolas","Courier New",monospace';
    ctx.textAlign = 'left';
    ctx.fillText('TCM HERB SYSTEM v3.0', 28, 42);
    ctx.textAlign = 'right';
    ctx.fillText('NODES: ' + nodeCount, W - 28, 42);
  }

  function drawNodeConnections() {
    for (var i = 0; i < nodes.length; i++) {
      for (var j = i + 1; j < nodes.length; j++) {
        var dx = nodes[i].x - nodes[j].x;
        var dy = nodes[i].y - nodes[j].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var maxDist = 160;
        if (dist < maxDist) {
          var alpha = (1 - dist / maxDist) * 0.12;
          ctx.strokeStyle = 'rgba(0,200,240,' + alpha + ')';
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function drawNodes(progress) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.pulse += n.pulseSpeed;
      var pulseR = 1 + Math.sin(n.pulse) * 0.4;
      var alpha = n.alpha * (0.5 + progress * 0.5);

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.size * pulseR * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,200,240,' + (alpha * 0.2) + ')';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.size * pulseR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,212,255,' + alpha + ')';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.size * pulseR * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + (alpha * 0.7) + ')';
      ctx.fill();
    }
  }

  function drawParticles(progress) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      p.trail.push({ x: p.x, y: p.y, life: 1 });
      if (p.trail.length > 6) p.trail.shift();

      for (var t = 0; t < p.trail.length; t++) {
        p.trail[t].life -= 0.18;
        if (p.trail[t].life > 0) {
          var ta = p.alpha * p.trail[t].life * 0.4;
          var ts = p.size * (0.3 + p.trail[t].life * 0.7);
          ctx.beginPath();
          ctx.arc(p.trail[t].x, p.trail[t].y, ts, 0, Math.PI * 2);
          ctx.fillStyle = p.color.replace(')', ',' + ta + ')').replace('rgb', 'rgba');
          if (p.color === TECH_BLUE) ctx.fillStyle = 'rgba(0,212,255,' + ta + ')';
          else ctx.fillStyle = 'rgba(72,202,228,' + ta + ')';
          ctx.fill();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;

      if (p.size > 1.2) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (p.alpha * 0.5) + ')';
        ctx.fill();
      }
    }
  }

  function drawHerbNames(progress) {
    for (var i = 0; i < herbs.length; i++) {
      var h = herbs[i];
      if (!h.active && startTime > 0) {
        var elapsed = performance.now() - startTime;
        if (elapsed >= h.appearTime) h.active = true;
      }
      if (!h.active) continue;
      if (h.done) continue;

      if (startTime > 0) {
        var elapsed = performance.now() - startTime;
        if (elapsed >= h.fadeTime) {
          h.done = true;
          continue;
        }
        var fadeProgress = Math.min(1, (elapsed - h.appearTime) / 400);
        h.alpha = h.targetAlpha * fadeProgress;
        if (elapsed > h.fadeTime - 400) {
          h.alpha = h.targetAlpha * (1 - (elapsed - (h.fadeTime - 400)) / 400);
        }
      }

      if (h.alpha < 0.01) continue;

      var textAlpha = h.alpha * (0.5 + progress * 0.5);
      ctx.save();
      ctx.globalAlpha = textAlpha;
      ctx.font = 'bold ' + h.size + 'px "PingFang SC","Microsoft YaHei","SimHei",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      var glowAlpha = textAlpha * 0.15;
      ctx.shadowColor = 'rgba(0,200,240,' + glowAlpha + ')';
      ctx.shadowBlur = 2;

      ctx.fillStyle = GOLD_LIGHT;
      ctx.fillText(h.name, h.x, h.y);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = textAlpha * 0.55;
      ctx.fillText(h.name, h.x, h.y);
      ctx.restore();
    }
  }

  function drawProgressBar(progress) {
    var barW = Math.min(360, W * 0.5);
    var barH = 2;
    var barX = (W - barW) / 2;
    var barY = H - 48;

    ctx.fillStyle = 'rgba(0,180,216,0.15)';
    ctx.fillRect(barX, barY, barW, barH);

    var fillW = barW * progress;
    var grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    grad.addColorStop(0, TECH_BLUE);
    grad.addColorStop(0.5, TECH_CYAN);
    grad.addColorStop(1, GOLD);
    ctx.fillStyle = grad;
    ctx.fillRect(barX, barY, fillW, barH);

    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(barX + fillW, barY + barH / 2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0,212,255,0.6)';
    ctx.font = '11px "Consolas","Courier New",monospace';
    ctx.textAlign = 'center';
    var pct = Math.round(progress * 100);
    ctx.fillText('LOADING ' + pct + '%', W / 2, barY - 12);
  }

  function drawTitle(progress) {
    var alpha = Math.min(1, progress * 2);
    if (alpha < 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    var titleY = H * 0.38;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    var titleFontSize = W < 480 ? 20 : (W < 768 ? 28 : 42);
    var subtitleFontSize = W < 480 ? 10 : 14;
    var creditFontSize = W < 480 ? 10 : 12;

    ctx.font = 'bold ' + titleFontSize + 'px "PingFang SC","Microsoft YaHei","SimHei",sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,' + (alpha * 0.9) + ')';
    ctx.shadowColor = 'rgba(0,212,255,' + (alpha * 0.3) + ')';
    ctx.shadowBlur = 8;
    ctx.fillText('\u667A\u80FD\u836F\u7269\u8BC6\u522B\u7CFB\u7EDF', W / 2, titleY);

    ctx.shadowBlur = 0;
    ctx.font = subtitleFontSize + 'px "Consolas","Courier New",monospace';
    ctx.fillStyle = 'rgba(0,212,255,' + (alpha * 0.7) + ')';
    ctx.fillText('TRADITIONAL CHINESE MEDICINE', W / 2, titleY + (W < 480 ? 24 : 36));

    var lineW = W < 480 ? 120 : 200;
    var lineY = titleY + (W < 480 ? 44 : 60);
    var lineGrad = ctx.createLinearGradient(W / 2 - lineW / 2, 0, W / 2 + lineW / 2, 0);
    lineGrad.addColorStop(0, 'rgba(0,212,255,0)');
    lineGrad.addColorStop(0.2, 'rgba(0,212,255,' + (alpha * 0.5) + ')');
    lineGrad.addColorStop(0.5, 'rgba(201,169,110,' + (alpha * 0.6) + ')');
    lineGrad.addColorStop(0.8, 'rgba(0,212,255,' + (alpha * 0.5) + ')');
    lineGrad.addColorStop(1, 'rgba(0,212,255,0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - lineW / 2, lineY);
    ctx.lineTo(W / 2 + lineW / 2, lineY);
    ctx.stroke();

    ctx.fillStyle = 'rgba(201,169,110,' + (alpha * 0.5) + ')';
    ctx.font = creditFontSize + 'px "PingFang SC","Microsoft YaHei","SimHei",sans-serif';
    ctx.fillText('\u5357\u9633\u533B\u4E13\u53C2\u8D5B\u9879\u76EE', W / 2, lineY + (W < 480 ? 16 : 22));

    ctx.restore();
  }

  function animate(timestamp) {
    if (!startTime) startTime = timestamp;
    var elapsed = timestamp - startTime;
    var progress = Math.min(elapsed / totalDuration, 1);

    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#050d14';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(5,20,40,0.3)';
    ctx.fillRect(0, 0, W, H);

    drawDotGrid();

    scanY = (scanY + 2.5) % (H + 100);
    drawScanLine(scanY - 50, 0.5);
    if (scanY - 50 < 0) {
      drawScanLine(H + scanY - 50, 0.5);
    }

    drawNodeConnections();
    drawNodes(progress);
    drawParticles(progress);
    drawTitle(progress);
    drawHerbNames(progress);
    drawHUD();
    drawProgressBar(progress);

    if (progress < 1) {
      animationId = requestAnimationFrame(animate);
    } else {
      finishIntro();
    }
  }

  function finishIntro() {
    window.__introActive = false;
    cancelAnimationFrame(animationId);
    overlay.classList.add('fade-out');
    setTimeout(function() {
      overlay.classList.add('hidden');
      overlay.style.display = 'none';
      document.body.style.overflow = '';
      if (typeof init === 'function') {
        init();
      }
    }, 500);
    sessionStorage.setItem(PLAYED_KEY, '1');
  }

  document.body.style.overflow = 'hidden';
  resize();
  initScene();
  animationId = requestAnimationFrame(animate);
})();