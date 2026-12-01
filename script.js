// KitchenPro Client Engine - Executive Engineering Suite
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => p.querySelectorAll(s);

const SUN_ICON_SVG = '<svg class="svg-icon theme-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><line x1="12" y1="2" x2="12" y2="4.5"/><line x1="12" y1="19.5" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4.5" y2="12"/><line x1="19.5" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.07" y2="4.93"/></svg>';
const MOON_ICON_SVG = '<svg class="svg-icon theme-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
const HAMBURGER_SVG = '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>';
const CLOSE_SVG = '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';

// Global Toast Notifications
const toast = (msg) => {
  let t = $('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
};

// Safe storage helpers (guards file:// and strict browser privacy modes)
const safeGetStorage = (key) => {
  try { return window.localStorage.getItem(key); } catch (e) { return null; }
};
const safeSetStorage = (key, val) => {
  try { window.localStorage.setItem(key, val); } catch (e) {}
};

// Dark / Light Theme Toggle (Sun in Light Mode, Moon in Dark Mode)
const syncThemeToggleIcons = () => {
  const isDark = document.body.classList.contains('dark');
  $$('.theme-toggle').forEach(btn => {
    btn.innerHTML = isDark ? MOON_ICON_SVG : SUN_ICON_SVG;
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', isDark ? 'Dark mode active — switch to Light mode' : 'Light mode active — switch to Dark mode');
    btn.title = isDark ? 'Dark Mode — Switch to Light Mode' : 'Light Mode — Switch to Dark Mode';
  });
};

if (safeGetStorage('kp-theme') === 'dark') {
  document.body.classList.add('dark');
}
syncThemeToggleIcons();

$$('.theme-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    safeSetStorage('kp-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
    syncThemeToggleIcons();
  });
});

// RTL / LTR Compact Single Switcher (Default LTR -> flips cleanly to RTL)
const syncDirectionToggle = () => {
  const isRtl = document.documentElement.dir === 'rtl';
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  $$('.direction-toggle').forEach(btn => {
    btn.classList.toggle('is-rtl', isRtl);
    btn.innerHTML = isRtl
      ? '<span class="dir-arrow" aria-hidden="true">←</span><span class="dir-code">RTL</span>'
      : '<span class="dir-code">LTR</span><span class="dir-arrow" aria-hidden="true">→</span>';
    btn.setAttribute('aria-pressed', String(isRtl));
    btn.setAttribute('aria-label', isRtl ? 'RTL direction active — switch to LTR' : 'LTR direction active — switch to RTL');
    btn.title = isRtl ? 'RTL Active — Click for LTR' : 'LTR Active — Click for RTL';
  });
};

const savedDir = safeGetStorage('kp-dir');
document.documentElement.dir = (savedDir === 'rtl' || savedDir === 'ltr') ? savedDir : 'ltr';
syncDirectionToggle();

$$('.direction-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const nextDir = document.documentElement.dir === 'rtl' ? 'ltr' : 'rtl';
    document.documentElement.dir = nextDir;
    safeSetStorage('kp-dir', nextDir);
    syncDirectionToggle();
    window.dispatchEvent(new CustomEvent('kp-dir-change', { detail: nextDir }));
  });
});

// Profile Dropdown (Login & Register only)
$('.profile-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const menu = $('.profile-menu');
  const isOpen = menu?.classList.toggle('open');
  $('.profile-btn')?.setAttribute('aria-expanded', String(Boolean(isOpen)));
});
document.addEventListener('click', e => {
  if (!e.target.closest('.profile-wrap')) {
    $('.profile-menu')?.classList.remove('open');
    $('.profile-btn')?.setAttribute('aria-expanded', 'false');
  }
});

// Mobile Navigation Panel (All 8 Page Navlinks + Login & Register)
const initMobileNavbarDrawer = () => {
  const navbar = $('.navbar');
  const menuBtn = $('.menu-btn');
  if (!navbar || !menuBtn) return;

  menuBtn.innerHTML = HAMBURGER_SVG;
  menuBtn.setAttribute('aria-expanded', 'false');

  let drawer = navbar.querySelector('.mobile-nav-drawer');
  if (!drawer) {
    const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const links = [
      { href: 'index.html', label: 'Home' },
      { href: 'home-2.html', label: 'Home 2' },
      { href: 'about.html', label: 'About Us' },
      { href: 'products.html', label: 'Products' },
      { href: 'solutions.html', label: 'Solutions' },
      { href: 'services.html', label: 'Services' },
      { href: 'blog.html', label: 'Blog' },
      { href: 'contact.html', label: 'Contact' }
    ];
    const linksHtml = links.map(item => {
      const isActive = path === item.href || (path === '' && item.href === 'index.html');
      return `<a href="${item.href}" class="mobile-nav-item ${isActive ? 'active' : ''}">${item.label}</a>`;
    }).join('');

    drawer = document.createElement('nav');
    drawer.className = 'mobile-nav-drawer';
    drawer.id = 'mobileNavDrawer';
    drawer.setAttribute('aria-label', 'Mobile navigation');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = `
      <div class="mobile-nav-panel-inner">
        <div class="mobile-nav-links-grid">
          ${linksHtml}
        </div>
        <div class="mobile-nav-divider" role="separator"></div>
        <div class="mobile-nav-auth-group">
          <a href="login.html" class="mobile-nav-item mobile-auth-login">Login</a>
          <a href="register.html" class="mobile-nav-item mobile-auth-register">Register</a>
        </div>
        <a href="contact.html" class="mobile-quote-cta">Get a Quote ↗</a>
      </div>
    `;
    navbar.appendChild(drawer);
  }

  const closeDrawer = () => {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.innerHTML = HAMBURGER_SVG;
  };

  const openDrawer = () => {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    menuBtn.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.innerHTML = CLOSE_SVG;
  };

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (drawer.classList.contains('open')) closeDrawer();
    else openDrawer();
  });

  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', (e) => {
      if (link.dataset.toast) {
        e.preventDefault();
        toast(link.dataset.toast);
      }
      closeDrawer();
    });
  });

  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('open') && !e.target.closest('.navbar')) {
      closeDrawer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeDrawer();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && drawer.classList.contains('open')) {
      closeDrawer();
    }
  });
};
initMobileNavbarDrawer();

// Data-Toast Elements (including Profile Menu)
document.querySelectorAll('[data-toast]').forEach(el => {
  el.addEventListener('click', e => {
    if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault();
    toast(el.dataset.toast);
    $('.profile-menu')?.classList.remove('open');
  });
});

// Forms (Skip custom-handled Contact, Auth, and Blog forms)
document.querySelectorAll('form:not(.kp-auth-form):not(#contactProjectForm):not(#blogNewsletterForm)').forEach(f => {
  f.addEventListener('submit', e => {
    e.preventDefault();
    toast('Thank you! Your specification inquiry has been logged. Our engineering desk will connect shortly.');
    f.reset();
  });
});

document.querySelectorAll('.newsletter').forEach(f => {
  f.addEventListener('submit', e => {
    e.preventDefault();
    toast('Subscribed! KitchenPro engineering bulletins will be delivered to your inbox.');
    f.reset();
  });
});

/* =========================================================
   Featured Products: Category Filter Tabs
========================================================= */
const filterPills = $$('.filter-pill');
const productCards = $$('.product-showcase-card');

filterPills.forEach(pill => {
  pill.addEventListener('click', () => {
    filterPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const category = pill.dataset.filter;

    productCards.forEach(card => {
      if (category === 'all' || card.dataset.category === category) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

/* =========================================================
   Featured Products: Quick View Modal Interaction
========================================================= */
const productModal = $('#productQuickViewModal');
const modalTitle = $('#modalProductTitle');
const modalModel = $('#modalProductModel');
const modalImg = $('#modalProductImg');
const modalDesc = $('#modalProductDesc');
const modalSpecs = $('#modalProductSpecs');
const modalEnquiryBtn = $('#modalEnquiryBtn');

const productDetailsData = {
  'KP-VULCAN48': {
    title: 'Wolf by Vulcan 48" Heavy-Duty Gas Cooking Suite',
    model: 'KP-VULCAN48',
    image: 'assets/kitchenpro-cooking-equipment.jpg',
    description: 'Heavy-duty 48-inch commercial restaurant range equipped with 8 open cast-iron burners delivering 275,000 total BTU/hr and a full-size standard porcelainized oven cavity.',
    specs: [
      { key: 'Burners / Heat', val: '8 Burners (30,000 BTU each)' },
      { key: 'Total Power', val: '275,000 BTU / hr' },
      { key: 'Dimensions', val: '48" W x 34" D x 58" H' },
      { key: 'Construction', val: 'AISI 304 Heavy Gauge Stainless' },
      { key: 'Oven Temp Range', val: '120°C to 290°C (250°F - 550°F)' },
      { key: 'Certifications', val: 'NSF, CSA Gas Certified, CE' }
    ]
  },
  'KP-CHILL600L': {
    title: 'KitchenPro Arctic 600L Premium Upright Chiller',
    model: 'KP-CHILL600L',
    image: 'assets/kitchenpro-refrigeration.jpg',
    description: 'Commercial 2-door reach-in storage refrigerator in food-grade stainless steel with 600-liter capacity, forced-air cooling, and intelligent Carel digital controller.',
    specs: [
      { key: 'Storage Volume', val: '600 Litres (GN 2/1 compatible)' },
      { key: 'Temperature', val: '-2°C to +8°C' },
      { key: 'Refrigerant', val: 'R290 Eco-Friendly Natural Gas' },
      { key: 'Cooling System', val: 'Ventilated Fan Forced Air' },
      { key: 'Power Rating', val: '230V / 50Hz / 350 Watts' },
      { key: 'Certifications', val: 'ISO 9001, HACCP, CE, Energy Star' }
    ]
  },
  'KP-COMBI10X': {
    title: 'MasterTouch 10-Tray Electric Combi Steam Oven',
    model: 'KP-COMBI10X',
    image: 'assets/kitchenpro-cooking-equipment.jpg',
    description: 'State-of-the-art commercial combi steam oven with 10 GN 1/1 tray capacity, 7-inch HD touch display, multi-stage programmable recipes, and automatic self-cleaning cycle.',
    specs: [
      { key: 'Capacity', val: '10 x GN 1/1 Trays (65mm depth)' },
      { key: 'Power / Voltage', val: '18.5 kW / 400V 3-Phase' },
      { key: 'Operating Modes', val: 'Convection, Steam, Combination' },
      { key: 'Temperature', val: '30°C to 300°C' },
      { key: 'Steam Injection', val: 'Direct boilerless flash injection' },
      { key: 'Certifications', val: 'CE, CB, NSF-4, WaterMark' }
    ]
  },
  'KP-HOOD900': {
    title: 'TurboClean Commercial Hood Pass-Through Dishwasher',
    model: 'KP-HOOD900',
    image: 'assets/kitchenpro-warewashing.jpg',
    description: 'Continuous pass-through hood warewasher engineered for high-volume restaurants and banquet halls. Cleans up to 60 racks per hour with 85°C sanitizing rinse.',
    specs: [
      { key: 'Throughput', val: 'Up to 60 racks / hr (1,080 plates)' },
      { key: 'Cycle Times', val: '60s / 90s / 120s selectable' },
      { key: 'Rinse Temp', val: '85°C Sanitizing Rinse Guaranteed' },
      { key: 'Wash Pump Power', val: '0.75 kW Dual Wash Arm' },
      { key: 'Booster Element', val: '6.0 kW Stainless Steel Tank' },
      { key: 'Certifications', val: 'DIN 10534 Hygiene, CE, WRAS' }
    ]
  }
};

window.openProductModal = (productId) => {
  const data = productDetailsData[productId];
  if (!data || !productModal) return;

  if (modalTitle) modalTitle.textContent = data.title;
  if (modalModel) modalModel.textContent = `SPEC: ${data.model}`;
  if (modalImg) {
    modalImg.src = data.image;
    modalImg.alt = data.title;
  }
  if (modalDesc) modalDesc.textContent = data.description;

  if (modalSpecs) {
    modalSpecs.innerHTML = data.specs.map(s => `
      <tr>
        <td>${s.key}</td>
        <td>${s.val}</td>
      </tr>
    `).join('');
  }

  if (modalEnquiryBtn) {
    modalEnquiryBtn.onclick = () => {
      closeProductModal();
      toast(`Engineering spec sheet initiated for ${data.title}. Redirecting...`);
      setTimeout(() => {
        window.location.href = `contact.html?product=${encodeURIComponent(data.model)}`;
      }, 700);
    };
  }

  productModal.classList.add('open');
  document.body.style.overflow = 'hidden';
};

window.closeProductModal = () => {
  if (!productModal) return;
  productModal.classList.remove('open');
  document.body.style.overflow = '';
};

productModal?.addEventListener('click', (e) => {
  if (e.target === productModal) {
    closeProductModal();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && productModal?.classList.contains('open')) {
    closeProductModal();
  }
});

/* =========================================================
   Testimonials Slider Carousel
========================================================= */
const initTestimonialsSlider = () => {
  const track = $('.testimonials-track');
  const slides = $$('.testimonial-slide');
  const dots = $$('.slider-dot');
  const prevBtn = $('.slider-prev');
  const nextBtn = $('.slider-next');

  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  let autoPlayTimer = null;

  const updateSlidePosition = () => {
    const isRtl = document.documentElement.dir === 'rtl';
    const offset = currentIndex * 100;
    track.style.transform = isRtl ? `translateX(${offset}%)` : `translateX(-${offset}%)`;

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentIndex);
    });
  };

  const nextSlide = () => {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlidePosition();
  };

  const prevSlide = () => {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlidePosition();
  };

  nextBtn?.addEventListener('click', () => {
    nextSlide();
    resetAutoPlay();
  });

  prevBtn?.addEventListener('click', () => {
    prevSlide();
    resetAutoPlay();
  });

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      currentIndex = idx;
      updateSlidePosition();
      resetAutoPlay();
    });
  });

  const startAutoPlay = () => {
    stopAutoPlay();
    autoPlayTimer = setInterval(nextSlide, 6000);
  };

  const stopAutoPlay = () => {
    if (autoPlayTimer) clearInterval(autoPlayTimer);
  };

  const resetAutoPlay = () => {
    stopAutoPlay();
    startAutoPlay();
  };

  const container = $('.testimonials-slider-container');
  container?.addEventListener('mouseenter', stopAutoPlay);
  container?.addEventListener('mouseleave', startAutoPlay);

  window.addEventListener('kp-dir-change', updateSlidePosition);
  updateSlidePosition();
  startAutoPlay();
};

