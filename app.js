/* ==========================================================================
   Full Screen Presentation Mode Application Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const TOTAL_PAGES = 19;
  let activePageIndex = 0;
  let isPresentationActive = false;
  let presentationInterval = null;
  let progressInterval = null;
  let autohideTimeout = null;

  const SLIDE_DURATION = 4000; // 4 seconds per presentation slide

  const pageSlides = Array.from(document.querySelectorAll('.page-slide'));
  const pageDisplay = document.getElementById('currentPageNum');
  const totalDisplay = document.getElementById('totalPagesNum');
  const scrubber = document.getElementById('pageScrubber');
  const prevBtn = document.getElementById('btnPrev');
  const nextBtn = document.getElementById('btnNext');

  const floatingHeader = document.getElementById('floatingHeader');
  const floatingFooter = document.getElementById('floatingFooter');

  const btnPresentation = document.getElementById('btnPresentation');
  const presentationIcon = document.getElementById('presentationIcon');
  const presentationText = document.getElementById('presentationText');
  const progressBar = document.getElementById('presentationProgressBar');
  const progressFill = document.getElementById('progressFill');

  const btnFullscreen = document.getElementById('btnFullscreen');
  const fullscreenIcon = document.getElementById('fullscreenIcon');

  // --- Display Page Slide ---
  function showPage(index) {
    if (index < 0 || index >= TOTAL_PAGES) return;

    activePageIndex = index;

    pageSlides.forEach((slide, i) => {
      if (i === activePageIndex) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    // Format page indicator numbers with leading zeros
    const pageStr = String(activePageIndex + 1).padStart(2, '0');
    pageDisplay.textContent = pageStr;
    totalDisplay.textContent = TOTAL_PAGES;
    scrubber.value = activePageIndex;

    // Enable/Disable Nav Arrows
    prevBtn.disabled = (activePageIndex === 0);
    nextBtn.disabled = (activePageIndex >= TOTAL_PAGES - 1);
  }

  function nextPage() {
    if (activePageIndex < TOTAL_PAGES - 1) {
      showPage(activePageIndex + 1);
    } else if (isPresentationActive) {
      showPage(0); // Loop back to start in presentation
    }
  }

  function prevPage() {
    if (activePageIndex > 0) {
      showPage(activePageIndex - 1);
    }
  }

  // --- Presentation Mode Controller ---
  function startPresentationTimer() {
    let startTime = Date.now();

    clearInterval(progressInterval);
    progressFill.style.width = '0%';

    progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / SLIDE_DURATION) * 100, 100);
      progressFill.style.width = `${progress}%`;

      if (elapsed >= SLIDE_DURATION) {
        clearInterval(progressInterval);
      }
    }, 50);
  }

  function togglePresentation() {
    isPresentationActive = !isPresentationActive;

    if (isPresentationActive) {
      // Activate Presentation Mode
      btnPresentation.classList.add('active');
      presentationIcon.className = 'fa-solid fa-pause';
      presentationText.textContent = 'Pause';
      progressBar.classList.add('active');

      // Request Browser Fullscreen if not already full screen
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((err) => console.warn(err));
        fullscreenIcon.className = 'fa-solid fa-compress';
      }

      startPresentationTimer();
      presentationInterval = setInterval(() => {
        nextPage();
        startPresentationTimer();
      }, SLIDE_DURATION);

      // Enable Auto-Hiding Controls
      resetAutohideTimer();
    } else {
      // Stop Presentation Mode
      btnPresentation.classList.remove('active');
      presentationIcon.className = 'fa-solid fa-play';
      presentationText.textContent = 'Start Presentation';
      progressBar.classList.remove('active');

      clearInterval(presentationInterval);
      clearInterval(progressInterval);
      presentationInterval = null;
      progressInterval = null;
      progressFill.style.width = '0%';

      // Reveal controls
      revealControls();
    }
  }

  // --- Auto-Hiding Controls Logic ---
  function revealControls() {
    floatingHeader.classList.remove('autohide');
    floatingFooter.classList.remove('autohide');
    prevBtn.classList.remove('autohide');
    nextBtn.classList.remove('autohide');
  }

  function hideControls() {
    if (isPresentationActive) {
      floatingHeader.classList.add('autohide');
      floatingFooter.classList.add('autohide');
      prevBtn.classList.add('autohide');
      nextBtn.classList.add('autohide');
    }
  }

  function resetAutohideTimer() {
    revealControls();
    clearTimeout(autohideTimeout);
    if (isPresentationActive) {
      autohideTimeout = setTimeout(hideControls, 2500);
    }
  }

  window.addEventListener('mousemove', resetAutohideTimer);

  // --- Event Listeners ---
  btnPresentation.addEventListener('click', togglePresentation);

  btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => console.warn(err));
      fullscreenIcon.className = 'fa-solid fa-compress';
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        fullscreenIcon.className = 'fa-solid fa-expand';
      }
    }
  });

  prevBtn.addEventListener('click', prevPage);
  nextBtn.addEventListener('click', nextPage);

  document.getElementById('btnFirst').addEventListener('click', () => showPage(0));
  document.getElementById('btnLast').addEventListener('click', () => showPage(TOTAL_PAGES - 1));

  scrubber.addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10);
    showPage(val);
    if (isPresentationActive) {
      startPresentationTimer();
    }
  });

  // --- Keyboard Shortcuts ---
  window.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'ArrowLeft':
      case 'PageUp':
        prevPage();
        resetAutohideTimer();
        break;
      case 'ArrowRight':
      case 'PageDown':
        nextPage();
        resetAutohideTimer();
        break;
      case ' ':
        togglePresentation();
        break;
      case 'f':
      case 'F':
        btnFullscreen.click();
        break;
      case 'Home':
        showPage(0);
        break;
      case 'End':
        showPage(TOTAL_PAGES - 1);
        break;
    }
  });

  // Initial Page Load
  showPage(0);
});
