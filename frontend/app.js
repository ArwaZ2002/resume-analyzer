(() => {
  'use strict';
  const CHECK_ICON = '<svg class="f-icon green" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>';
  const WARN_ICON = '<svg class="f-icon amber" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>';
  const ARROW_ICON = '<svg class="f-icon accent" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>';
  const NAME_ICON = '<svg class="c-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  const EMAIL_ICON = '<svg class="c-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>';
  const PHONE_ICON = '<svg class="c-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
  const state = { selectedFile: null, lastData: null, matchData: null };
  const $ = (id) => document.getElementById(id);
  function esc(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }
  function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }
  function showAlert(msg, type) {
    const el = $('alert');
    el.textContent = msg;
    el.className = 'alert alert-' + (type || 'error') + ' visible';
  }
    function hideAlert() { $('alert').className = 'alert'; }

  function showMatchAlert(msg, type) {
    const el = $('matchAlert');
    el.textContent = msg;
    el.className = 'alert alert-' + (type || 'error') + ' visible';
  }
  function initTheme() {
    const stored = localStorage.getItem('ra-theme');
    const theme = stored || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(theme);
    // Clear job description box on page load/refresh and reset to Analyze mode
    $('jdInput').value = '';
    setMode('analyze');
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('themeIconSun').style.display = theme === 'dark' ? 'none' : '';
    $('themeIconMoon').style.display = theme === 'dark' ? '' : 'none';
  }
  $('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('ra-theme', next);
    applyTheme(next);
  });

  /* ---------- Mode toggle ---------- */
  $('tabAnalyze').addEventListener('click', () => setMode('analyze'));
  $('tabMatch').addEventListener('click', () => setMode('match'));

  function setMode(mode) {
    if (mode === 'analyze') {
      $('tabAnalyze').classList.add('active');
      $('tabMatch').classList.remove('active');
      $('matchSection').style.display = 'none';
      $('analyzeBtn').style.display = 'inline-flex';
      $('analyzeBtn').disabled = !state.selectedFile;
      $('matchBtn').disabled = true;
    } else {
      $('tabMatch').classList.add('active');
      $('tabAnalyze').classList.remove('active');
      $('matchSection').style.display = 'block';
      $('analyzeBtn').style.display = 'none';
      updateMatchBtn();
    }
    hideAlert();
    $('matchAlert').className = 'alert';
    $('results').classList.remove('visible');
    state.lastData = null;
    state.matchData = null;
    $('downloadMatchBtn').style.display = 'none';
    $('downloadRoadmapBtn').style.display = 'none';
    document.querySelectorAll('.match-result').forEach(el => (el.style.display = 'none'));
  }

  /* ---------- Job description input ---------- */
  $('jdInput').addEventListener('input', updateMatchBtn);

  function updateMatchBtn() {
    const hasFile = !!state.selectedFile;
    const hasJd = $('jdInput').value.trim().length > 0;
    $('matchBtn').disabled = !(hasFile && hasJd);
  }

  $('uploadArea').addEventListener('click', () => $('fileInput').click());
  $('uploadArea').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('fileInput').click(); }
  });
  $('uploadArea').addEventListener('dragover', (e) => { e.preventDefault(); $('uploadArea').classList.add('dragover'); });
  $('uploadArea').addEventListener('dragleave', () => { $('uploadArea').classList.remove('dragover'); });
  $('uploadArea').addEventListener('drop', (e) => {
    e.preventDefault(); $('uploadArea').classList.remove('dragover');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  $('fileInput').addEventListener('change', (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); });
  function handleFile(file) {
    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
    if (!isPdf) { showAlert('Only PDF files are accepted', 'error'); return; }
    state.selectedFile = file;
    $('fileName').textContent = file.name;
    $('fileSize').textContent = formatBytes(file.size);
    $('fileChip').classList.add('visible');
    $('analyzeBtn').disabled = false;
    hideAlert();
  }
  $('removeFileBtn').addEventListener('click', () => {
    state.selectedFile = null;
    $('fileChip').classList.remove('visible');
    $('analyzeBtn').disabled = true;
    $('fileInput').value = '';
  });
  $('sampleBtn').addEventListener('click', async () => {
    try {
      const res = await fetch('/sample-resume.pdf');
      const blob = await res.blob();
      handleFile(new File([blob], 'sample-resume.pdf', { type: 'application/pdf' }));
    } catch (err) { showAlert('Failed to load sample resume', 'error'); }
  });
  $('analyzeBtn').addEventListener('click', () => {
    if (!state.selectedFile) return;
    hideAlert();
    $('loading').classList.add('visible');
    $('results').classList.remove('visible');
    $('analyzeBtn').disabled = true;
    $('progressWrap').classList.add('visible');
    $('progressBar').style.width = '0%';
    const messages = ['Extracting text from PDF...', 'Running AI analysis...', 'Generating feedback...'];
    let msgIdx = 0;
    $('loadingText').textContent = messages[0];
    const msgInterval = setInterval(() => {
      msgIdx = (msgIdx + 1) % messages.length;
      $('loadingText').textContent = messages[msgIdx];
    }, 2500);
    const fd = new FormData();
    fd.append('file', state.selectedFile);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/resume/analyze');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        $('progressBar').style.width = Math.round((e.loaded / e.total) * 100) + '%';
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        displayResults(JSON.parse(xhr.responseText));
      } else {
        let msg = 'Analysis failed. Please try again.';
        try { const err = JSON.parse(xhr.responseText); if (err.detail) msg = err.detail; } catch (_) {}
        showAlert(msg, 'error');
      }
    };
    xhr.onerror = () => { showAlert('Network error. Please check your connection.', 'error'); };
    xhr.onloadend = () => {
      clearInterval(msgInterval);
      $('loading').classList.remove('visible');
      $('analyzeBtn').disabled = false;
      $('progressWrap').classList.remove('visible');
      $('progressBar').style.width = '0%';
    };
    xhr.send(fd);
  });
  $('matchBtn').addEventListener('click', () => {
    if (!state.selectedFile) return;
    hideAlert();
    $('matchAlert').className = 'alert';
    $('loading').classList.add('visible');
    $('results').classList.remove('visible');
    $('matchBtn').disabled = true;
    $('progressWrap').classList.add('visible');
    $('progressBar').style.width = '0%';
    $('loadingText').textContent = 'Extracting CV text...';
    const fd = new FormData();
    fd.append('file', state.selectedFile);
    fd.append('job_description', $('jdInput').value.trim());
    const xhr = new XMLHttpRequest();
    let msgIdxMatch = 0;
    $('loadingText').textContent = 'Extracting CV text...';
    const msgIntervalMatch = setInterval(() => {
      msgIdxMatch = (msgIdxMatch + 1) % 2;
      $('loadingText').textContent = msgIdxMatch === 0 ? 'Extracting CV text...' : 'Matching against job description...';
    }, 2500);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        $('progressBar').style.width = Math.round((e.loaded / e.total) * 100) + '%';
      }
    };
    xhr.onload = () => {
      clearInterval(msgIntervalMatch);
      if (xhr.status >= 200 && xhr.status < 300) {
        displayMatchResults(JSON.parse(xhr.responseText));
      } else {
        let msg = 'Match failed. Please try again.';
        try { const err = JSON.parse(xhr.responseText); if (err.detail) msg = err.detail; } catch (_) {}
        showMatchAlert(msg, 'error');
      }
    };
    xhr.onerror = () => { showMatchAlert('Network error. Please check your connection.', 'error'); };
    xhr.onloadend = () => {
      $('loading').classList.remove('visible');
      $('matchBtn').disabled = false;
      $('progressWrap').classList.remove('visible');
      $('progressBar').style.width = '0%';
    };
    xhr.send(fd);
  });
  function displayResults(data) {
    state.lastData = data;
    const a = data.analysis || {};
    const score = data.score || a.overall_score || 0;
    const ringFg = $('ringFg');
    const circ = 2 * Math.PI * 52;
    ringFg.style.strokeDasharray = circ;
    let ringColor = '#ef4444';
    if (score >= 80) ringColor = '#10b981';
    else if (score >= 60) ringColor = '#f59e0b';
    ringFg.style.stroke = ringColor;
    const startOff = circ;
    const endOff = circ * (1 - score / 100);
    const startTime = performance.now();
    const dur = 1200;
    function animRing(now) {
      const p = Math.min((now - startTime) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      ringFg.style.strokeDashoffset = startOff + (endOff - startOff) * e;
      if (p < 1) requestAnimationFrame(animRing);
    }
    requestAnimationFrame(animRing);
    const scoreEl = $('scoreNum');
    const sStart = performance.now();
    function animScore(now) {
      const p = Math.min((now - sStart) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      scoreEl.textContent = Math.round(score * e);
      if (p < 1) requestAnimationFrame(animScore);
    }
    requestAnimationFrame(animScore);
    if (score >= 80) {
      $('verdictTitle').textContent = 'Strong resume';
      $('verdictSub').textContent = 'You are close to top-tier. Polish the details to stand out.';
    } else if (score >= 60) {
      $('verdictTitle').textContent = 'Good foundation';
      $('verdictSub').textContent = 'Solid base with clear room to improve.';
    } else {
      $('verdictTitle').textContent = 'Needs work';
      $('verdictSub').textContent = 'Focus on the suggestions below before applying.';
    }
    $('statSkills').textContent = (a.skills || []).length;
    $('statExp').textContent = (a.experience || []).length;
    $('statEdu').textContent = (a.education || []).length;
    $('statSuggestions').textContent = (a.suggestions || []).length;
    const contactEl = $('contactInfo');
    contactEl.innerHTML = '';
    [{l:'Name',v:a.name,i:NAME_ICON},{l:'Email',v:a.email,i:EMAIL_ICON},{l:'Phone',v:a.phone,i:PHONE_ICON}].forEach(({l,v,i}) => {
      if (v) { contactEl.innerHTML += '<div class="contact-item">' + i + '<span class="c-value">' + esc(v) + '</span></div>'; }
    });
    const skillsEl = $('skillsWrap');
    skillsEl.innerHTML = '';
    (a.skills || []).forEach(s => { skillsEl.innerHTML += '<span class="tag">' + esc(s) + '</span>'; });
    const expEl = $('expList');
    expEl.innerHTML = '';
    (a.experience || []).forEach(exp => {
      expEl.innerHTML += '<div class="timeline-item"><div class="timeline-title">' + esc(exp.title || '') + '</div><div class="timeline-subtitle">' + esc(exp.company || '') + ' &middot; ' + esc(exp.duration || '') + '</div><div class="timeline-desc">' + esc(exp.summary || '') + '</div></div>';
    });
    if (!(a.experience || []).length) expEl.innerHTML = '<p class="empty-state">No experience found</p>';
    const eduEl = $('eduList');
    eduEl.innerHTML = '';
    (a.education || []).forEach(edu => {
      eduEl.innerHTML += '<div class="timeline-item"><div class="timeline-title">' + esc(edu.degree || '') + '</div><div class="timeline-subtitle">' + esc(edu.institution || '') + ' &middot; ' + esc(edu.year || '') + '</div></div>';
    });
    if (!(a.education || []).length) eduEl.innerHTML = '<p class="empty-state">No education found</p>';
    function buildFeedbackGroup(title, items, icon, dotClass) {
      if (!items || items.length === 0) return '<p class="empty-state">None identified</p>';
      let html = '<h4><span class="feedback-dot ' + dotClass + '"></span>' + esc(title) + ' (' + items.length + ')</h4><ul class="feedback-list">';
      items.forEach(item => { html += '<li>' + icon + '<span>' + esc(item) + '</span></li>'; });
      html += '</ul>';
      return html;
    }
    $('strengthsGroup').innerHTML = buildFeedbackGroup('Strengths', a.strengths, CHECK_ICON, 'green');
    $('weaknessesGroup').innerHTML = buildFeedbackGroup('Areas for Improvement', a.weaknesses, WARN_ICON, 'amber');
    $('suggestionsGroup').innerHTML = buildFeedbackGroup('Suggestions', a.suggestions, ARROW_ICON, 'accent');
    $('extractedText').textContent = data.extracted_text || '';
    $('results').classList.add('visible');
    $('results').scrollIntoView({ behavior: 'smooth' });
  }

  function prioColor(priority) {
    p = (priority || '').toLowerCase();
    if (p === 'high') return '#ef4444';
    if (p === 'medium') return '#f59e0b';
    return '#10b981';
  }

  function prioLabel(priority) {
    return (priority || 'medium').charAt(0).toUpperCase() + (priority || 'medium').slice(1);
  }

  function displayMatchResults(data) {
    state.matchData = data;
    $('results').classList.add('visible');
    document.querySelectorAll('.match-result').forEach(el => (el.style.display = 'block'));

    const overall = data.overall_match || 0;
    const ringFg = $('ringFg');
    const circ = 2 * Math.PI * 52;
    ringFg.style.strokeDasharray = circ;
    const ringColor = overall >= 80 ? '#10b981' : overall >= 60 ? '#f59e0b' : '#ef4444';
    ringFg.style.stroke = ringColor;
    const startOff = circ;
    const endOff = circ * (1 - overall / 100);
    const startTime = performance.now();
    const dur = 1200;
    function animRing(now) {
      const p = Math.min((now - startTime) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      ringFg.style.strokeDashoffset = startOff + (endOff - startOff) * e;
      if (p < 1) requestAnimationFrame(animRing);
    }
    requestAnimationFrame(animRing);
    const scoreEl = $('scoreNum');
    const sStart = performance.now();
    function animScore(now) {
      const p = Math.min((now - sStart) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      scoreEl.textContent = Math.round(overall * e);
      if (p < 1) requestAnimationFrame(animScore);
    }
    requestAnimationFrame(animScore);
    if (overall >= 80) {
      $('verdictTitle').textContent = 'Strong match';
      $('verdictSub').textContent = 'Your CV aligns well with this job description.';
    } else if (overall >= 60) {
      $('verdictTitle').textContent = 'Good fit';
      $('verdictSub').textContent = 'Solid alignment with some gaps to close.';
    } else {
      $('verdictTitle').textContent = 'Partial match';
      $('verdictSub').textContent = 'Several gaps to address before applying.';
    }

    const matchedWrap = $('matchMatchedWrap');
    matchedWrap.innerHTML = '';
    (data.matched_skills || []).forEach(s => { matchedWrap.innerHTML += '<span class="tag">' + esc(s) + '</span>'; });
    $('matchMatchedCard').style.display = 'block';

    const missingWrap = $('matchMissingWrap');
    missingWrap.innerHTML = '';
    (data.missing_skills || []).forEach(s => { missingWrap.innerHTML += '<span class="tag tag-red">' + esc(s) + '</span>'; });
    $('matchMissingCard').style.display = 'block';

    const gapsEl = $('matchGapsList');
    gapsEl.innerHTML = '';
    if ((data.keyword_gaps || []).length) {
      (data.keyword_gaps || []).forEach(g => { gapsEl.innerHTML += '<li>' + esc(g) + '</li>'; });
      gapsEl.innerHTML = '<ul>' + gapsEl.innerHTML + '</ul>';
    } else {
      gapsEl.innerHTML = '<p class="empty-state">None identified</p>';
    }
    $('matchGapsCard').style.display = 'block';

    const improveEl = $('matchImproveList');
    improveEl.innerHTML = '';
    if ((data.cv_improvements || []).length) {
      (data.cv_improvements || []).forEach(item => {
        improveEl.innerHTML += '<div class="imp-item p-' + (item.priority || 'medium') + '"><div class="imp-action">' + esc(item.action) + '</div><div class="imp-reason">' + esc(item.reason) + '</div><div class="imp-prio">' + prioLabel(item.priority) + ' priority</div></div>';
      });
    } else {
      improveEl.innerHTML = '<p class="empty-state">None identified</p>';
    }
    $('matchImproveCard').style.display = 'block';

    const roadmapEl = $('matchRoadmapList');
    roadmapEl.innerHTML = '';
    if ((data.roadmap || []).length) {
      (data.roadmap || []).forEach(item => {
        roadmapEl.innerHTML += '<div class="item"><div class="item-head"><div class="item-skill">' + esc(item.skill) + '</div><span class="item-prio" style="background:' + prioColor(item.priority) + '">' + prioLabel(item.priority) + '</span></div><div class="item-time">Estimated time: ' + esc(item.estimated_time) + '</div>' + (item.resource ? '<div class="item-resource">Resource: <a href="' + esc(item.resource_url) + '" target="_blank">' + esc(item.resource) + '</a></div>' : '') + (item.reason ? '<div class="item-reason">' + esc(item.reason) + '</div>' : '') + '</div>';
      });
    } else {
      roadmapEl.innerHTML = '<p class="empty-state">No roadmap items</p>';
    }
    $('matchRoadmapCard').style.display = 'block';

    $('downloadMatchBtn').style.display = 'inline-flex';
    $('downloadRoadmapBtn').style.display = 'inline-flex';

    $('results').scrollIntoView({ behavior: 'smooth' });
  }

  function downloadMatchPdf() {
    const data = state.matchData;
    if (!data) return;
    fetch('/api/match/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ analysis: data, contact: data.contact || {}, candidate: data.candidate || {} })
    })
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'match-report.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      })
      .catch(() => { showMatchAlert('Failed to download match report.', 'error'); });
  }

  function downloadRoadmapPdf() {
    const data = state.matchData;
    if (!data) return;
    fetch('/api/match/roadmap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ analysis: data, contact: data.contact || {}, candidate: data.candidate || {} })
    })
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'roadmap.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      })
      .catch(() => { showMatchAlert('Failed to download roadmap.', 'error'); });
  }

  $('downloadBtn').addEventListener('click', () => {
    const data = state.lastData;
    if (!data) return;
    const a = data.analysis || {};
    let r = 'RESUME ANALYSIS REPORT\n' + '='.repeat(40) + '\n\n';
    r += 'Score: ' + (data.score || a.overall_score || 0) + '/100\n\n';
    r += 'CONTACT\n' + '-'.repeat(20) + '\n';
    if (a.name) r += 'Name:  ' + a.name + '\n';
    if (a.email) r += 'Email: ' + a.email + '\n';
    if (a.phone) r += 'Phone: ' + a.phone + '\n';
    r += '\nSKILLS\n' + '-'.repeat(20) + '\n';
    (a.skills || []).forEach(s => { r += '  - ' + s + '\n'; });
    r += '\nEXPERIENCE\n' + '-'.repeat(20) + '\n';
    (a.experience || []).forEach(exp => {
      r += '  ' + (exp.title||'') + ' at ' + (exp.company||'') + ' (' + (exp.duration||'') + ')\n';
      r += '    ' + (exp.summary||'') + '\n';
    });
    r += '\nEDUCATION\n' + '-'.repeat(20) + '\n';
    (a.education || []).forEach(edu => {
      r += '  ' + (edu.degree||'') + ' - ' + (edu.institution||'') + ' (' + (edu.year||'') + ')\n';
    });
    r += '\nSTRENGTHS\n' + '-'.repeat(20) + '\n';
    (a.strengths || []).forEach(s => { r += '  + ' + s + '\n'; });
    r += '\nAREAS FOR IMPROVEMENT\n' + '-'.repeat(20) + '\n';
    (a.weaknesses || []).forEach(w => { r += '  ! ' + w + '\n'; });
    r += '\nSUGGESTIONS\n' + '-'.repeat(20) + '\n';
    (a.suggestions || []).forEach(s => { r += '  > ' + s + '\n'; });
    const blob = new Blob([r], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resume-report-' + (a.name || 'analysis').replace(/[^a-zA-Z0-9]/g, '-').toLowerCase() + '.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
  $('downloadMatchBtn').addEventListener('click', downloadMatchPdf);
  $('downloadRoadmapBtn').addEventListener('click', downloadRoadmapPdf);
  $('resetBtn').addEventListener('click', () => {
    $('results').classList.remove('visible');
    state.selectedFile = null;
    state.lastData = null;
    state.matchData = null;
    $('fileChip').classList.remove('visible');
    $('analyzeBtn').disabled = true;
    $('matchBtn').disabled = true;
    $('fileInput').value = '';
    $('jdInput').value = '';
    $('matchSection').style.display = 'none';
    $('tabAnalyze').classList.add('active');
    $('tabMatch').classList.remove('active');
    document.querySelectorAll('.match-result').forEach(el => (el.style.display = 'none'));
    $('downloadMatchBtn').style.display = 'none';
    $('downloadRoadmapBtn').style.display = 'none';
    hideAlert();
    $('matchAlert').className = 'alert';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  initTheme();
})();