// Testimonials slider and hero parallax are initialized via startPostHeroInteractions()
// once all declarations in this module are evaluated.


/* =========================================================
   Hero Section: Smooth Parallax Controller & Cinematic Motion
========================================================= */
let heroParallaxInitialized = false;

const initHeroParallax = () => {
  if (heroParallaxInitialized) return;
  heroParallaxInitialized = true;

  const heroSection = document.getElementById('hero');
  const heroBanner = document.getElementById('heroBanner');
  const equipmentImg = document.querySelector('.hero-main-equipment');
  const spotlight = document.getElementById('heroSpotlight');
  const assuranceCard = document.getElementById('heroAssuranceCard');
  const shadow = document.querySelector('.hero-equipment-shadow');

  if (!heroSection || !heroBanner || !equipmentImg) return;

  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;

  const onMouseMove = (e) => {
    const rect = heroBanner.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    // Normalized coordinates from -1 to 1
    targetX = ((x / rect.width) - 0.5) * 2;
    targetY = ((y / rect.height) - 0.5) * 2;
  };

  const onMouseLeave = () => {
    targetX = 0;
    targetY = 0;
  };

  const updateParallax = () => {
    // Smooth lerp dampening (60fps)
    const ease = 0.075;
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;

    // Layer 1: Spotlight (moves slightly opposite to camera for visual depth)
    if (spotlight) {
      spotlight.style.transform = `translate(${15 + currentX * -20}px, ${-50 + currentY * -12}%)`;
    }

    // Layer 2: Equipment Image (smooth 3D depth and subtle shift)
    if (equipmentImg && !equipmentImg.matches(':hover')) {
      const tiltX = (currentY * -3.5).toFixed(2);
      const tiltY = (currentX * 5.5).toFixed(2);
      const shiftX = (currentX * 16).toFixed(2);
      const shiftY = (currentY * 8).toFixed(2);
      equipmentImg.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    }

    // Layer 3: Contact Shadow (tracks with equipment base)
    if (shadow) {
      const shadowShiftX = (currentX * 12).toFixed(2);
      shadow.style.transform = `translate3d(${shadowShiftX}px, 0, 0) scaleX(${(1 + Math.abs(currentX) * 0.03).toFixed(3)})`;
    }

    // Layer 4: Assurance Card (independent floating parallax)
    if (assuranceCard && !assuranceCard.matches(':hover')) {
      const cardShiftX = (currentX * -10).toFixed(2);
      const cardShiftY = (currentY * -6).toFixed(2);
      assuranceCard.style.transform = `translate3d(${cardShiftX}px, ${cardShiftY}px, 0)`;
    }

    requestAnimationFrame(updateParallax);
  };

  heroBanner.addEventListener('mousemove', onMouseMove, { passive: true });
  heroBanner.addEventListener('mouseleave', onMouseLeave, { passive: true });

  // Subtle Scroll Parallax on Hero Banner
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    if (scrollY < 700) {
      const scrollFactor = (scrollY * 0.08).toFixed(2);
      heroBanner.style.transform = `translate3d(0, ${scrollFactor}px, 0)`;
    }
  }, { passive: true });

  requestAnimationFrame(updateParallax);
};



/* =========================================================
   SECTION 02 · FEATURED EQUIPMENT: HORIZONTAL 3-CARD GALLERY
========================================================= */
const initFeaturedEquipmentGallery = () => {
  const track = document.getElementById('featCarouselTrack');
  const cards = document.querySelectorAll('.gallery-item-card');
  const prevBtn = document.getElementById('featPrevBtn');
  const nextBtn = document.getElementById('featNextBtn');
  const filterPills = document.querySelectorAll('.gallery-filter-pill');

  if (!track || !cards.length) return;

  let currentIndex = 0;
  const totalCards = cards.length;

  const getVisibleCount = () => {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1100) return 2;
    return 3;
  };

  const updateCarousel = () => {
    const visibleCount = getVisibleCount();
    const maxIndex = Math.max(0, totalCards - visibleCount);
    if (currentIndex > maxIndex) currentIndex = maxIndex;
    if (currentIndex < 0) currentIndex = 0;

    const cardWidth = cards[0].offsetWidth;
    const gap = 28;
    const isRtl = document.documentElement.dir === 'rtl';
    const offset = isRtl ? (currentIndex * (cardWidth + gap)) : -(currentIndex * (cardWidth + gap));
    track.style.transform = `translate3d(${offset}px, 0, 0)`;

    // Button states
    if (prevBtn) prevBtn.style.opacity = currentIndex === 0 ? '0.4' : '1';
    if (nextBtn) nextBtn.style.opacity = currentIndex >= maxIndex ? '0.4' : '1';
  };

  prevBtn?.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateCarousel();
    }
  });

  nextBtn?.addEventListener('click', () => {
    const visibleCount = getVisibleCount();
    const maxIndex = Math.max(0, totalCards - visibleCount);
    if (currentIndex < maxIndex) {
      currentIndex++;
      updateCarousel();
    }
  });

  // Filter pills
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;

      let firstMatchIndex = -1;
      cards.forEach((card, idx) => {
        const cat = card.dataset.category;
        if (filter === 'all' || cat === filter) {
          card.style.opacity = '1';
          if (firstMatchIndex === -1) firstMatchIndex = idx;
        } else {
          card.style.opacity = '0.35';
        }
      });

      if (firstMatchIndex !== -1) {
        currentIndex = firstMatchIndex;
        updateCarousel();
      }
    });
  });

  // Wire 'View Details' modal trigger on Home 1 gallery cards
  cards.forEach(card => {
    const viewBtn = card.querySelector('.gallery-view-btn');
    viewBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      openQuickViewFromCard(card);
    });
  });

  window.addEventListener('resize', updateCarousel);
  window.addEventListener('kp-dir-change', updateCarousel);
  updateCarousel();
};

const openQuickViewFromCard = (card) => {
  const model = card.dataset.model || 'KP-EQUIP';
  const title = card.dataset.title || card.querySelector('.gallery-item-name, .h2-prod-title')?.textContent;
  const img = card.dataset.img || card.querySelector('img')?.src;
  const desc = card.querySelector('.gallery-item-specs, .h2-prod-desc')?.textContent || '';
  const specs = card.dataset.specs || '';

  const modal = document.getElementById('productQuickViewModal');
  const mTitle = document.getElementById('modalProductTitle');
  const mModel = document.getElementById('modalProductModel');
  const mImg = document.getElementById('modalProductImg');
  const mDesc = document.getElementById('modalProductDesc');
  const mSpecs = document.getElementById('modalProductSpecs');
  const mEnquiry = document.getElementById('modalEnquiryBtn');

  if (mTitle) mTitle.textContent = title;
  if (mModel) mModel.textContent = `SPEC: ${model}`;
  if (mImg && img) { mImg.src = img; mImg.alt = title || ''; }
  if (mDesc && desc) mDesc.textContent = desc;

  if (mSpecs && specs) {
    mSpecs.innerHTML = specs.split('|').map(part => `<tr><td>${part.trim()}</td></tr>`).join('');
  }
  if (mEnquiry) {
    mEnquiry.onclick = () => {
      closeProductModal();
      window.location.href = `contact.html?product=${encodeURIComponent(model)}`;
    };
  }

  modal?.classList.add('open');
};

const initHome2ApplianceQuickView = () => {
  document.querySelectorAll('.h2-product-card').forEach(card => {
    const viewBtn = card.querySelector('.h2-action-btn');
    viewBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      openQuickViewFromCard(card);
    });
  });
};

/* =========================================================
   SECTION 04 · FROM PLANNING TO PERFORMANCE: TIMELINE
   ONE active stage with shared image and description area.
========================================================= */
const initInteractiveTimeline = () => {
  const stepBtns = document.querySelectorAll('.timeline-step-btn');
  const progressBar = document.getElementById('timelineProgressBar');
  const stageBadge = document.getElementById('timelineStageBadge');
  const stageTitle = document.getElementById('timelineStageTitle');
  const stageDesc = document.getElementById('timelineStageDesc');
  const deliverablesList = document.getElementById('timelineDeliverablesList');
  const durationText = document.getElementById('timelineDurationText');
  const stageImg = document.getElementById('timelineStageImg');
  const sharedStage = document.getElementById('timelineSharedStage');

  if (!stepBtns.length || !stageTitle) return;

  const timelineData = {
    1: {
      badge: 'PHASE 01 • DISCOVERY & FEASIBILITY',
      title: 'Operational Consultation & Needs Assessment',
      desc: 'We analyze your menu scope, target cover volumes, service timing, and existing site MEP feeds (natural gas, 3-phase power, water pressure and drainage).',
      deliverables: [
        'Comprehensive kitchen menu throughput load calculation',
        'Site utility, ceiling height, and floor loading architectural audit',
        'Equipment budget modeling with capital and operational expenditure options'
      ],
      duration: '3–5 Business Days',
      img: 'assets/commercial-kitchen-cad-planning.jpg',
      alt: 'Kitchen Planning Consultation and Architectural Assessment'
    },
    2: {
      badge: 'PHASE 02 • ENGINEERING & WORKFLOW DESIGN',
      title: 'CAD Space Planning & MEP Utility Coordinates',
      desc: 'Developing comprehensive 2D CAD floorplans, 3D BIM spatial models, and complete mechanical, electrical, and plumbing rough-in schedules.',
      deliverables: [
        'HACCP-compliant raw-to-finish sanitary linear workflow separation',
        'Exhaust capture-jet CFM airflow calculations and hood sizing',
        'Contractor-ready electrical point, gas manifold, and floor drain schematics'
      ],
      duration: '7–10 Business Days',
      img: 'assets/kitchenpro-workflow.jpg',
      alt: 'Commercial Kitchen CAD Layout and Spatial Engineering Blueprint'
    },
    3: {
      badge: 'PHASE 03 • RIGGING & MECHANICAL FITOUT',
      title: 'Professional Rigging, Leveling & Utility Hookups',
      desc: 'Factory-certified technicians handle site delivery, precision rigging, seamless stainless welding, gas pressure balancing, and refrigeration charging.',
      deliverables: [
        'High-pressure gas manifold tuning and electrical phase balancing',
        'Sanitary perimeter silicone caulking and stainless cove flashing',
        'Ventilation hood airflow balance test and fire suppression interlock'
      ],
      duration: '5–14 Business Days',
      img: 'assets/service-technician-card.jpg',
      alt: 'Certified Commercial Kitchen Equipment Installation'
    },
    4: {
      badge: 'PHASE 04 • VALIDATION & CULINARY ONBOARDING',
      title: 'Live 72-Hour Burn-In & Culinary Staff Handover',
      desc: 'We conduct full thermal temperature curve testing, safety valve verification, culinary staff operational training, and official warranty signoff.',
      deliverables: [
        '72-hour continuous thermal holding and recovery cycle validation',
        'Chef and kitchen brigade equipment cleaning and preventative care training',
        'Complete O&M manuals, warranty certificates, and 24/7 service desk handover'
      ],
      duration: '2–3 Business Days',
      img: 'assets/kitchenpro-cooking-equipment.jpg',
      alt: 'Live Equipment Testing and Chef Handover'
    }
  };

  stepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const step = parseInt(btn.dataset.step, 10);
      stepBtns.forEach(b => {
        const s = parseInt(b.dataset.step, 10);
        b.classList.toggle('active', s === step);
      });

      // Update progress bar
      if (progressBar) {
        const pct = ((step - 0.5) / (stepBtns.length - 1)) * 100;
        progressBar.style.width = `${Math.min(Math.max(pct, 15), 100)}%`;
      }

      const data = timelineData[step];
      if (!data) return;

      if (sharedStage) sharedStage.style.opacity = '0.35';

      setTimeout(() => {
        if (stageBadge) stageBadge.textContent = data.badge;
        if (stageTitle) stageTitle.textContent = data.title;
        if (stageDesc) stageDesc.textContent = data.desc;
        if (durationText) durationText.textContent = data.duration;
        if (stageImg) {
          stageImg.src = data.img;
          stageImg.alt = data.alt;
        }
        if (deliverablesList) {
          deliverablesList.innerHTML = '';
          data.deliverables.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            deliverablesList.appendChild(li);
          });
        }
        if (sharedStage) sharedStage.style.opacity = '1';
      }, 140);
    });
  });
};

