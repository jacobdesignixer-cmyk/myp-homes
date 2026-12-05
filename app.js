// MVP Home Inspections — Interactive UI Logic

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Drawer
  const menuToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Service Cards Highlight / Reorder Controls (matching Apex Arc arrows)
  const servicesGrid = document.getElementById('servicesGrid');
  const svcPrevBtn = document.getElementById('svcPrevBtn');
  const svcNextBtn = document.getElementById('svcNextBtn');

  if (servicesGrid && svcPrevBtn && svcNextBtn) {
    svcNextBtn.addEventListener('click', () => {
      const first = servicesGrid.firstElementChild;
      if (first) servicesGrid.appendChild(first);
    });
    svcPrevBtn.addEventListener('click', () => {
      const last = servicesGrid.lastElementChild;
      if (last) servicesGrid.insertBefore(last, servicesGrid.firstElementChild);
    });
  }

  // 3. Populate & Filter Greater Chicago Service Cities (Exact list from mvphomeinspections.com)
  const primaryHubs = new Set([
    'Oak Lawn', 'Chicago', 'Orland Park', 'Tinley Park', 'Alsip', 'Burbank', 'Oak Forest'
  ]);

  const allCities = [
    'Oak Lawn', 'Chicago', 'Orland Park', 'Tinley Park', 'Alsip', 'Burbank', 'Oak Forest',
    'Bridgeview', 'Chicago Ridge', 'Country Club Hills', 'Crestwood', 'Evergreen Park',
    'Frankfort', 'Hickory Hills', 'Midlothian', 'Mokena', 'New Lenox', 'Palos Hills',
    'Willow Springs', 'Worth', 'Bedford Park', 'Berwyn', 'Blue Island', 'Bolingbrook',
    'Brookfield', 'Burr Ridge', 'Calumet City', 'Calumet Park', 'Chicago Heights', 'Cicero',
    'Countryside', 'Crest Hill', 'Crete', 'Dolton', 'Flossmoor', 'Glenwood', 'Harvey',
    'Hazel Crest', 'Hodgkins', 'Homer Glen', 'Hometown', 'Homewood', 'Justice', 'La Grange',
    'Lansing', 'Lemont', 'Lisle', 'Manhattan', 'Monee', 'Oak Park', 'Olympia Fields',
    'Plainfield', 'Richton Park', 'Sauk Village', 'South Holland', 'Thornton',
    'University Park', 'Westchester', 'Westmont', 'Willowbrook'
  ];

  const cityChipsContainer = document.getElementById('cityChips');
  const citySearchInput = document.getElementById('citySearchInput');

  function renderCities(filter = '') {
    if (!cityChipsContainer) return;
    const query = filter.trim().toLowerCase();
    const filtered = allCities.filter((city) => city.toLowerCase().includes(query));

    if (filtered.length === 0) {
      cityChipsContainer.innerHTML =
        '<p style="font-size:0.86rem; color:var(--text-muted);">No matching city in quick list—we serve all Greater Chicago &amp; surrounding rural areas! Call 708.830.8700 to confirm.</p>';
      return;
    }

    cityChipsContainer.innerHTML = filtered
      .map((city) => {
        const hubClass = primaryHubs.has(city) ? ' primary-hub' : '';
        return `<button type="button" class="city-chip${hubClass}" role="listitem" data-city="${city}">${city}, IL</button>`;
      })
      .join('');
  }

  renderCities();

  if (citySearchInput) {
    citySearchInput.addEventListener('input', (e) => {
      renderCities(e.target.value);
    });
  }

  if (cityChipsContainer) {
    cityChipsContainer.addEventListener('click', (e) => {
      const chip = e.target.closest('.city-chip');
      if (!chip) return;
      const city = chip.dataset.city;
      const addressInput = document.getElementById('inspAddress');
      if (addressInput) {
        addressInput.value = `${city}, IL `;
      }
      openBookingModal();
    });
  }

  // 4. Native <dialog> Booking Modal with Light-Dismiss Fallback & Pre-selection
  const dialog = document.getElementById('bookingDialog');
  const closeDialogBtn = document.getElementById('closeDialogBtn');
  const bookingForm = document.getElementById('bookingForm');
  const bookingConfirmation = document.getElementById('bookingConfirmation');
  const packageSelect = document.getElementById('propPackage');
  const inspDateInput = document.getElementById('inspDate');

  if (inspDateInput) {
    const today = new Date().toISOString().split('T')[0];
    inspDateInput.min = today;
  }

  function openBookingModal(packageName) {
    if (!dialog) return;
    if (packageName && packageSelect) {
      packageSelect.value = packageName;
    }
    if (bookingConfirmation) {
      bookingConfirmation.classList.remove('visible');
      bookingConfirmation.textContent = '';
    }
    if (bookingForm) {
      bookingForm.style.display = 'grid';
    }
    dialog.showModal();
  }

  document.querySelectorAll('[data-open-booking]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openBookingModal(trigger.dataset.package || '');
    });
  });

  if (closeDialogBtn && dialog) {
    closeDialogBtn.addEventListener('click', () => dialog.close());
    // Light-dismiss fallback for browsers not yet supporting closedby="any"
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        dialog.close();
      }
    });
  }

  if (bookingForm && bookingConfirmation) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!bookingForm.checkValidity()) {
        bookingForm.reportValidity();
        return;
      }
      const data = new FormData(bookingForm);
      const client = data.get('clientName');
      const date = data.get('inspectionDate');
      const time = data.get('inspectionTime');
      const pkg = data.get('propertyPackage');
      const addr = data.get('address');

      bookingForm.style.display = 'none';
      bookingConfirmation.replaceChildren();

      const heading = document.createElement('strong');
      heading.textContent = `Request Prepared for ${client}`;

      const details = document.createElement('p');
      details.style.cssText = 'margin-top:0.4rem; font-size:0.9rem;';
      details.append(
        document.createTextNode(`Package: ${pkg}`),
        document.createElement('br'),
        document.createTextNode(`Property: ${addr}`),
        document.createElement('br'),
        document.createTextNode(`Requested Slot: ${date} at ${time}`)
      );

      const note = document.createElement('p');
      note.style.cssText = 'margin-top:0.6rem; font-size:0.86rem;';
      note.append(
        document.createTextNode('A team member from MVP Home Inspections will reach out shortly to confirm pricing and schedule. For immediate or same-day booking, call '),
        Object.assign(document.createElement('a'), {
          href: 'tel:7088308700',
          textContent: '708.830.8700',
          style: 'text-decoration:underline; font-weight:700;'
        }),
        document.createTextNode(' or email '),
        Object.assign(document.createElement('a'), {
          href: 'mailto:info@mvphomeinspections.com',
          textContent: 'info@mvphomeinspections.com',
          style: 'text-decoration:underline; font-weight:700;'
        }),
        document.createTextNode('.')
      );

      bookingConfirmation.append(heading, details, note);
      bookingConfirmation.classList.add('visible');
    });
  }

  // 5. Scroll Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
});
