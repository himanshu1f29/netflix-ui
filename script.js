(function(){
  /* --- Trending carousel controls --- */
  const row = document.querySelector('.trending-row');
  const prevBtn = document.querySelector('.prev-btn');
  const nextBtn = document.querySelector('.next-btn');
  if(row && nextBtn && prevBtn){
    const getGap = () => {
      const g = getComputedStyle(row).gap || '16px';
      return parseInt(g, 10) || 16;
    };
    function updateDisabled(){
      const max = row.scrollWidth - row.clientWidth;
      nextBtn.disabled = row.scrollLeft >= (max - 1);
      prevBtn.disabled = row.scrollLeft <= 1;
    }
    prevBtn.addEventListener('click', ()=>{
      const item = row.querySelector('.trend-item');
      if(!item) return;
      const gap = getGap();
      const step = Math.round(item.getBoundingClientRect().width + gap);
      row.scrollBy({ left: -step, behavior: 'smooth' });
      setTimeout(updateDisabled, 300);
    });
    nextBtn.addEventListener('click', ()=>{
      const item = row.querySelector('.trend-item');
      if(!item) return;
      const gap = getGap();
      const step = Math.round(item.getBoundingClientRect().width + gap);
      row.scrollBy({ left: step, behavior: 'smooth' });
      setTimeout(updateDisabled, 300);
    });
    // keyboard support
    row.setAttribute('tabindex','0');
    row.addEventListener('keydown', (e)=>{
      if(e.key === 'ArrowRight') nextBtn.click();
      if(e.key === 'ArrowLeft') prevBtn.click();
    });
    // init state
    updateDisabled();
    window.addEventListener('resize', updateDisabled);
  }

  /* --- Helper: show temporary form messages --- */
  function showMessage(container, text, isError){
    if(!container) return;
    let msg = container.querySelector('.form-message');
    if(!msg){
      msg = document.createElement('div');
      msg.className = 'form-message';
      msg.style.marginTop = '8px';
      msg.style.fontSize = '14px';
      msg.style.transition = 'opacity .25s ease';
      container.appendChild(msg);
    }
    msg.style.color = isError ? '#ffb3b3' : '#b7ffb3';
    msg.style.opacity = '1';
    msg.textContent = text;
    clearTimeout(msg._timeout);
    msg._timeout = setTimeout(()=>{ msg.style.opacity = '0'; }, 3200);
  }

  /* --- CTA / Email handling (main hero and bottom CTA) --- */
  const ctaButtons = Array.from(document.querySelectorAll('.end-cta__button, .hero .btn-red'));
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  ctaButtons.forEach(button => {
    button.addEventListener('click', ()=>{
      const parent = button.closest('.end-cta__actions, .hero-buttons') || button.parentElement;
      const input = parent && parent.querySelector('input');
      if(!input){ showMessage(parent || button, 'No input found', true); return; }
      const val = input.value.trim();
      if(!emailRegex.test(val)){
        showMessage(parent, 'Please enter a valid email address', true);
        input.focus();
        return;
      }
      // success
      showMessage(parent, 'Thanks — check your inbox!', false);
      try{ localStorage.setItem('lastEmail', val); }catch(e){}
    });
    // Enter key on the corresponding input triggers the button
    const parent = button.closest('.end-cta__actions, .hero-buttons') || button.parentElement;
    const input = parent && parent.querySelector('input');
    if(input){
      input.addEventListener('keydown', (e)=>{ if(e.key === 'Enter'){ e.preventDefault(); button.click(); } });
    }
  });

  /* --- Persist contenteditable fields (save on blur) --- */
  function initEditable(selector, storagePrefix){
    const nodes = Array.from(document.querySelectorAll(selector));
    nodes.forEach((el, idx)=>{
      const key = storagePrefix + ':' + idx;
      try{
        const stored = localStorage.getItem(key);
        if(stored !== null) el.textContent = stored;
      }catch(e){}
      el.dataset.saveKey = key;
      el.addEventListener('blur', ()=>{
        try{ localStorage.setItem(key, el.textContent.trim()); }catch(e){}
      });
      // Ctrl/Cmd+S save shortcut while focused
      el.addEventListener('keydown', (e)=>{
        if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){
          e.preventDefault();
          try{ localStorage.setItem(key, el.textContent.trim()); showTemp(el, 'Saved'); }catch(e){}
        }
      });
    });
  }
  function showTemp(el, txt){
    const msg = document.createElement('span');
    msg.textContent = txt;
    msg.style.marginLeft = '8px'; msg.style.color = '#9f9'; msg.style.fontSize = '12px';
    el.parentElement.appendChild(msg);
    setTimeout(()=> msg.remove(), 1200);
  }
  initEditable('.reason-body','reason');
  initEditable('.faq-body','faq');

  /* --- FAQ toggle: click item to collapse/expand (avoids toggling when editing) --- */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  faqItems.forEach(item => {
    const body = item.querySelector('.faq-body');
    if(!body) return;
    body.style.transition = 'max-height 180ms ease';
    body.style.overflow = 'hidden';
    // set explicit maxHeight to its current height so transitions work
    body.style.maxHeight = body.scrollHeight + 'px';
    let collapsed = false;
    item.addEventListener('click', (e)=>{
      if(e.target.closest('.faq-body')) return; // avoid toggling when editing
      collapsed = !collapsed;
      if(collapsed){
        body.style.maxHeight = '80px';
        item.classList.add('collapsed');
      } else {
        body.style.maxHeight = body.scrollHeight + 'px';
        item.classList.remove('collapsed');
      }
    });
    // also support keyboard toggle when item focused
    item.setAttribute('tabindex', '0');
    item.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') item.click(); });
  });

})();