/* =========================================================
   SECTION 07 · SERVICES & SUPPORT: INTERACTIVE SELECTOR
========================================================= */
const initServicesSelector = () => {
  const serviceBtns = document.querySelectorAll('.service-nav-item');
  const kicker = document.getElementById('serviceDetailKicker');
  const title = document.getElementById('serviceDetailTitle');
  const text = document.getElementById('serviceDetailText');
  const list = document.getElementById('serviceDetailList');
  const dynamicCard = document.getElementById('servicesDynamicCard');
  const photo = document.getElementById('serviceMainPhoto');

  if (!serviceBtns.length || !title) return;

  const serviceData = {
    install: {
      kicker: 'TURNKEY EXECUTION',
      title: 'Equipment Installation & Commissioning',
      text: 'From unloading and rigging to utility hookups and live burn-in testing, our certified engineers ensure manufacturer-specified operating tolerances from day one.',
      list: [
        '3-phase electrical load testing and natural/LPG gas pressure manifold tuning',
        'Hygienic wall flashing, precise equipment leveling, and food-grade perimeter sealing',
        'Safety cutoff valve calibration and chef operational training session'
      ],
      photo: 'assets/commercial-kitchen-service-technician.jpg'
    },
    maintenance: {
      kicker: 'PREVENTATIVE ASSURANCE',
      title: 'Scheduled Preventive Maintenance (PM)',
      text: 'Pre-empt unexpected dinner service breakdowns with scheduled quarterly inspections, thermal calibration, refrigerant pressure checks, and water descaling.',
      list: [
        'Door gasket seal integrity, hinge torque audit, and magnetic latch adjustment',
        'Gas burner orifice cleaning, pilot thermocouple verification, and ignition check',
        'HACCP digital temperature curve logging and safety thermostat audit'
      ],
      photo: 'assets/service-technician-card.jpg'
    },
    repair: {
      kicker: 'RAPID EMERGENCY RESPONSE',
      title: 'Emergency 24/7 Breakdown Repairs',
      text: 'Dedicated commercial service fleet equipped with mobile diagnostic tools and high-mortality parts ready for immediate on-site restaurant dispatch.',
      list: [
        'Guaranteed 2-hour rapid dispatch across designated metropolitan coverage zones',
        'Factory-trained certified gas, HVAC refrigeration, and commercial combi specialists',
        'Temporary loaner appliances available for critical food production continuity'
      ],
      photo: 'assets/commercial-kitchen-service-technician.jpg'
    },
    parts: {
      kicker: 'GENUINE FACTORY SPARES',
      title: 'Original OEM Spare Parts Stocking',
      text: 'Over 10,000 certified replacement components warehoused locally for top global commercial foodservice equipment brands.',
      list: [
        'Direct factory OEM sourced with 12-month full replacement manufacturer warranty',
        'Heating elements, thermostat probes, digital controller boards, and solenoid valves',
        'Same-day courier dispatch and on-site certified installation assistance'
      ],
      photo: 'assets/cooking-range-card.jpg'
    }
  };

  serviceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      serviceBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const key = btn.dataset.service || 'install';
      const data = serviceData[key];
      if (!data) return;

      if (dynamicCard) dynamicCard.style.opacity = '0.35';

      setTimeout(() => {
        if (kicker) kicker.textContent = data.kicker;
        if (title) title.textContent = data.title;
        if (text) text.textContent = data.text;
        if (photo && data.photo) photo.src = data.photo;
        if (list) {
          list.innerHTML = '';
          data.list.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
          });
        }
        if (dynamicCard) dynamicCard.style.opacity = '1';
      }, 130);
    });
  });
};

/* =========================================================
   SCROLL-TRIGGERED REVEAL SYSTEM (INTERSECTION OBSERVER)
========================================================= */
const initScrollReveals = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const revealTargets = document.querySelectorAll(
    '.section-title-wrap, .cat-architectural-grid, .cat-luxury-card, .gallery-top-bar, .solutions-arch-grid, .solutions-compact-links-row, .timeline-bar-wrapper, .timeline-shared-stage-display, .industries-mosaic-grid, .why-technical-layout, .services-split-grid, .project-showcase-frame, .blog-magazine-grid, .final-cta-card'
  );

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)';
    observer.observe(el);
  });

  // Add listener for revealed class
  const style = document.createElement('style');
  style.textContent = '.revealed { opacity: 1 !important; transform: translateY(0) !important; }';
  document.head.appendChild(style);
};

/* =========================================================
   HOME 1 · INTERACTIVE 3D EQUIPMENT TOUCH & MOUSE TILT
========================================================= */
const initHero1InteractiveEquipment = () => {
  const stage = document.getElementById('heroVisual');
  const mover = document.getElementById('hero1EquipmentMover');
  if (!stage || !mover) return;

  let isHovered = false;

  // Initial gentle floating trigger after entrance
  setTimeout(() => {
    if (!isHovered) {
      mover.classList.add('is-floating');
    }
  }, 1150);

  const handleMove = (clientX, clientY) => {
    const rect = stage.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const deltaX = (x - centerX) / centerX;
    const deltaY = (y - centerY) / centerY;

    const tiltX = -deltaY * 13; // max 13deg tilt
    const tiltY = deltaX * 15;  // max 15deg tilt
    const moveX = deltaX * 18;
    const moveY = deltaY * 18;

    mover.classList.remove('is-floating');
    mover.style.setProperty('animation', 'none', 'important');
    mover.style.transform = "perspective(1000px) rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) + "deg) translate3d(" + moveX.toFixed(1) + "px, " + moveY.toFixed(1) + "px, 20px) scale(1.04)";
  };

  stage.addEventListener('mouseenter', () => {
    isHovered = true;
    mover.style.transition = 'transform 0.12s ease-out';
  });

  stage.addEventListener('mousemove', (e) => {
    if (!isHovered) isHovered = true;
    handleMove(e.clientX, e.clientY);
  });

  stage.addEventListener('mouseleave', () => {
    isHovered = false;
    mover.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    mover.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)';
    setTimeout(() => {
      if (!isHovered) {
        mover.style.removeProperty('animation');
        mover.style.animation = '';
        mover.classList.add('is-floating');
      }
    }, 600);
  });

  // Touch support for Home 1
  stage.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      isHovered = true;
      mover.style.transition = 'transform 0.12s ease-out';
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  stage.addEventListener('touchend', () => {
    isHovered = false;
    mover.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    mover.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)';
    setTimeout(() => {
      if (!isHovered) {
        mover.style.removeProperty('animation');
        mover.style.animation = '';
        mover.classList.add('is-floating');
      }
    }, 600);
  });
};

