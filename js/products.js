// products.js — full catalogue: search, filter, paginate, detail panel

const PER_PAGE = 25;
let allProducts  = [];
let filtered     = [];
let currentPage  = 1;

// ── Helpers ────────────────────────────────────────────────────────────────

function catClass(cat) {
  if (!cat) return 'cat-other';
  const c = cat.toUpperCase();
  if (c.includes('A/C'))             return 'cat-ac';
  if (c.includes('D/C'))             return 'cat-dc';
  if (c.includes('PUMP'))            return 'cat-pump';
  if (c.includes('DRIVE') || c.includes('VFD')) return 'cat-drive';
  if (c.includes('FAN') || c.includes('BLOWER')) return 'cat-fan';
  return 'cat-other';
}

function fmtCat(cat) {
  return cat || '—';
}

// ── Load catalogue ─────────────────────────────────────────────────────────

async function loadCatalogue() {
  const base = window.location.pathname.includes('/pages/') ? '../' : './';
  try {
    const res = await fetch(base + 'data/products.json');
    if (!res.ok) throw new Error(res.status);
    allProducts = await res.json();

    // Pre-compute lowercase model + brand for fast search
    allProducts.forEach(p => {
      p._search = ((p.model || '') + ' ' + (p.brand || '') + ' ' + (p.title || '')).toLowerCase();
    });

    document.getElementById('loading-state').style.display = 'none';
    document.getElementById('products-table').style.display = 'table';
    document.getElementById('pagination-bar').style.display = 'flex';

    // Handle ?brand= or ?cat= query params from homepage links
    const params = new URLSearchParams(window.location.search);
    const brandParam = params.get('brand');
    const catParam   = params.get('cat');
    if (brandParam) {
      const map = {
        'ao-smith':'AO Smith','leeson':'Leeson','weg':'WEG',
        'baldor':'Baldor','dayton':'Dayton','teco':'Teco-Westinghouse',
        'allen-bradley':'Allen-Bradley','ge':'GE','emerson':'Emerson',
        'marathon':'Marathon','fasco':'Fasco','century':'Century'
      };
      const val = map[brandParam.toLowerCase()];
      if (val) {
        const el = document.querySelector(`.filter-brand[value="${val}"]`);
        if (el) el.checked = true;
      }
    }
    if (catParam) {
      const el = document.querySelector(`.filter-cat[value="${decodeURIComponent(catParam)}"]`);
      if (el) el.checked = true;
    }
    // Also support pre-filled search query
    const q = params.get('q');
    if (q) document.getElementById('prod-search').value = q;

    applyFilters();

  } catch (e) {
    document.getElementById('loading-state').innerHTML =
      `<p style="color:var(--sub);font-size:14px">Could not load catalogue.
       Please try refreshing, or call us at <a href="tel:4167463200">(416) 746-3200</a>.</p>`;
  }
}

// ── Filtering ──────────────────────────────────────────────────────────────

function getChecked(cls) {
  return Array.from(document.querySelectorAll('.' + cls + ':checked')).map(el => el.value);
}

function applyFilters() {
  const query     = (document.getElementById('prod-search').value || '').trim().toLowerCase();
  const catSelect = (document.getElementById('prod-cat').value   || '');
  const sort      = (document.getElementById('prod-sort').value  || 'default');

  const catChecks   = getChecked('filter-cat');
  const brandChecks = getChecked('filter-brand');

  filtered = allProducts.filter(p => {
    // Text search (pre-computed _search string)
    if (query && !p._search.includes(query)) return false;

    const cat = p.category || '';

    // Category dropdown
    if (catSelect && cat !== catSelect) return false;

    // Category checkboxes (OR logic within group)
    if (catChecks.length > 0 && !catChecks.includes(cat)) return false;

    // Brand checkboxes (OR logic)
    if (brandChecks.length > 0 && !brandChecks.includes(p.brand || '')) return false;

    return true;
  });

  // Sort
  if (sort === 'az')    filtered.sort((a,b) => (a.model||'').localeCompare(b.model));
  else if (sort === 'za') filtered.sort((a,b) => (b.model||'').localeCompare(a.model));
  else if (sort === 'cat') filtered.sort((a,b) => (a.category||'').localeCompare(b.category) || (a.model||'').localeCompare(b.model));
  else if (sort === 'brand') filtered.sort((a,b) => (a.brand||'').localeCompare(b.brand) || (a.model||'').localeCompare(b.model));

  currentPage = 1;
  renderPage();
  renderActiveTags(query, catSelect, catChecks, brandChecks);
}

// ── Render table ───────────────────────────────────────────────────────────

