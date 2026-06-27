(function(){
  'use strict';

  /* ---------- NAV: solid background once scrolled past hero ---------- */
  var nav = document.getElementById('siteNav');
  var onScroll = function(){
    if (window.scrollY > 60) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();

  /* ---------- REVEAL: fade sections in as they enter view ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window){
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold:.15 });
    revealEls.forEach(function(el){ revealObserver.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- THREAD: active bead + fill height tied to scroll ---------- */
  var beads = Array.prototype.slice.call(document.querySelectorAll('.bead'));
  var sections = beads.map(function(b){ return document.getElementById(b.dataset.target); });
  var threadFill = document.getElementById('threadFill');

  beads.forEach(function(b){
    b.addEventListener('click', function(){
      var target = document.getElementById(b.dataset.target);
      if (target) target.scrollIntoView({ behavior:'smooth' });
    });
  });

  var updateThread = function(){
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var progress = docHeight > 0 ? (window.scrollY / docHeight) : 0;
    threadFill.style.height = Math.min(100, Math.max(0, progress * 100)) + '%';

    var mid = window.scrollY + window.innerHeight / 2.4;
    var activeIndex = 0;
    sections.forEach(function(sec, i){
      if (sec && sec.offsetTop <= mid) activeIndex = i;
    });
    beads.forEach(function(b, i){ b.classList.toggle('active', i === activeIndex); });
  };
  window.addEventListener('scroll', updateThread, { passive:true });
  window.addEventListener('resize', updateThread);
  updateThread();

  /* ---------- CAROUSEL: arrow buttons scroll the strip ---------- */
  var carousel = document.getElementById('carousel');
  var prevArrow = document.getElementById('prevArrow');
  var nextArrow = document.getElementById('nextArrow');
  var scrollByCard = function(dir){
    var card = carousel.querySelector('.piece');
    var amount = card ? (card.getBoundingClientRect().width + 22) * dir : 300 * dir;
    carousel.scrollBy({ left: amount, behavior:'smooth' });
  };
  prevArrow.addEventListener('click', function(){ scrollByCard(-1); });
  nextArrow.addEventListener('click', function(){ scrollByCard(1); });

  /* click-and-drag scrolling on desktop, since this is a horizontal strip */
  var isDown = false, startX, startScroll;
  carousel.addEventListener('mousedown', function(e){
    isDown = true; startX = e.pageX; startScroll = carousel.scrollLeft;
  });
  window.addEventListener('mouseup', function(){ isDown = false; });
  window.addEventListener('mousemove', function(e){
    if (!isDown) return;
    carousel.scrollLeft = startScroll - (e.pageX - startX);
  });

  /* ---------- ADD TO CART: lightweight feedback, no backend ---------- */
  var cartCount = document.getElementById('cartCount');
  var count = 0;
  document.querySelectorAll('.add-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      if (btn.classList.contains('added')) return;
      btn.classList.add('added');
      btn.textContent = 'Added ✓';
      count++;
      cartCount.textContent = count;
      cartCount.classList.add('show');
      setTimeout(function(){
        btn.classList.remove('added');
        btn.textContent = 'Add to Cart';
      }, 2200);
    });
  });

  /* ---------- SCARCITY: animate the progress bar once visible ---------- */
  var TOTAL = 120, SOLD = 83;
  var progressFill = document.getElementById('progressFill');
  var scarcitySection = document.getElementById('scarcity');
  if ('IntersectionObserver' in window){
    var scarcityObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          progressFill.style.width = (SOLD / TOTAL * 100) + '%';
          scarcityObserver.unobserve(entry.target);
        }
      });
    }, { threshold:.4 });
    scarcityObserver.observe(scarcitySection);
  } else {
    progressFill.style.width = (SOLD / TOTAL * 100) + '%';
  }

  /* ---------- FAQ: smooth height animation on native <details> ---------- */
  document.querySelectorAll('.faq-item').forEach(function(item){
    var summary = item.querySelector('summary');
    var body = item.querySelector('.faq-body');
    summary.addEventListener('click', function(e){
      e.preventDefault();
      var isOpen = item.hasAttribute('open');
      if (isOpen){
        body.style.height = body.scrollHeight + 'px';
        requestAnimationFrame(function(){ body.style.height = '0px'; });
        body.addEventListener('transitionend', function handler(){
          item.removeAttribute('open');
          body.removeEventListener('transitionend', handler);
        });
        body.style.transition = 'height .3s ease';
      } else {
        item.setAttribute('open', '');
        body.style.height = '0px';
        body.style.transition = 'height .3s ease';
        requestAnimationFrame(function(){ body.style.height = body.scrollHeight + 'px'; });
        body.addEventListener('transitionend', function handler(){
          body.style.height = 'auto';
          body.removeEventListener('transitionend', handler);
        }, { once:true });
      }
    });
  });

  /* ---------- NEWSLETTER: simple front-end email validation ---------- */
  var nlForm = document.getElementById('nlForm');
  var nlEmail = document.getElementById('nlEmail');
  var nlMsg = document.getElementById('nlMsg');
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  nlForm.addEventListener('submit', function(e){
    e.preventDefault();
    var value = nlEmail.value.trim();
    if (!emailPattern.test(value)){
      nlMsg.textContent = 'That email doesn\'t look quite right — mind double-checking it?';
      nlMsg.style.color = '#B5654A';
      nlEmail.focus();
      return;
    }
    nlMsg.textContent = 'You\'re on the list. We\'ll be in touch before the next drop.';
    nlMsg.style.color = '#A98A5B';
    nlForm.querySelector('input').value = '';
    nlForm.querySelector('button').textContent = 'Joined ✓';
    setTimeout(function(){ nlForm.querySelector('button').textContent = 'Join the List'; }, 2400);
  });

})();