/* =========================================================
   PRODUCTS HERO · INTERACTIVE 3D TILT & FLOATING ANIMATION (HOME 2 PARITY)
========================================================= */
const initProductsHeroInteractive = () => {
  const stage = document.getElementById('productsHeroVisual');
  const mover = document.getElementById('productsHeroSlideshow');
  if (!stage || !mover) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  let isHovered = false;

  setTimeout(() => {
    if (!isHovered) {
      mover.classList.add('is-floating');
    }
  }, 950);

  const handleMove = (clientX, clientY) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const deltaX = (x - rect.width / 2) / (rect.width / 2);
    const deltaY = (y - rect.height / 2) / (rect.height / 2);

    const tiltX = -deltaY * 10;
    const tiltY = deltaX * 12;
    const moveX = deltaX * 14;
    const moveY = deltaY * 14;

    mover.classList.remove('is-floating');
    mover.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 18px) scale(1.02)`;
  };

  stage.addEventListener('mouseenter', () => {
    isHovered = true;
    mover.style.transition = 'transform 0.14s ease-out';
  });

  stage.addEventListener('mousemove', (e) => {
    if (!isHovered) isHovered = true;
    handleMove(e.clientX, e.clientY);
  });

  stage.addEventListener('mouseleave', () => {
    isHovered = false;
    mover.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
    mover.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)';
    setTimeout(() => {
      if (!isHovered) {
        mover.classList.add('is-floating');
      }
    }, 560);
  });

  stage.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      isHovered = true;
      mover.style.transition = 'transform 0.14s ease-out';
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  stage.addEventListener('touchend', () => {
    isHovered = false;
    mover.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
    mover.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)';
    setTimeout(() => {
      if (!isHovered) {
        mover.classList.add('is-floating');
      }
    }, 560);
  });
};

/* =========================================================
   HOME 2 · INTERACTIVE 3D EQUIPMENT TOUCH & MOUSE TILT
========================================================= */
const initH2InteractiveEquipment = () => {
  const stage = document.getElementById('h2InteractiveStage');
  const mover = document.getElementById('h2EquipmentMover');
  if (!stage || !mover) return;

  let isHovered = false;

  // Initial gentle floating trigger after entrance
  setTimeout(() => {
    if (!isHovered) {
      mover.classList.add('is-floating');
    }
  }, 1150);

  const handleMove = (clientX, clientY) => {
    const rect = stage.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const deltaX = (x - centerX) / centerX;
    const deltaY = (y - centerY) / centerY;

    const tiltX = -deltaY * 14; // max 14deg tilt
    const tiltY = deltaX * 16;  // max 16deg tilt
    const moveX = deltaX * 20;
    const moveY = deltaY * 20;

    mover.classList.remove('is-floating');
    mover.style.setProperty('animation', 'none', 'important');
    mover.style.transform = "perspective(1000px) rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) + "deg) translate3d(" + moveX.toFixed(1) + "px, " + moveY.toFixed(1) + "px, 25px) scale(1.045)";
  };

  stage.addEventListener('mouseenter', () => {
    isHovered = true;
    mover.style.transition = 'transform 0.12s ease-out';
  });

  stage.addEventListener('mousemove', (e) => {
    if (!isHovered) isHovered = true;
    handleMove(e.clientX, e.clientY);
  });

  stage.addEventListener('mouseleave', () => {
    isHovered = false;
    mover.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    mover.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)';
    setTimeout(() => {
      if (!isHovered) {
        mover.style.removeProperty('animation');
        mover.style.animation = '';
        mover.classList.add('is-floating');
      }
    }, 600);
  });

  // Touch support for mobile and tablets
  stage.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      isHovered = true;
      mover.style.transition = 'transform 0.12s ease-out';
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  stage.addEventListener('touchend', () => {
    isHovered = false;
    mover.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    mover.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)';
    setTimeout(() => {
      if (!isHovered) {
        mover.style.removeProperty('animation');
        mover.style.animation = '';
        mover.classList.add('is-floating');
      }
    }, 600);
  });
};

/* =========================================================
   DOM READY INITIALIZATIONS
========================================================= */

/* =========================================================
   PRODUCTS PAGE: 5-PRODUCT POP & VANISH HERO SLIDESHOW
   - 5 high-output products with pop-in and vanish-out animations
   - Rotating every 4.5 seconds with auto-pause on mouse hover
   - Direct dot navigation and previous/next controls
   - Touch swipe support for mobile
   ========================================================= */
function initProductsHeroSlideshow() {
  const slideshow = document.getElementById('productsHeroSlideshow');
  if (!slideshow) return;

  const slides = slideshow.querySelectorAll('.hero-slide');
  const dots = slideshow.querySelectorAll('.slide-dot');
  const prevBtn = document.getElementById('heroSlidePrev');
  const nextBtn = document.getElementById('heroSlideNext');

  if (!slides.length) return;

  let currentIndex = 0;
  let isTransitioning = false;
  let autoTimer = null;
  const slideDuration = 4500; // 4.5s per slide

  function showSlide(newIndex) {
    if (isTransitioning || newIndex === currentIndex) return;
    isTransitioning = true;

    const currentSlide = slides[currentIndex];
    const targetSlide = slides[newIndex];

    // Trigger vanish animation on current slide
    currentSlide.classList.remove('active');
    currentSlide.classList.add('vanishing');

    // Update dots indicator immediately
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === newIndex);
    });

    // After vanish phase (380ms), activate next slide with pop-in
    setTimeout(() => {
      currentSlide.classList.remove('vanishing');

      targetSlide.classList.add('active');
      currentIndex = newIndex;
      isTransitioning = false;
    }, 400);
  }

  function nextSlide() {
    const nextIndex = (currentIndex + 1) % slides.length;
    showSlide(nextIndex);
  }

  function prevSlide() {
    const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
    showSlide(prevIndex);
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoTimer = setInterval(nextSlide, slideDuration);
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  // Next and Prev Button Events
  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      stopAutoPlay();
      nextSlide();
      startAutoPlay();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      stopAutoPlay();
      prevSlide();
      startAutoPlay();
    });
  }

  // Dot Navigation Events
  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      const targetIndex = parseInt(dot.getAttribute('data-index'), 10);
      if (!isNaN(targetIndex) && targetIndex !== currentIndex) {
        stopAutoPlay();
        showSlide(targetIndex);
        startAutoPlay();
      }
    });
  });

  // Pause on hover
  slideshow.addEventListener('mouseenter', stopAutoPlay);
  slideshow.addEventListener('mouseleave', startAutoPlay);

  // Touch Swipe Support
  let touchStartX = 0;
  let touchEndX = 0;

  slideshow.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  slideshow.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchEndX - touchStartX;
    if (Math.abs(diff) > 45) {
      stopAutoPlay();
      if (diff > 0) {
        prevSlide();
      } else {
        nextSlide();
      }
      startAutoPlay();
    }
  }, { passive: true });

  // Start auto rotation
  startAutoPlay();
}


/* =========================================================
   SOLUTIONS PAGE: PREMIUM CONSULTANCY INTERACTIVE CONTROLLERS
   ========================================================= */

// 1. Section 03: Kitchen Planning CAD Blueprint Hotspots
function initSolutionsCadBlueprint() {
  const card = document.getElementById('cadBlueprintCard');
  if (!card) return;

  const hotspots = card.querySelectorAll('.cad-hotspot');
  const kicker = document.getElementById('cadInfoKicker');
  const title = document.getElementById('cadInfoTitle');
  const desc = document.getElementById('cadInfoDesc');

  const hotspotData = {
    '1': {
      kicker: 'ZONE 01 • THERMAL PROCESSING',
      title: 'Heavy-Duty Cookline & Capture Canopy',
      desc: 'High-capacity modular cooking suite with integrated fire suppression piping and 100% makeup air hood capture to prevent chef fatigue.'
    },
    '2': {
      kicker: 'ZONE 02 • COLD PREPARATION',
      title: 'HACCP-Isolated Butchery & Salad Station',
      desc: 'Dedicated temperature-controlled cold prep tables with refrigerated pans, ensuring strict microbiological barrier from raw meat returns.'
    },
    '3': {
      kicker: 'ZONE 03 • SANITATION CORRIDOR',
      title: 'Pass-Through Hood Dishwashing System',
      desc: 'High-pressure booster wash station with separate soiled entry conveyor, eliminating dirty dish contact with fresh kitchen service.'
    },
    '4': {
      kicker: 'ZONE 04 • EXPEDITION & FINISHING',
      title: 'Dual-Sided Heated Gantry & Pass',
      desc: 'Overhead quartz heat lamps with digital ticket expediting screen, allowing chefs to pass finished dishes directly to servers without kitchen entry.'
    }
  };

  hotspots.forEach(btn => {
    btn.addEventListener('click', () => {
      hotspots.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const pinId = btn.getAttribute('data-pin');
      const data = hotspotData[pinId];
      if (data && kicker && title && desc) {
        kicker.textContent = data.kicker;
        title.textContent = data.title;
        desc.textContent = data.desc;
      }
    });
  });
}

// 2. Section 04: Interactive Equipment Explorer
function initSolutionsEquipmentExplorer() {
  const container = document.getElementById('explorerCategories');
  if (!container) return;

  const buttons = container.querySelectorAll('.explorer-cat-btn');
  const img = document.getElementById('explorerImg');
  const badgeText = document.getElementById('explorerBadgeText');
  const kicker = document.getElementById('explorerKicker');
  const title = document.getElementById('explorerTitle');
  const summary = document.getElementById('explorerSummary');
  const specVal1 = document.getElementById('specVal1');
  const specVal2 = document.getElementById('specVal2');
  const specVal3 = document.getElementById('specVal3');
  const specVal4 = document.getElementById('specVal4');
  const productLink = document.getElementById('explorerProductLink');

  const catalog = {
    cooking: {
      img: 'assets/gallery-cooking-range.jpg',
      badge: 'AISI 304 High-Thermal Range',
      kicker: 'DEPARTMENT 01 • THERMAL COOKLINE',
      title: 'ThermaLine 8-Burner Heavy Commercial Range',
      summary: 'Modular 8-burner cast iron gas cooking suite featuring dual internal GN 2/1 static gas ovens, laser-welded hygiene joints, and brass flame diffusers engineered for continuous 18-hour daily restaurant operation.',
      s1: 'AISI 304 2.0mm Stainless',
      s2: '78 kW Total Gas Power',
      s3: '450+ Covers / Peak Service',
      s4: 'CE • NSF • ISO 9001',
      link: 'product-detail.html?product=thermaline-8'
    },
    refrigeration: {
      img: 'assets/gallery-refrigeration-chiller.jpg',
      badge: 'Eco-Inverter Cold Chain',
      kicker: 'DEPARTMENT 02 • COLD STORAGE',
      title: 'ArcticFlow 1400L Upright Commercial Chiller',
      summary: 'High-density polyurethane insulated double-door cold cabinet with variable-speed inverter compressor, digital HACCP temperature logger, and fan-assisted ducted airflow maintaining uniform temperature.',
      s1: '304 Mirror Stainless',
      s2: 'Inverter -2°C to +8°C',
      s3: '1,400 Liters Capacity',
      s4: 'HACCP Digital Logger',
      link: 'product-detail.html?product=arcticflow-chiller'
    },
    prep: {
      img: 'assets/gallery-planetary-mixer.jpg',
      badge: 'Direct-Gear Transmission',
      kicker: 'DEPARTMENT 03 • FOOD PREPARATION',
      title: 'ProMix 20L Heavy-Duty Planetary Mixer',
      summary: 'Cast-iron geared drive planetary food prep mixer with 3 synchronized speed transmissions, stainless steel wire safety cage, and high-torque motor engineered for continuous artisan dough kneading.',
      s1: 'Heavy Cast Iron & 304 Steel',
      s2: '1.5 kW High-Torque Motor',
      s3: '20 Liters Bowl Volume',
      s4: 'CE Certified & Interlock',
      link: 'product-detail.html?product=promix-mixer'
    },
    warewashing: {
      img: 'assets/kitchenpro-warewashing.jpg',
      badge: '80 Racks/Hour Sanitization',
      kicker: 'DEPARTMENT 04 • WAREWASHING',
      title: 'HydroClean Pass-Through Hood Dishwasher',
      summary: 'Automated hood-type commercial dishwasher featuring high-pressure rotating stainless wash arms, built-in atmospheric boiler rinse booster, and heat recovery condenser eliminating external steam venting.',
      s1: 'Double-Skin AISI 304',
      s2: '85°C High-Temp Rinse',
      s3: '80 Racks / Peak Hour',
      s4: 'WRAS & WaterMark Approved',
      link: 'product-detail.html?product=hydroclean-pass'
    },
    ventilation: {
      img: 'assets/kitchenpro-service-hero.jpg',
      badge: 'UV-C Grease Neutralization',
      kicker: 'DEPARTMENT 05 • VENTILATION & EXHAUST',
      title: 'Capture-Jet Canopy Ventilation System',
      summary: 'Low-velocity perimeter supply air canopy designed to reduce required exhaust volume by up to 35% while capturing 98% of thermal plume and cooking grease before it reaches internal ductwork.',
      s1: 'Seamless Welded 1.5mm 304',
      s2: '98% Grease Extraction',
      s3: '12,000 m³/h Exhaust Flow',
      s4: 'NFPA 96 & UL 710 Compliant',
      link: 'contact.html?inquiry=Ventilation-Design'
    }
  };

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-cat');
      const data = catalog[cat];
      if (!data) return;

      buttons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Smooth transition
      if (img) {
        img.style.opacity = '0.3';
        setTimeout(() => {
          img.src = data.img;
          img.alt = data.title;
          img.style.opacity = '1';
        }, 180);
      }

      if (badgeText) badgeText.textContent = data.badge;
      if (kicker) kicker.textContent = data.kicker;
      if (title) title.textContent = data.title;
      if (summary) summary.textContent = data.summary;
      if (specVal1) specVal1.textContent = data.s1;
      if (specVal2) specVal2.textContent = data.s2;
      if (specVal3) specVal3.textContent = data.s3;
      if (specVal4) specVal4.textContent = data.s4;
      if (productLink) productLink.href = data.link;
    });
  });
}

// 3. Section 06: Kitchen Workflow Before & After Comparison Slider
function initSolutionsWorkflowSlider() {
  const container = document.getElementById('workflowSlider');
  if (!container) return;

  const afterLayer = document.getElementById('afterLayer');
  const handle = document.getElementById('sliderHandle');
  const btnBefore = document.getElementById('btnShowBefore');
  const btnSplit = document.getElementById('btnShowSplit');
  const btnAfter = document.getElementById('btnShowAfter');

  let isDragging = false;

  function setSliderPosition(x) {
    const rect = container.getBoundingClientRect();
    let posX = x - rect.left;
    if (posX < 0) posX = 0;
    if (posX > rect.width) posX = rect.width;

    const percentage = (posX / rect.width) * 100;
    if (afterLayer) afterLayer.style.width = percentage + '%';
    if (handle) handle.style.left = percentage + '%';
  }

  container.addEventListener('mousedown', (e) => {
    isDragging = true;
    setSliderPosition(e.clientX);
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    setSliderPosition(e.clientX);
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  // Touch support for mobile
  container.addEventListener('touchstart', (e) => {
    isDragging = true;
    setSliderPosition(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    setSliderPosition(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDragging = false;
  });

  // Quick Toggle Buttons
  const toggleButtons = [btnBefore, btnSplit, btnAfter];
  function updateToggleActive(targetBtn) {
    toggleButtons.forEach(b => { if (b) b.classList.remove('active'); });
    if (targetBtn) targetBtn.classList.add('active');
  }

  if (btnBefore) {
    btnBefore.addEventListener('click', () => {
      updateToggleActive(btnBefore);
      if (afterLayer) afterLayer.style.width = '0%';
      if (handle) handle.style.left = '0%';
    });
  }

  if (btnSplit) {
    btnSplit.addEventListener('click', () => {
      updateToggleActive(btnSplit);
      if (afterLayer) afterLayer.style.width = '50%';
      if (handle) handle.style.left = '50%';
    });
  }

  if (btnAfter) {
    btnAfter.addEventListener('click', () => {
      updateToggleActive(btnAfter);
      if (afterLayer) afterLayer.style.width = '100%';
      if (handle) handle.style.left = '100%';
    });
  }
}

// 4. Section 07: Execution Process Connected Timeline
function initSolutionsTimeline() {
  const wrapper = document.getElementById('timelineWrapper');
  if (!wrapper) return;

  const progressFill = document.getElementById('timelineProgressFill');
  const nodes = wrapper.querySelectorAll('.timeline-step-node');

  // Trigger animation on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (progressFill) progressFill.style.width = '100%';
        nodes.forEach((node, i) => {
          setTimeout(() => {
            node.classList.add('in-view');
            if (i === 0) node.classList.add('active');
          }, i * 160);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  observer.observe(wrapper);

  // Click on nodes
  nodes.forEach(node => {
    node.addEventListener('click', () => {
      nodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');
    });
  });
}

// 5. Section 09: FAQ Minimal Accordion
function initSolutionsFaqAccordion() {
  const accordion = document.getElementById('solutionsAccordion');
  if (!accordion) return;

  const items = accordion.querySelectorAll('.sol-faq-item');

  items.forEach(item => {
    const trigger = item.querySelector('.sol-faq-trigger');
    const content = item.querySelector('.sol-faq-content');

    if (!trigger || !content) return;

    trigger.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other items
      items.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherTrigger = otherItem.querySelector('.sol-faq-trigger');
          const otherContent = otherItem.querySelector('.sol-faq-content');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherContent) otherContent.style.maxHeight = '0px';
        }
      });

      // Toggle current
      if (isActive) {
        item.classList.remove('active');
        trigger.setAttribute('aria-expanded', 'false');
        content.style.maxHeight = '0px';
      } else {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        content.style.maxHeight = content.scrollHeight + 30 + 'px';
      }
    });
  });
}

/* =========================================================
   SOLUTION DETAIL PAGE: INTERACTIVE CONTROLLERS
   ========================================================= */
function initSolutionDetailPageInteractions() {
  const stage = document.getElementById('approachStage');
  if (stage) {
    const hotspots = stage.querySelectorAll('.approach-hotspot');
    const dispNum = document.getElementById('approachDispNum');
    const dispTitle = document.getElementById('approachDispTitle');
    const dispDesc = document.getElementById('approachDispDesc');

    // Default descriptions per pin if not explicitly provided
    const pinLabels = {
      '1': { title: 'Requirement Analysis & Menu Sizing', desc: 'In-depth culinary discovery analyzing menu thermal output, daily covers, and capacity limits.' },
      '2': { title: 'Space Assessment & Structural Fit', desc: 'Laser site survey verifying ceiling heights, pillar locations, and door egress clearances.' },
      '3': { title: 'Equipment Planning & Specification', desc: 'Strategic layout of modular cooking suites, refrigeration banks, and preparation counters.' },
      '4': { title: 'Workflow Design & Food Pathway Isolation', desc: 'Establishing strict uni-directional flow from receiving loading dock to finished plate pass.' }
    };

    hotspots.forEach(btn => {
      btn.addEventListener('click', () => {
        hotspots.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const id = btn.getAttribute('data-approach');
        const customTitle = btn.getAttribute('data-title');
        const customDesc = btn.getAttribute('data-desc');
        const data = (customTitle && customDesc)
          ? { title: customTitle, desc: customDesc }
          : pinLabels[id];

        if (dispNum) dispNum.textContent = '0' + id;
        if (data) {
          if (dispTitle) dispTitle.textContent = data.title;
          if (dispDesc) dispDesc.textContent = data.desc;
        }
      });
    });
  }

  // Implementation Timeline Scroll Progress
  const timeline = document.getElementById('detailTimeline');
  if (timeline) {
    const fill = document.getElementById('detailTimelineFill');
    const nodes = timeline.querySelectorAll('.detail-step-node');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (fill) fill.style.width = '100%';
          nodes.forEach((n, i) => {
            setTimeout(() => {
              n.classList.add('in-view');
              if (i === 0) n.classList.add('active');
            }, i * 140);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    observer.observe(timeline);

    nodes.forEach(node => {
      node.addEventListener('click', () => {
        nodes.forEach(n => n.classList.remove('active'));
        node.classList.add('active');
      });
    });
  }
}


/* =========================================================
   SERVICES PAGE: INTERACTIVE CONTROLLERS
   ========================================================= */
function initServicesPageInteractions() {
  // 1. Service Process Connected Timeline
  const timeline = document.getElementById('srvTimeline');
  if (timeline) {
    const fill = document.getElementById('srvTimelineFill');
    const steps = timeline.querySelectorAll('.srv-step-card');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (fill) fill.style.width = '100%';
          steps.forEach((step, i) => {
            setTimeout(() => {
              step.classList.add('in-view');
              if (i === 0) step.classList.add('active');
            }, i * 140);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    observer.observe(timeline);

    steps.forEach(step => {
      step.addEventListener('click', () => {
        steps.forEach(s => s.classList.remove('active'));
        step.classList.add('active');
      });
    });
  }

  // 2. Services Page Minimal FAQ Accordion
  const accordion = document.getElementById('servicesAccordion');
  if (accordion) {
    const items = accordion.querySelectorAll('.srv-faq-item');

    items.forEach(item => {
      const trigger = item.querySelector('.srv-faq-trigger');
      const content = item.querySelector('.srv-faq-content');

      if (!trigger || !content) return;

      trigger.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close other items
        items.forEach(other => {
          if (other !== item) {
            other.classList.remove('active');
            const otherTrig = other.querySelector('.srv-faq-trigger');
            const otherCont = other.querySelector('.srv-faq-content');
            if (otherTrig) otherTrig.setAttribute('aria-expanded', 'false');
            if (otherCont) otherCont.style.maxHeight = '0px';
          }
        });

        if (isActive) {
          item.classList.remove('active');
          trigger.setAttribute('aria-expanded', 'false');
          content.style.maxHeight = '0px';
        } else {
          item.classList.add('active');
          trigger.setAttribute('aria-expanded', 'true');
          content.style.maxHeight = content.scrollHeight + 30 + 'px';
        }
      });
    });
  }

  // 3. Maintenance Checklist Staggered Scroll Reveal
  const checklist = document.getElementById('maintenanceChecklist');
  if (checklist) {
    const items = checklist.querySelectorAll('.checklist-item');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          items.forEach((item, i) => {
            setTimeout(() => {
              item.classList.add('in-view');
            }, i * 120);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    observer.observe(checklist);
  }

  // 4. Vertical Diagnostic Steps Reveal
  const diag = document.getElementById('diagnosticSteps');
  if (diag) {
    const steps = diag.querySelectorAll('.diagnostic-step-item');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          steps.forEach((s, i) => {
            setTimeout(() => {
              s.classList.add('in-view');
            }, i * 140);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    observer.observe(diag);
  }
}

/* =========================================================
   EDITORIAL MAGAZINE BLOG INTERACTIONS (10 SECTIONS)
   Category filtering, Load More articles, and Newsletter
========================================================= */
function initBlogMagazineInteractions() {
  // 1. Horizontal Category Filter Pills
  const catPills = document.querySelectorAll('.mag-cat-pill');
  if (catPills.length > 0) {
    catPills.forEach(pill => {
      pill.addEventListener('click', () => {
        catPills.forEach(p => {
          p.classList.remove('active');
          p.setAttribute('aria-selected', 'false');
        });
        pill.classList.add('active');
        pill.setAttribute('aria-selected', 'true');

        const cat = pill.dataset.category || 'all';

        // Select filterable cards across the magazine sections
        const filterableCards = document.querySelectorAll(
          '.oversized-article-card, .stacked-article-card, .mosaic-article-wide, .mosaic-article-tall, .mosaic-article-standard, .tip-card, .recipe-card, .discover-article-card'
        );

        let visibleCount = 0;
        filterableCards.forEach(card => {
          const cardCat = card.dataset.category;
          const isExtraHidden = card.classList.contains('extra-article') && card.classList.contains('hidden');

          if (cat === 'all') {
            if (!isExtraHidden) {
              card.style.display = '';
              card.classList.add('is-visible');
              visibleCount++;
            }
          } else if (cardCat === cat) {
            card.style.display = '';
            card.classList.add('is-visible');
            visibleCount++;
          } else {
            card.style.display = 'none';
          }
        });

        toast(`Filtered Journal: ${pill.textContent.trim()} (${visibleCount} stories)`);
      });
    });
  }

  // 2. Load More Articles Button
  const btnLoadMore = document.getElementById('btnLoadMoreArticles');
  if (btnLoadMore) {
    btnLoadMore.addEventListener('click', () => {
      const hiddenArticles = document.querySelectorAll('.extra-article.hidden');
      if (hiddenArticles.length > 0) {
        hiddenArticles.forEach(art => {
          art.classList.remove('hidden');
          art.style.display = '';
          art.classList.add('is-visible');
        });
        btnLoadMore.textContent = 'All Articles Loaded ✓';
        btnLoadMore.disabled = true;
        toast('Archive unlocked: All 18 editorial stories now available.');
      }
    });
  }

  // 3. Editorial Newsletter Subscription
  const newsletterForm = document.getElementById('blogNewsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('.mag-newsletter-input');
      const email = input ? input.value : '';
      toast(`Subscribed! The Culinary Engineering Digest will be delivered to ${email || 'your inbox'}.`);
      newsletterForm.reset();
    });
  }
}


/* =========================================================
   BLOG DETAIL PAGE ENGINE (10 SECTIONS & DYNAMIC SLUG ROUTING)
========================================================= */
const blogArticlesData = {
  'architecture-of-continuous-heat': {
    title: 'The Architecture of Continuous Heat: Inside the 2026 Commercial Suite.',
    category: 'THERMAL ENGINEERING',
    readMeta: '8 Min Read • November 2026 • Issue No. 14',
    lead: 'How next-generation induction, combi thermodynamics, and smart energy recovery are reshaping Michelin-starred kitchens. We explore the structural engineering that keeps 16-burner lines at exact simmer points during extreme dinner-service surges.',
    author: {
      name: 'Chef Marcus Thorne',
      title: 'Executive Culinary Director • KitchenPro Advisory',
      avatar: 'assets/Confident Indian Chef Portrait.png',
      bio: 'Marcus is Executive Culinary Director at KitchenPro. With over 24 years of experience leading high-output banqueting operations across London, Dubai, and Singapore, he advises hospitality developers on commercial kitchen spatial engineering, MEP coordination, and thermal efficiency.'
    },
    coverImg: 'assets/hotel-case-study-kitchen.jpg',
    coverImg: 'assets/blog-journal-hero.jpg',
    coverCaption: 'Figure 1.0 • Continuous stainless cookline architecture with integrated Capture-Jet canopy ventilation commissioned for a 220-cover luxury hotel banqueting suite.',
    introStrong: 'In high-volume commercial foodservice, thermal instability is the invisible margin-killer. When four cold sauté pans land simultaneously on a range during a 180-cover dinner push, standard burners suffer severe temperature drops—causing proteins to sweat rather than caramelize. Understanding continuous heat architecture is how top restaurateurs overcome ticket bottlenecks.',
    toc: [
      { id: 'sec-thermodynamics', title: 'The Thermodynamics of Continuous 16-Hour Service' },
      { id: 'sec-induction-vs-gas', title: 'Multi-Zone Induction vs. Open Cast-Iron Burners' },
      { id: 'sec-energy-recovery', title: 'Smart Energy Recuperation & Duct Longevity' },
      { id: 'sec-commissioning', title: 'Field Commissioning & Safety Protocols' }
    ],
    prevArticle: {
      slug: 'heavy-duty-combi-steamer-blueprint',
      title: 'The Heavy-Duty Combi Steamer Blueprint: What Every Executive Chef Should Know Before Specifying',
      meta: 'Buying Guides • 7 Min'
    },
    nextArticle: {
      slug: 'gas-vs-induction-thermal-recovery',
      title: 'Gas vs. Induction: Analyzing Thermal Recovery Times Under 120-Cover Dinner Pressure',
      meta: 'Technology • 5 Min'
    },
    tags: ['#ThermalEngineering', '#CommercialKitchens', '#InductionCooking', '#MEPDesign', '#HACCP'],
    related: [
      {
        slug: 'heavy-duty-combi-steamer-blueprint',
        title: 'The Heavy-Duty Combi Steamer Blueprint: What Every Executive Chef Should Know Before Specifying.',
        category: 'BUYING GUIDES',
        dateRead: 'November 28, 2026 • 7 Min',
        excerpt: 'From boiler vs. boilerless steam generation to heat recovery condensation units, we break down critical technical metrics.',
        img: 'assets/kitchenpro-workflow.jpg'
      },
      {
        slug: 'gas-vs-induction-thermal-recovery',
        title: 'Gas vs. Induction: Analyzing Thermal Recovery Times Under 120-Cover Dinner Pressure.',
        category: 'TECHNOLOGY',
        dateRead: 'November 22, 2026 • 5 Min',
        excerpt: 'Side-by-side thermal camera benchmarks comparing 78 kW cast iron gas burners against multi-zone induction suites.',
        img: 'assets/gallery-cooking-range.jpg'
      },
      {
        slug: 'cold-chain-crisis-inverter-compressors',
        title: 'The Cold Chain Crisis: Why Inverter Compressors Cut 34% in Annual Spoilage.',
        category: 'MAINTENANCE',
        dateRead: 'November 18, 2026 • 4 Min',
        excerpt: 'How variable-frequency inverter drives maintain steady -2°C temperatures even with frequent door openings.',
        img: 'assets/gallery-refrigeration-chiller.jpg'
      }
    ]
  },

  'heavy-duty-combi-steamer-blueprint': {
    title: 'The Heavy-Duty Combi Steamer Blueprint: What Every Executive Chef Should Know Before Specifying.',
    category: 'BUYING GUIDES',
    readMeta: '7 Min Read • November 2026 • Issue No. 13',
    lead: 'From boiler vs. boilerless steam injection to automatic descaling cassettes, we evaluate the durability factors that differentiate ten-year commercial workhorses from failure-prone units.',
    author: {
      name: 'David Miller',
      title: 'Chief Hardware Auditor • KitchenPro Engineering',
      avatar: 'assets/Confident Indian Chef Portrait.png',
      bio: 'David leads hardware testing and lifecycle validation at KitchenPro, with over 18 years testing thermal stamina across industrial convection and combi steaming appliances.'
    },
    coverImg: 'assets/kitchenpro-workflow.jpg',
    coverCaption: 'Figure 1.0 • High-capacity combi steam suite with direct water filtration and integrated steam condensators.',
    introStrong: 'Specifying a commercial combi steamer is often the largest single equipment investment in a commercial kitchen fitout. Selecting the wrong boiler configuration or neglecting local water hardness leads to catastrophic heating element failures within eighteen months.',
    toc: [
      { id: 'sec-steam-tech', title: 'Boiler vs. Direct Boilerless Flash Injection' },
      { id: 'sec-water-filtration', title: 'Water Chemistry: The Limescale Hazard' },
      { id: 'sec-convection-velocity', title: 'Fan Velocity Curves & Edge-to-Edge Uniformity' },
      { id: 'sec-cleaning-cycles', title: 'Automated Chemical Wash Cycles' }
    ],
    prevArticle: {
      slug: 'architecture-of-continuous-heat',
      title: 'The Architecture of Continuous Heat: Inside the 2026 Commercial Suite',
      meta: 'Thermal Engineering • 8 Min'
    },
    nextArticle: {
      slug: 'cold-chain-crisis-inverter-compressors',
      title: 'The Cold Chain Crisis: Why Inverter Compressors Cut 34% in Annual Spoilage',
      meta: 'Maintenance • 4 Min'
    },
    tags: ['#CombiSteamer', '#CulinaryEngineering', '#WaterFiltration', '#KitchenDesign', '#SteamCooking'],
    related: [
      {
        slug: 'architecture-of-continuous-heat',
        title: 'The Architecture of Continuous Heat: Inside the 2026 Commercial Suite.',
        category: 'THERMAL ENGINEERING',
        dateRead: 'November 30, 2026 • 8 Min',
        excerpt: 'How next-generation induction, combi thermodynamics, and smart energy recovery are reshaping Michelin-starred kitchens.',
        img: 'assets/hotel-case-study-kitchen.jpg'
      },
      {
        slug: 'sous-vide-combi-seared-wagyu',
        title: '48-Hour Sous-Vide & Combi-Seared Wagyu Ribeye: Precision Cooking Benchmark.',
        category: 'RECIPES',
        dateRead: 'November 15, 2026 • 5 Min',
        excerpt: 'Harnessing exact 0.1°C steam saturation curves for zero-loss meat tenderization and rapid pan searing.',
        img: 'assets/Smiling Chef Sprinkling Herbs Over Skillet.png'
      },
      {
        slug: 'gas-vs-induction-thermal-recovery',
        title: 'Gas vs. Induction: Analyzing Thermal Recovery Times Under 120-Cover Dinner Pressure.',
        category: 'TECHNOLOGY',
        dateRead: 'November 22, 2026 • 5 Min',
        excerpt: 'Side-by-side thermal camera benchmarks comparing 78 kW cast iron gas burners against multi-zone induction suites.',
        img: 'assets/gallery-cooking-range.jpg'
      }
    ]
  },

  'gas-vs-induction-thermal-recovery': {
    title: 'Gas vs. Induction: Analyzing Thermal Recovery Times Under 120-Cover Dinner Pressure.',
    category: 'TECHNOLOGY',
    readMeta: '5 Min Read • November 2026 • Issue No. 12',
    lead: 'We mounted high-speed thermocouple loggers and FLIR thermal cameras to 78 kW cast-iron open burners and multi-zone induction suites during intense Friday night services. Here is what the data reveals.',
    author: {
      name: 'Dr. Aris Vance',
      title: 'Senior Thermal Physicist • KitchenPro Labs',
      avatar: 'assets/Confident Indian Chef Portrait.png',
      bio: 'Dr. Vance holds a doctorate in industrial thermodynamics and oversees laboratory endurance testing for KitchenPro commercial ranges and induction coils.'
    },
    coverImg: 'assets/gallery-cooking-range.jpg',
    coverCaption: 'Figure 1.0 • Thermal camera logging showing instant pan coupling on commercial induction compared to radiated heat escape on standard atmospheric gas rings.',
    introStrong: 'In our 120-cover trial, induction delivered pans to 200°C in an average of 14 seconds compared to 42 seconds for open natural gas. Crucially, cookline ambient air temperatures dropped by 7.2°C, drastically improving kitchen crew endurance.',
    toc: [
      { id: 'sec-thermal-data', title: 'Empirical Thermal Camera Data' },
      { id: 'sec-energy-tariffs', title: 'Energy Tariffs: The Real Operational Cost' },
      { id: 'sec-culinary-feel', title: 'Chef Instinct & Pan Flipping Mechanics' },
      { id: 'sec-hybrid-layout', title: 'The Hybrid Solution: Combining Gas & Induction' }
    ],
    prevArticle: {
      slug: 'heavy-duty-combi-steamer-blueprint',
      title: 'The Heavy-Duty Combi Steamer Blueprint: What Every Executive Chef Should Know Before Specifying',
      meta: 'Buying Guides • 7 Min'
    },
    nextArticle: {
      slug: 'cold-chain-crisis-inverter-compressors',
      title: 'The Cold Chain Crisis: Why Inverter Compressors Cut 34% in Annual Spoilage',
      meta: 'Maintenance • 4 Min'
    },
    tags: ['#Induction', '#GasBurners', '#EnergyEfficiency', '#ThermalPhysics', '#CommercialRanges'],
    related: [
      {
        slug: 'architecture-of-continuous-heat',
        title: 'The Architecture of Continuous Heat: Inside the 2026 Commercial Suite.',
        category: 'THERMAL ENGINEERING',
        dateRead: 'November 30, 2026 • 8 Min',
        excerpt: 'How next-generation induction, combi thermodynamics, and smart energy recovery are reshaping Michelin-starred kitchens.',
        img: 'assets/hotel-case-study-kitchen.jpg'
      },
      {
        slug: 'cold-chain-crisis-inverter-compressors',
        title: 'The Cold Chain Crisis: Why Inverter Compressors Cut 34% in Annual Spoilage.',
        category: 'MAINTENANCE',
        dateRead: 'November 18, 2026 • 4 Min',
        excerpt: 'How variable-frequency inverter drives maintain steady -2°C temperatures even with frequent door openings.',
        img: 'assets/gallery-refrigeration-chiller.jpg'
      },
      {
        slug: 'ergonomic-work-triangle-geometry',
        title: 'The Ergonomic 1.8m Work Triangle: How Back-of-House Geometry Dictates Ticket Velocity.',
        category: 'KITCHEN TIPS',
        dateRead: 'November 14, 2026 • 6 Min',
        excerpt: 'Every 2 extra meters a line cook walks translates to 15 seconds of ticket delay. Discover zero-collision pathways.',
        img: 'assets/commercial-kitchen-cad-planning.jpg'
      }
    ]
  },

  'cold-chain-crisis-inverter-compressors': {
    title: 'The Cold Chain Crisis: Why Inverter Compressors Cut 34% in Annual Spoilage.',
    category: 'MAINTENANCE',
    readMeta: '4 Min Read • November 2026 • Issue No. 11',
    lead: 'Frequent door openings during busy lunch rushes spike cabinet temperatures by up to 8°C. We examine how variable-frequency inverter compressors protect seafood and dairy while trimming electrical bills.',
    author: {
      name: 'Liam Chen',
      title: 'Cold Chain Lead • KitchenPro Engineering',
      avatar: 'assets/Confident Indian Chef Portrait.png',
      bio: 'Liam oversees cold storage design, blast chiller installations, and HACCP telemetry compliance across major hotel and airline catering kitchens.'
    },
    coverImg: 'assets/gallery-refrigeration-chiller.jpg',
    coverCaption: 'Figure 1.0 • Upright commercial refrigerator with Carel intelligent micro-controller and R290 natural refrigerant.',
    introStrong: 'A typical restaurant reach-in refrigerator door opens 240 times during a busy 4-hour shift. Standard on/off compressors cause severe temperature sawtooth swings, accelerating bacterial spoilage and ice crystallization on premium meats.',
    toc: [
      { id: 'sec-sawtooth', title: 'The Sawtooth Temperature Dilemma' },
      { id: 'sec-inverter-vfd', title: 'Variable-Frequency Drive Modulation' },
      { id: 'sec-r290-refrigerant', title: 'R290 Natural Refrigerant Thermodynamics' },
      { id: 'sec-haccp-logging', title: 'Automated Cloud HACCP Telemetry' }
    ],
    prevArticle: {
      slug: 'gas-vs-induction-thermal-recovery',
      title: 'Gas vs. Induction: Analyzing Thermal Recovery Times Under 120-Cover Dinner Pressure',
      meta: 'Technology • 5 Min'
    },
    nextArticle: {
      slug: 'ergonomic-work-triangle-geometry',
      title: 'The Ergonomic 1.8m Work Triangle: How Back-of-House Geometry Dictates Ticket Velocity',
      meta: 'Kitchen Tips • 6 Min'
    },
    tags: ['#Refrigeration', '#ColdChain', '#HACCP', '#InverterDrive', '#CommercialKitchens'],
    related: [
      {
        slug: 'architecture-of-continuous-heat',
        title: 'The Architecture of Continuous Heat: Inside the 2026 Commercial Suite.',
        category: 'THERMAL ENGINEERING',
        dateRead: 'November 30, 2026 • 8 Min',
        excerpt: 'How next-generation induction, combi thermodynamics, and smart energy recovery are reshaping Michelin-starred kitchens.',
        img: 'assets/hotel-case-study-kitchen.jpg'
      },
      {
        slug: 'quarterly-kitchen-preventive-maintenance',
        title: 'Quarterly Commercial Kitchen Preventive Maintenance Checklist.',
        category: 'MAINTENANCE',
        dateRead: 'October 24, 2026 • 6 Min',
        excerpt: 'Step-by-step audit protocols covering electrical load balancing, gas solenoid testing, and refrigeration condenser coil descaling.',
        img: 'assets/commercial-kitchen-service-technician.jpg'
      },
      {
        slug: 'prep-counter-ergonomics-fatigue',
        title: 'Refrigerated Prep Counter Ergonomics: Reducing Bending Fatigue on the Line.',
        category: 'KITCHEN TIPS',
        dateRead: 'October 05, 2026 • 4 Min',
        excerpt: 'Optimizing GN pan layout angles to eliminate lumbar strain during 6-hour plating rushes.',
        img: 'assets/refrigeration-card.jpg'
      }
    ]
  },

  'ergonomic-work-triangle-geometry': {
    title: 'The Ergonomic 1.8m Work Triangle: How Back-of-House Geometry Dictates Ticket Velocity.',
    category: 'KITCHEN TIPS',
    readMeta: '6 Min Read • November 2026 • Issue No. 10',
    lead: 'Every two unnecessary meters a line cook walks between cold storage, prep cutting, and the range costs fifteen seconds per ticket. We dissect zero-collision spatial layouts.',
    author: {
      name: 'Sarah Jenkins',
      title: 'Spatial Architect • KitchenPro Planning Desk',
      avatar: 'assets/Confident Indian Chef Portrait.png',
      bio: 'Sarah is a certified FCSI culinary architect specializing in ergonomics, MEP pathway isolation, and high-density banquet kitchen planning.'
    },
    coverImg: 'assets/commercial-kitchen-cad-planning.jpg',
    coverCaption: 'Figure 1.0 • 3D isometric AutoCAD blueprint mapping chef traffic flows and pass-through expeditor windows.',
    introStrong: 'In commercial kitchen design, spatial bottlenecks are invisible until the dinner ticket rush arrives. Designing tight, ergonomic 1.8-meter workstations allows line cooks to pivot without stepping—slashing service latency by 35%.',
    toc: [
      { id: 'sec-pivot-radius', title: 'The 360-Degree Pivot Radius' },
      { id: 'sec-aisle-width', title: 'Optimal Cookline Aisle Width: 1,050mm to 1,200mm' },
      { id: 'sec-soiled-loop', title: 'Isolating the Soiled Warewashing Loop' },
      { id: 'sec-pass-geometry', title: 'The Expeditor Pass as a Thermal Barrier' }
    ],
    prevArticle: {
      slug: 'cold-chain-crisis-inverter-compressors',
      title: 'The Cold Chain Crisis: Why Inverter Compressors Cut 34% in Annual Spoilage',
      meta: 'Maintenance • 4 Min'
    },
    nextArticle: {
      slug: 'high-torque-dough-rheology',
      title: 'High-Torque Dough Rheology: Gear Transmissions in Artisan Bread Production',
      meta: 'Technology • 5 Min'
    },
    tags: ['#SpatialDesign', '#Ergonomics', '#KitchenPlanning', '#CADBlueprints', '#Throughput'],
    related: [
      {
        slug: 'architecture-of-continuous-heat',
        title: 'The Architecture of Continuous Heat: Inside the 2026 Commercial Suite.',
        category: 'THERMAL ENGINEERING',
        dateRead: 'November 30, 2026 • 8 Min',
        excerpt: 'How next-generation induction, combi thermodynamics, and smart energy recovery are reshaping Michelin-starred kitchens.',
        img: 'assets/hotel-case-study-kitchen.jpg'
      },
      {
        slug: 'high-pressure-warewashing-condensate',
        title: 'High-Pressure Warewashing: Eliminating External Steam with Heat Condensate Recovery.',
        category: 'MAINTENANCE',
        dateRead: 'November 05, 2026 • 4 Min',
        excerpt: 'How internal heat exchangers capture waste exhaust steam to preheat incoming rinse water, slashing bills by 30%.',
        img: 'assets/kitchenpro-warewashing.jpg'
      },
      {
        slug: 'prep-counter-ergonomics-fatigue',
        title: 'Refrigerated Prep Counter Ergonomics: Reducing Bending Fatigue on the Line.',
        category: 'KITCHEN TIPS',
        dateRead: 'October 05, 2026 • 4 Min',
        excerpt: 'Optimizing GN pan layout angles to eliminate lumbar strain during 6-hour plating rushes.',
        img: 'assets/refrigeration-card.jpg'
      }
    ]
  }
};

function initBlogDetailPage() {
  const isDetailPage = document.body.classList.contains('blog-detail-body');
  if (!isDetailPage) return;

  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('slug') || 'architecture-of-continuous-heat';
  const data = blogArticlesData[slug];

  if (data) {
    // 1. Meta & Document Title
    document.title = `${data.title} | KitchenPro Journal`;
    const metaDesc = document.getElementById('pageMetaDesc');
    if (metaDesc) metaDesc.setAttribute('content', data.lead);

    // 2. Breadcrumb
    const bcTitle = document.getElementById('bcTitle');
    if (bcTitle) bcTitle.textContent = data.title;

    // 3. Hero
    const artCat = document.getElementById('artCategoryBadge');
    if (artCat) artCat.textContent = data.category;

    const artMeta = document.getElementById('artReadMeta');
    if (artMeta) artMeta.textContent = data.readMeta;

    const artTitle = document.getElementById('artTitle');
    if (artTitle) artTitle.innerHTML = data.title;

    const artLead = document.getElementById('artLead');
    if (artLead) artLead.textContent = data.lead;

    const authorAvatar = document.getElementById('artAuthorAvatar');
    if (authorAvatar && data.author.avatar) authorAvatar.src = data.author.avatar;

    const authorName = document.getElementById('artAuthorName');
    if (authorName) authorName.textContent = data.author.name;

    const authorTitle = document.getElementById('artAuthorTitle');
    if (authorTitle) authorTitle.textContent = data.author.title;

    // 4. Cover Image & Caption
    const coverImg = document.getElementById('artCoverImg');
    if (coverImg && data.coverImg) coverImg.src = data.coverImg;

    const coverCap = document.getElementById('artCoverCaption');
    if (coverCap && data.coverCaption) coverCap.textContent = data.coverCaption;

    // 5. Intro Callout
    const introStrong = document.getElementById('artIntroStrong');
    if (introStrong && data.introStrong) introStrong.textContent = data.introStrong;

    // 6. Table of Contents
    const tocList = document.getElementById('artTocList');
    if (tocList && data.toc) {
      tocList.innerHTML = data.toc.map((item, idx) => `
        <li>
          <a href="#${item.id}" class="toc-item-link">
            <span class="toc-num">0${idx + 1}.</span>
            <span class="toc-text">${item.title}</span>
          </a>
        </li>
      `).join('');
    }

    // 7. Author Bio
    const bioAvatar = document.getElementById('artBioAvatar');
    if (bioAvatar && data.author.avatar) bioAvatar.src = data.author.avatar;

    const bioName = document.getElementById('artBioName');
    if (bioName) bioName.textContent = data.author.name;

    const bioText = document.getElementById('artBioText');
    if (bioText && data.author.bio) bioText.textContent = data.author.bio;

    // 8. Tags
    const tagsRow = document.getElementById('artTagsRow');
    if (tagsRow && data.tags) {
      tagsRow.innerHTML = `<span class="tag-label">Tags:</span>` +
        data.tags.map(tag => `<a href="blog.html" class="art-tag-pill">${tag}</a>`).join(' ');
    }

    // 9. Previous / Next
    const prevCard = document.getElementById('pnPrevCard');
    const prevTitle = document.getElementById('pnPrevTitle');
    const prevCat = document.getElementById('pnPrevCat');
    if (prevCard && data.prevArticle) {
      prevCard.href = `blog-detail.html?slug=${data.prevArticle.slug}`;
      if (prevTitle) prevTitle.textContent = data.prevArticle.title;
      if (prevCat) prevCat.textContent = data.prevArticle.meta;
    }

    const nextCard = document.getElementById('pnNextCard');
    const nextTitle = document.getElementById('pnNextTitle');
    const nextCat = document.getElementById('pnNextCat');
    if (nextCard && data.nextArticle) {
      nextCard.href = `blog-detail.html?slug=${data.nextArticle.slug}`;
      if (nextTitle) nextTitle.textContent = data.nextArticle.title;
      if (nextCat) nextCat.textContent = data.nextArticle.meta;
    }

    // 10. Related Articles
    const relatedGrid = document.getElementById('artRelatedGrid');
    if (relatedGrid && data.related) {
      relatedGrid.innerHTML = data.related.map(rel => `
        <article class="discover-article-card">
          <a href="blog-detail.html?slug=${rel.slug}" class="discover-thumb-frame" style="display:block;">
            <img src="${rel.img}" alt="${rel.title}" class="discover-img">
            <span class="discover-tag">${rel.category}</span>
          </a>
          <div class="discover-card-body">
            <span class="discover-date">${rel.dateRead}</span>
            <h4 class="discover-title">
              <a href="blog-detail.html?slug=${rel.slug}" class="title-link">${rel.title}</a>
            </h4>
            <p class="discover-excerpt">${rel.excerpt}</p>
            <a href="blog-detail.html?slug=${rel.slug}" class="discover-link">Read Full Guide &rarr;</a>
          </div>
        </article>
      `).join('');
    }
  }

  // Smooth TOC Jumping with Header Offset
  document.querySelectorAll('.toc-item-link').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId.startsWith('#')) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          const headerOffset = 90;
          const elementPosition = targetEl.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // Share Actions
  const btnCopy = document.getElementById('btnCopyLink');
  const btnTrigger = document.getElementById('btnShareTrigger');
  const copyAction = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      toast('Article URL copied to clipboard!');
    }).catch(() => {
      toast('Article URL: ' + window.location.href);
    });
  };

  btnCopy?.addEventListener('click', copyAction);
  btnTrigger?.addEventListener('click', copyAction);

  document.getElementById('btnShareLinkedIn')?.addEventListener('click', () => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${title}`, '_blank');
  });

  document.getElementById('btnSharePrint')?.addEventListener('click', () => {
    window.print();
  });
}