function renderPage() {
  const total      = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  currentPage      = Math.min(currentPage, totalPages);
  const start      = (currentPage - 1) * PER_PAGE;
  const slice      = filtered.slice(start, start + PER_PAGE);

  const tbody = document.getElementById('prod-tbody');
  tbody.innerHTML = '';

  if (slice.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:40px 20px;color:var(--sub);font-size:14px">
      No products match your search.<br>
      <span style="font-size:13px">Try different keywords, clear some filters, or
      <a href="../pages/contact.html" style="color:var(--blue2)">contact us</a> — we can source most parts.</span>
    </td></tr>`;
  } else {
    const frag = document.createDocumentFragment();
    slice.forEach(p => {
      const tr = document.createElement('tr');
      tr.className = 'prod-row';
      tr.tabIndex  = 0;
      tr.setAttribute('role', 'row');
      tr.setAttribute('aria-label', [p.model, p.brand, p.category].filter(Boolean).join(', '));
      tr.innerHTML = `
        <td><span class="cat-badge ${catClass(p.category)}">${fmtCat(p.category)}</span></td>
        <td>
          <div class="prod-model">${escHtml(p.model || '—')}</div>
          ${p.brand ? `<div class="prod-brand">${escHtml(p.brand)}</div>` : ''}
        </td>
        <td style="font-size:13px;color:var(--sub);max-width:260px">
          ${p.title && p.title !== (p.brand + ' MOTOR') && p.title !== p.brand.toUpperCase() + ' MOTOR'
            ? escHtml(toTitleCase(p.title)) : (p.brand ? escHtml(p.brand) + ' motor' : '—')}
        </td>
        <td><button class="row-quote-btn" aria-label="View details for ${escHtml(p.model||'')}">Details →</button></td>
      `;
      tr.addEventListener('click',   () => openDetail(p));
      tr.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' '){e.preventDefault();openDetail(p);}});
      frag.appendChild(tr);
    });
    tbody.appendChild(frag);
  }

  // Update result count
  const from = total === 0 ? 0 : start + 1;
  const to   = Math.min(start + PER_PAGE, total);
  const countEl = document.getElementById('result-count');
  if (countEl) {
    countEl.textContent = total === allProducts.length
      ? `Showing ${from.toLocaleString()}–${to.toLocaleString()} of ${total.toLocaleString()} products`
      : `${total.toLocaleString()} matching products — showing ${from.toLocaleString()}–${to.toLocaleString()}`;
  }

  renderPagination(totalPages);
}

function toTitleCase(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Pagination ─────────────────────────────────────────────────────────────

function renderPagination(totalPages) {
  const pg = document.getElementById('pagination');
  if (!pg) return;
  pg.innerHTML = '';
  if (totalPages <= 1) return;

  const btn = (label, page, active, disabled, wide) => {
    const b = document.createElement('button');
    b.className = 'page-btn' + (active?' active':'') + (wide?' wide':'');
    b.textContent = label;
    b.setAttribute('aria-label', typeof page === 'number' ? `Page ${page}` : label);
    if (active) b.setAttribute('aria-current','page');
    b.disabled = disabled;
    if (!disabled) b.addEventListener('click', () => goPage(page));
    return b;
  };

  pg.appendChild(btn('‹ Prev', currentPage-1, false, currentPage===1, true));

  // Smart window of pages
  let pages = new Set([1, 2, totalPages-1, totalPages]);
  for (let i = currentPage-2; i <= currentPage+2; i++) if (i > 0 && i <= totalPages) pages.add(i);
  const sorted = [...pages].sort((a,b)=>a-b);

  let prev = 0;
  sorted.forEach(p => {
    if (p - prev > 1) {
      const s = document.createElement('span');
      s.className='page-btn'; s.textContent='…'; s.style.cursor='default';
      pg.appendChild(s);
    }
    pg.appendChild(btn(p, p, p===currentPage, false, false));
    prev = p;
  });

  pg.appendChild(btn('Next ›', currentPage+1, false, currentPage===totalPages, true));

  const pi = document.getElementById('page-info');
  if (pi) pi.textContent = `Page ${currentPage.toLocaleString()} of ${totalPages.toLocaleString()}`;
}

function goPage(page) {
  currentPage = page;
  renderPage();
  document.querySelector('.products-main')?.scrollIntoView({behavior:'smooth', block:'start'});
}

// ── Active filter tags ─────────────────────────────────────────────────────

function renderActiveTags(query, catSelect, catChecks, brandChecks) {
  const wrap = document.getElementById('active-filters');
  if (!wrap) return;
  wrap.innerHTML = '';

  const tag = (label, clear) => {
    const t = document.createElement('button');
    t.className = 'filter-tag';
    t.innerHTML = escHtml(label) + ' <span aria-hidden="true">×</span>';
    t.setAttribute('aria-label', 'Remove filter: ' + label);
    t.addEventListener('click', () => { clear(); applyFilters(); });
    wrap.appendChild(t);
  };

  if (query)     tag(`"${query}"`,      () => { document.getElementById('prod-search').value=''; });
  if (catSelect) tag(catSelect,         () => { document.getElementById('prod-cat').value=''; });
  catChecks.forEach(v  => tag(v,        () => { const el=document.querySelector(`.filter-cat[value="${CSS.escape(v)}"]`); if(el) el.checked=false; }));
  brandChecks.forEach(v => tag(v,       () => { const el=document.querySelector(`.filter-brand[value="${CSS.escape(v)}"]`); if(el) el.checked=false; }));
}

// ── Detail panel ───────────────────────────────────────────────────────────

function openDetail(p) {
  const panel   = document.getElementById('detail-panel');
  const overlay = document.getElementById('detail-overlay');
  if (!panel || !overlay) return;

  document.getElementById('dp-model').textContent    = p.model || '—';
  document.getElementById('dp-subtitle').textContent = [p.brand, fmtCat(p.category)].filter(Boolean).join(' — ');

  const qpPart = document.getElementById('qp-part');
  if (qpPart) qpPart.value = p.model || '';

  // Spec grid — show what we have
  const specFields = [
    { val: p.hp         || '—', key: 'Horsepower'  },
    { val: p.rpm        || '—', key: 'Speed (RPM)' },
    { val: p.frame      || '—', key: 'Frame'       },
    { val: p.voltage    || '—', key: 'Voltage'     },
  ];
  const specsEl = document.getElementById('dp-specs');
  if (specsEl) {
    specsEl.innerHTML = specFields.map(s =>
      `<div class="det-spec-card">
         <div class="val">${escHtml(s.val)}</div>
         <div class="key">${escHtml(s.key)}</div>
       </div>`
    ).join('');
  }

  // Detail fields
  const detailFields = [
    ['Category',       fmtCat(p.category)],
    ['Brand',          p.brand   || '—'],
    ['Model number',   p.model   || '—'],
    ['Enclosure',      p.enclosure || '—'],
    ['Catalogue no.',  p.catnum  || p.model || '—'],
    ['OEM cross-ref',  p.oem     || '—'],
    ['Description',    p.description || p.title || '—'],
  ];
  const fieldsEl = document.getElementById('dp-fields');
  if (fieldsEl) {
    fieldsEl.innerHTML = detailFields.map(([k,v]) =>
      `<div class="det-field">
         <span class="k">${escHtml(k)}</span>
         <span class="v">${escHtml(v)}</span>
       </div>`
    ).join('');
  }

  // Reset quote form
  const qpSuccess = document.getElementById('qp-success');
  const qpSubmit  = document.getElementById('qp-submit');
  if (qpSuccess) qpSuccess.classList.remove('show');
  if (qpSubmit)  { qpSubmit.disabled = false; qpSubmit.textContent = 'Send quote request'; }

  panel.classList.add('open');
  panel.setAttribute('aria-hidden','false');
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden','false');
  document.getElementById('det-close')?.focus();
}

function closeDetail() {
  const panel   = document.getElementById('detail-panel');
  const overlay = document.getElementById('detail-overlay');
  panel?.classList.remove('open');
  panel?.setAttribute('aria-hidden','true');
  overlay?.classList.remove('open');
  overlay?.setAttribute('aria-hidden','true');
}

// ── Init ───────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('det-close')?.addEventListener('click', closeDetail);
  document.getElementById('detail-overlay')?.addEventListener('click', closeDetail);
  document.addEventListener('keydown', e => { if (e.key==='Escape') closeDetail(); });

  // Quote form submit
  document.getElementById('qp-submit')?.addEventListener('click', () => {
    const email = document.getElementById('qp-email')?.value?.trim();
    const name  = document.getElementById('qp-name')?.value?.trim();
    if (!email || !name) {
      alert('Please enter your name and email address.');
      return;
    }
    const success = document.getElementById('qp-success');
    const submit  = document.getElementById('qp-submit');
    if (success) success.classList.add('show');
    if (submit)  { submit.disabled=true; submit.textContent='Sent!'; }
  });

  // Clear all filters button
  document.getElementById('clear-filters')?.addEventListener('click', () => {
    document.querySelectorAll('.filter-cat,.filter-brand,.filter-hp,.filter-enc,.filter-v')
            .forEach(el => el.checked = false);
    document.getElementById('prod-search').value = '';
    document.getElementById('prod-cat').value    = '';
    document.getElementById('prod-sort').value   = 'default';
    applyFilters();
  });

  loadCatalogue();
});