const initAboutPageEnhancements = () => {
  if (!document.querySelector('.about-hero-editorial')) return;
  if (document.body.dataset.aboutEnhancementsReady === '1') return;
  document.body.dataset.aboutEnhancementsReady = '1';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const revealTargets = [];
  const registerGroup = (selector, stepMs = 85, extraClass = '') => {
    const items = document.querySelectorAll(selector);
    items.forEach((el, idx) => {
      el.classList.add('kp-about-reveal');
      if (extraClass) el.classList.add(extraClass);
      el.style.setProperty('--kp-delay', `${idx * stepMs}ms`);
      revealTargets.push(el);
    });
  };

  registerGroup('.about-capabilities-section .section-head-editorial', 0);
  registerGroup('.about-capability-card', 90);
  registerGroup('.capabilities-side-arch', 0);
  registerGroup('.about-spaces-header', 0);
  registerGroup('.about-project-thumb', 75);
  registerGroup('.story-arch-col', 0, 'kp-reveal-left');
  registerGroup('.story-content-col', 80);
  registerGroup('.story-niche-col', 120, 'kp-reveal-right');
  registerGroup('.pillars-section-head', 0);
  registerGroup('.pillar-architectural-card', 85);
  registerGroup('.methodology-head', 0);
  registerGroup('.stage-step-card', 110);
  registerGroup('.about-leadership-section .section-head-editorial', 0);
  registerGroup('.leader-card', 85);
  registerGroup('.about-facility-section .section-head-editorial', 0);
  registerGroup('.facility-metric-card', 80);
  registerGroup('.facility-cap-item', 80);
  registerGroup('.facility-visual-frame', 100);
  registerGroup('.testimonial-bubble-wrap', 0);

  if (!revealTargets.length) return;
  document.body.classList.add('about-anim-enabled');

  const markVisible = (el) => el.classList.add('is-visible');

  if (!('IntersectionObserver' in window)) {
    revealTargets.forEach(markVisible);
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          markVisible(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -28px 0px' }
  );

  revealTargets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      markVisible(el);
    } else {
      io.observe(el);
    }
  });

  // Safety fallback so scrolled or deep-linked targets never remain unrevealed
  window.setTimeout(() => {
    revealTargets.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          markVisible(el);
        }
      }
    });
  }, 1800);
};

const initProductsCatalogue = () => {
  const grid = document.getElementById('catalogueGrid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.catalogue-card'));
  const heroInput = document.getElementById('catalogueSearchInput');
  const inlineInput = document.getElementById('catalogueInlineSearch');
  const heroChips = document.querySelectorAll('.hero-chip-btn');
  const catTabs = document.querySelectorAll('.cat-filter-btn');
  const countLabel = document.getElementById('catalogCountLabel');
  const resetBtn = document.getElementById('resetCatalogFiltersBtn');
  const emptyResetBtn = document.getElementById('emptyResetBtn');
  const emptyState = document.getElementById('catalogueEmptyState');

  let activeCategory = 'all';
  let activeQuery = '';

  const applyFilter = (animateCards = false) => {
    const queryLower = activeQuery.trim().toLowerCase();
    const tokens = queryLower ? queryLower.split(/\s+/).filter(Boolean) : [];
    let visibleCount = 0;

    cards.forEach((card) => {
      const cat = card.getAttribute('data-category') || '';
      const subCat = card.getAttribute('data-subcategory') || '';
      const haystack = (
        (card.getAttribute('data-name') || '') +
        ' ' +
        (card.textContent || '')
      ).toLowerCase();

      const catMatch =
        activeCategory === 'all' ||
        cat === activeCategory ||
        subCat === activeCategory;
      const queryMatch =
        tokens.length === 0 || tokens.every((tok) => haystack.includes(tok));

      if (catMatch && queryMatch) {
        card.style.display = 'flex';
        if (animateCards) {
          card.classList.remove('is-filtered-in');
          void card.offsetWidth;
          card.classList.add('is-filtered-in');
        }
        visibleCount++;
      } else {
        card.style.display = 'none';
        card.classList.remove('is-filtered-in');
      }
    });

    if (countLabel) {
      countLabel.textContent = `Showing ${visibleCount} of ${cards.length} Models`;
    }

    const hasActiveFilters = activeCategory !== 'all' || queryLower.length > 0;
    if (resetBtn) resetBtn.hidden = !hasActiveFilters;
    if (emptyState) emptyState.hidden = visibleCount > 0;
  };

  const setCategory = (cat, scrollIntoView = false) => {
    const normalized = cat === 'ventilation' ? 'warewashing' : cat || 'all';
    activeCategory = cat === 'ventilation' ? 'ventilation' : normalized;

    heroChips.forEach((btn) => {
      const match = btn.getAttribute('data-filter') === normalized;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    catTabs.forEach((btn) => {
      const match = btn.getAttribute('data-cat') === normalized;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    applyFilter(true);
    if (scrollIntoView) {
      document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const syncQuery = (val) => {
    activeQuery = val;
    if (heroInput && heroInput.value !== val) heroInput.value = val;
    if (inlineInput && inlineInput.value !== val) inlineInput.value = val;
    applyFilter(false);
  };

  const resetAllFilters = () => {
    activeCategory = 'all';
    syncQuery('');
    setCategory('all', false);
  };

  heroChips.forEach((btn) => {
    btn.addEventListener('click', () => {
      setCategory(btn.getAttribute('data-filter') || 'all', true);
    });
  });

  catTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      setCategory(btn.getAttribute('data-cat') || 'all', false);
    });
  });

  heroInput?.addEventListener('input', (e) => syncQuery(e.target.value));
  inlineInput?.addEventListener('input', (e) => syncQuery(e.target.value));
  resetBtn?.addEventListener('click', resetAllFilters);
  emptyResetBtn?.addEventListener('click', resetAllFilters);

  const urlCat = new URLSearchParams(window.location.search).get('cat');
  if (urlCat && ['cooking', 'refrigeration', 'prep', 'warewashing', 'ventilation'].includes(urlCat)) {
    setCategory(urlCat, false);
  } else {
    applyFilter(false);
  }
};

const initProductsPerformanceStage = () => {
  const perfStage = document.querySelector('.performance-hotspots-stage');
  if (!perfStage) return;

  const hotspotCards = perfStage.querySelectorAll('.perf-hotspot-card');
  perfStage.addEventListener('click', (e) => {
    if (!e.target.closest('.perf-hotspot-card')) {
      perfStage.classList.toggle('bright');
    }
  });

  hotspotCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasActive = card.classList.contains('active');
      hotspotCards.forEach((c) => c.classList.remove('active'));
      if (!wasActive) {
        card.classList.add('active');
        perfStage.classList.add('bright');
      } else {
        perfStage.classList.remove('bright');
      }
    });
  });
};

const initProductsPageAnimations = () => {
  if (!document.querySelector('.products-hero-section')) return;
  if (document.body.dataset.productsAnimReady === '1') return;
  document.body.dataset.productsAnimReady = '1';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const targets = [];
  const register = (selector, step = 80) => {
    document.querySelectorAll(selector).forEach((el, idx) => {
      el.classList.add('kp-prod-reveal');
      el.style.setProperty('--kp-delay', `${idx * step}ms`);
      targets.push(el);
    });
  };

  register('.products-categories-staggered .staggered-cat-card', 85);
  register('.products-catalogue-section .catalogue-card', 55);
  register('.showcase-featured-split', 0);
  register('.featured-sub-deck .sub-product-card', 85);
  register('.performance-hotspots-stage', 0);
  register('.products-use-cases-section .use-case-card', 90);
  register('.products-quality-section .quality-spec-card', 75);

  if (!targets.length) return;
  document.body.classList.add('products-anim-enabled');

  const show = (el) => el.classList.add('is-visible');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(show);
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) show(el);
    else io.observe(el);
  });

  window.setTimeout(() => {
    targets.forEach((el) => {
      if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < window.innerHeight * 1.15) {
        show(el);
      }
    });
  }, 1800);
};

const initBlogPageAnimations = () => {
  const isBlog = document.body.classList.contains('blog-magazine-body');
  const isBlogDetail = document.body.classList.contains('blog-detail-body');
  if (!isBlog && !isBlogDetail) return;
  if (document.body.dataset.blogAnimReady === '1') return;
  document.body.dataset.blogAnimReady = '1';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const targets = [];
  const register = (selector, step = 75) => {
    document.querySelectorAll(selector).forEach((el, idx) => {
      if (el.classList.contains('kp-blog-reveal')) return;
      el.classList.add('kp-blog-reveal');
      el.style.setProperty('--kp-delay', `${Math.min(idx, 5) * step}ms`);
      targets.push(el);
    });
  };

  if (isBlog) {
    register('.blog-h2-stage', 0);
    register('.mag-category-nav-wrap', 0);
    register('.blog-magazine-body .sol-section-header', 0);
    register('.oversized-article-card', 0);
    register('.stacked-article-card', 75);
    register('.mosaic-article-wide, .mosaic-article-tall, .mosaic-article-standard', 75);
    register('.product-spotlight-card', 0);
    register('.expert-quote-card', 0);
    register('.advice-point', 75);
    register('.tip-card', 70);
    register('.recipe-card', 85);
    register('.mag-newsletter-banner', 0);
    register('.discover-article-card', 75);
    register('.mag-product-collections-banner', 0);
  }

  if (isBlogDetail) {
    register('.blog-detail-body .sol-section-header', 0);
    register('.bd-hero-card', 0);
    register('.bd-cover-card', 0);
    register('.bd-intro-card', 0);
    register('.bd-toc-card', 90);
    register('.bd-content-block', 65);
    register('.bd-inline-figure', 75);
    register('.bd-hardware-card', 85);
    register('.bd-insight-card', 0);
    register('.bd-takeaway-card', 75);
    register('.bd-author-bio-card', 0);
    register('.bd-pn-card', 85);
    register('.bd-related-grid .discover-article-card', 75);
    register('.bd-final-cta .h2-final-cta-card', 0);
  }

  if (!targets.length) return;
  document.body.classList.add('blog-anim-enabled');

  const show = (el) => el.classList.add('is-visible');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(show);
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94 && !el.classList.contains('hidden')) {
      show(el);
    } else {
      io.observe(el);
    }
  });

  window.setTimeout(() => {
    targets.forEach((el) => {
      if (!el.classList.contains('is-visible') && !el.classList.contains('hidden') && el.getBoundingClientRect().top < window.innerHeight * 1.15) {
        show(el);
      }
    });
  }, 1800);
};

/* =========================================================
   AUTH PAGES (LOGIN & REGISTER): VALIDATION & PASSWORD TOGGLE
========================================================= */
const initAuthPages = () => {
  if (!document.body.classList.contains('auth-page-body')) return;

  // Password show/hide toggles
  const EYE_OPEN_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

  document.querySelectorAll('.kp-pwd-toggle').forEach(btn => {
    const inputId = btn.getAttribute('data-target');
    const input = inputId ? document.getElementById(inputId) : null;
    if (!input) return;
    btn.innerHTML = EYE_OPEN_SVG;
    btn.addEventListener('click', () => {
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.innerHTML = showing ? EYE_OPEN_SVG : EYE_OFF_SVG;
      btn.setAttribute('aria-pressed', String(!showing));
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const setStatus = (box, type, title, msg) => {
    if (!box) return;
    box.hidden = false;
    box.className = `auth-status-banner auth-status-${type}`;
    box.innerHTML = `<strong>${title}</strong><span>${msg}</span>`;
  };

  // Login Form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    const emailInput = document.getElementById('loginEmail');
    const pwdInput = document.getElementById('loginPassword');
    const rememberBox = document.getElementById('rememberMe');
    const statusBox = document.getElementById('loginStatusBox');
    const forgotBtn = document.getElementById('forgotPwdLink');

    const remembered = safeGetStorage('kp-remember-email');
    if (remembered && emailInput) {
      emailInput.value = remembered;
      if (rememberBox) rememberBox.checked = true;
    }

    if (forgotBtn) {
      forgotBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setStatus(
          statusBox,
          'info',
          'Password Reset Request',
          'Password reset endpoint is not configured in this static frontend yet. Connect your auth backend API or contact support@kitchenpro.example for account recovery.'
        );
      });
    }

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = (emailInput?.value || '').trim();
      const pwd = pwdInput?.value || '';

      if (!emailRegex.test(email)) {
        setStatus(statusBox, 'error', 'Valid Email Required', 'Please enter a valid business email address.');
        emailInput?.focus();
        return;
      }
      if (pwd.length < 6) {
        setStatus(statusBox, 'error', 'Password Required', 'Please enter your password (at least 6 characters).');
        pwdInput?.focus();
        return;
      }

      if (rememberBox?.checked) safeSetStorage('kp-remember-email', email);
      else safeSetStorage('kp-remember-email', '');

      setStatus(
        statusBox,
        'info',
        'Validation Passed — Backend Auth Integration Pending',
        `Credentials verified on the client for ${email}. Connect your server authentication endpoint to establish a live user session.`
      );
      toast('Client validation complete. Authentication backend API integration is pending.');
    });
  }

  // Register Form
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    const statusBox = document.getElementById('registerStatusBox');
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = document.getElementById('regName')?.value.trim() || '';
      const email = document.getElementById('regEmail')?.value.trim() || '';
      const phone = document.getElementById('regPhone')?.value.trim() || '';
      const business = document.getElementById('regBusiness')?.value.trim() || '';
      const bizType = document.getElementById('regBizType')?.value || '';
      const pwd = document.getElementById('regPassword')?.value || '';
      const confirmPwd = document.getElementById('regConfirmPassword')?.value || '';
      const termsChecked = document.getElementById('regTerms')?.checked;

      if (fullName.length < 2) {
        setStatus(statusBox, 'error', 'Full Name Required', 'Please enter your full name.');
        return;
      }
      if (!emailRegex.test(email)) {
        setStatus(statusBox, 'error', 'Invalid Email Address', 'Please enter a valid business email address.');
        return;
      }
      if (phone.replace(/\D/g, '').length < 7) {
        setStatus(statusBox, 'error', 'Valid Phone Number Required', 'Please enter a valid business contact phone number.');
        return;
      }
      if (business.length < 2 || !bizType) {
        setStatus(statusBox, 'error', 'Business Details Required', 'Please enter your business name and select a hospitality business type.');
        return;
      }
      if (pwd.length < 8) {
        setStatus(statusBox, 'error', 'Password Too Short', 'Password must be at least 8 characters long.');
        return;
      }
      if (pwd !== confirmPwd) {
        setStatus(statusBox, 'error', 'Passwords Do Not Match', 'Confirm Password must match Password exactly.');
        return;
      }
      if (!termsChecked) {
        setStatus(statusBox, 'error', 'Terms Acceptance Required', 'Please agree to the Terms & Conditions and Privacy Policy to continue.');
        return;
      }

      setStatus(
        statusBox,
        'info',
        'Registration Validated — Backend Integration Pending',
        `All details validated for ${business} (${email}). Connect your registration backend API to provision this commercial account.`
      );
      toast('Registration validated. Backend API integration is pending.');
    });
  }
};

const initContactPageInteractions = () => {
  if (!document.body.classList.contains('contact-page-body')) return;

  const form = document.getElementById('contactProjectForm');
  const successBox = document.getElementById('contactFormSuccess');
  const refCodeEl = document.getElementById('enquiryRefCode');
  const contextBanner = document.getElementById('contactContextBanner');
  const contextText = document.getElementById('contactContextText');
  const reqSelect = document.getElementById('cRequirement');
  const msgArea = document.getElementById('cMessage');

  // Auto-populate context from URL parameters (?product=, ?subject=, ?inquiry=, ?type=)
  const params = new URLSearchParams(window.location.search);
  const urlContext =
    params.get('product') ||
    params.get('subject') ||
    params.get('inquiry') ||
    params.get('type');

  if (urlContext && contextBanner && contextText) {
    const cleanLabel = urlContext.replace(/[-_]+/g, ' ');
    contextText.textContent = `Pre-loaded Engineering Context: ${cleanLabel}`;
    contextBanner.hidden = false;
    if (msgArea && !msgArea.value) {
      msgArea.value = `Enquiry regarding: ${cleanLabel}. Please share engineering specifications, sizing advice, and commercial pricing.`;
    }
    if (reqSelect) {
      const lower = cleanLabel.toLowerCase();
      if (lower.includes('repair') || lower.includes('service')) {
        reqSelect.value = 'AMC & Emergency Repair';
      } else if (lower.includes('install')) {
        reqSelect.value = 'Installation & Commissioning';
      } else if (lower.includes('consult') || lower.includes('blueprint')) {
        reqSelect.value = 'Live Consultation & CAD Audit';
      } else if (params.get('product')) {
        reqSelect.value = 'Individual Equipment Quotation';
      }
    }
  }

  // Prefill & scroll triggers for Consultation / Showroom buttons
  document.querySelectorAll('.js-prefill-enquiry').forEach((btn) => {
    btn.addEventListener('click', () => {
      const req = btn.getAttribute('data-requirement');
      if (reqSelect && req) {
        const optionMatch = Array.from(reqSelect.options).find((o) => o.value === req || o.textContent.trim() === req);
        if (optionMatch) reqSelect.value = optionMatch.value;
      }
      if (contextBanner && contextText && req) {
        contextText.textContent = `Selected Enquiry Mode: ${req}`;
        contextBanner.hidden = false;
      }
      document.getElementById('project-enquiry')?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => document.getElementById('cName')?.focus(), 450);
    });
  });

  // Form submission feedback
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (refCodeEl) {
        refCodeEl.textContent = `KP-2026-${Math.floor(100 + Math.random() * 899)}`;
      }
      if (successBox) {
        successBox.hidden = false;
      }
      if (typeof toast === 'function') {
        toast('Project enquiry submitted! Our engineering desk will respond within 4 hours.');
      }
      form.reset();
    });
  }

  // FAQ Accordion
  const faqAccordion = document.getElementById('contactFaqAccordion');
  if (faqAccordion) {
    const items = faqAccordion.querySelectorAll('.srv-faq-item');
    items.forEach((item) => {
      const trigger = item.querySelector('.srv-faq-trigger');
      const content = item.querySelector('.srv-faq-content');
      const icon = item.querySelector('.faq-q-icon');
      trigger?.addEventListener('click', () => {
        const wasActive = item.classList.contains('active');
        items.forEach((other) => {
          other.classList.remove('active');
          other.querySelector('.srv-faq-trigger')?.setAttribute('aria-expanded', 'false');
          const oc = other.querySelector('.srv-faq-content');
          if (oc) oc.style.maxHeight = null;
          const oi = other.querySelector('.faq-q-icon');
          if (oi) oi.textContent = '+';
        });
        if (!wasActive) {
          item.classList.add('active');
          trigger.setAttribute('aria-expanded', 'true');
          if (content) content.style.maxHeight = `${content.scrollHeight}px`;
          if (icon) icon.textContent = '−';
        }
      });
    });
  }

  // Scroll Reveal on Contact Sections
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const revealTargets = [];
  document.querySelectorAll(
    '.contact-info-card, .contact-form-panel, .contact-side-dossier, .contact-process-step, .contact-split-feature, .contact-map-layout, .contact-support-card'
  ).forEach((el, idx) => {
    el.classList.add('kp-contact-reveal');
    el.style.setProperty('--kp-delay', `${(idx % 4) * 75}ms`);
    revealTargets.push(el);
  });

  if (!revealTargets.length) return;
  document.body.classList.add('contact-anim-enabled');

  const markVisible = (el) => el.classList.add('is-visible');
  if (!('IntersectionObserver' in window)) {
    revealTargets.forEach(markVisible);
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          markVisible(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  revealTargets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) markVisible(el);
    else io.observe(el);
  });

  window.setTimeout(() => {
    revealTargets.forEach((el) => {
      if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < window.innerHeight * 1.15) {
        markVisible(el);
      }
    });
  }, 1800);
};

const startPostHeroInteractions = () => {
  initTestimonialsSlider();
  initHeroParallax();
  initBlogDetailPage();
  initBlogMagazineInteractions();
  initBlogPageAnimations();
  initAuthPages();
  initContactPageInteractions();
  initServicesPageInteractions();
  initSolutionDetailPageInteractions();
  initSolutionsCadBlueprint();
  initSolutionsEquipmentExplorer();
  initSolutionsWorkflowSlider();
  initSolutionsTimeline();
  initSolutionsFaqAccordion();
  initProductsHeroSlideshow();
  initProductsHeroInteractive();
  initProductsCatalogue();
  initProductsPerformanceStage();
  initProductsPageAnimations();
  initFeaturedEquipmentGallery();
  initHome2ApplianceQuickView();
  initInteractiveTimeline();
  initServicesSelector();
  initScrollReveals();
  initHero1InteractiveEquipment();
  initH2InteractiveEquipment();
  initAboutPageEnhancements();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startPostHeroInteractions);
} else {
  startPostHeroInteractions();
}
