const WEDDING_TARGET = new Date('2026-09-05T03:06:00+05:30').getTime();

const pad2 = (value) => String(value).padStart(2, '0');

function updateCountdown() {
  const now = Date.now();
  const distance = WEDDING_TARGET - now;
  const status = document.getElementById('countdownStatus');

  if (distance <= 0) {
    ['days', 'hours', 'minutes', 'seconds'].forEach((id) => {
      document.getElementById(id).textContent = '00';
    });
    status.textContent = "It’s our wedding day — the celebration has begun!";
    return;
  }

  const totalSeconds = Math.floor(distance / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  document.getElementById('days').textContent = String(days).padStart(2, '0');
  document.getElementById('hours').textContent = pad2(hours);
  document.getElementById('minutes').textContent = pad2(minutes);
  document.getElementById('seconds').textContent = pad2(seconds);
  status.textContent = '';
}

updateCountdown();
setInterval(updateCountdown, 1000);

// Background music: browsers usually require a user gesture before playback.
const bgm = document.getElementById('bgm');
const musicToggle = document.getElementById('musicToggle');
let musicPlaying = false;

musicToggle.addEventListener('click', async () => {
  try {
    if (musicPlaying) {
      bgm.pause();
      musicPlaying = false;
      musicToggle.classList.remove('playing');
      musicToggle.setAttribute('aria-label', 'Play background music');
    } else {
      await bgm.play();
      musicPlaying = true;
      musicToggle.classList.add('playing');
      musicToggle.setAttribute('aria-label', 'Pause background music');
    }
  } catch (error) {
    console.warn('Audio playback was blocked by the browser.', error);
  }
});

// Save-the-date calendar file.
document.getElementById('saveDateBtn').addEventListener('click', () => {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sowmya and Jashwanth Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:sowmya-jashwanth-wedding-20260905@example.com',
    'DTSTAMP:20260819T120000Z',
    'DTSTART:20260904T213600Z',
    'DTEND:20260905T003600Z',
    'SUMMARY:Sowmya & Jashwanth — Wedding Muhurtham',
    'LOCATION:Veksha Farmhouse, Hyderabad',
    'DESCRIPTION:Wedding Muhurtham of Sowmya and Jashwanth at 03:06 AM IST.',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Sowmya-Jashwanth-Wedding.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// Reveal-on-scroll motion.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// Horizontal, touch-friendly gallery.
const gallery = document.getElementById('galleryTrack');
const slides = [...gallery.querySelectorAll('.gallery-slide')];
const dotsWrap = document.getElementById('galleryDots');

slides.forEach((_, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'gallery-dot' + (index === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Go to photo ${index + 1}`);
  dot.addEventListener('click', () => slides[index].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }));
  dotsWrap.appendChild(dot);
});

const dots = [...dotsWrap.children];

function currentSlideIndex() {
  const galleryCenter = gallery.scrollLeft + gallery.clientWidth / 2;
  let bestIndex = 0;
  let smallestDistance = Infinity;
  slides.forEach((slide, index) => {
    const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
    const distance = Math.abs(galleryCenter - slideCenter);
    if (distance < smallestDistance) {
      smallestDistance = distance;
      bestIndex = index;
    }
  });
  return bestIndex;
}

let galleryScrollTimer;
gallery.addEventListener('scroll', () => {
  clearTimeout(galleryScrollTimer);
  galleryScrollTimer = setTimeout(() => {
    const index = currentSlideIndex();
    dots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === index));
  }, 80);
}, { passive: true });

function moveGallery(direction) {
  const index = currentSlideIndex();
  const target = Math.min(slides.length - 1, Math.max(0, index + direction));
  slides[target].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}

document.getElementById('galleryPrev').addEventListener('click', () => moveGallery(-1));
document.getElementById('galleryNext').addEventListener('click', () => moveGallery(1));

gallery.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') moveGallery(1);
  if (event.key === 'ArrowLeft') moveGallery(-1);
});

// Highlight bottom navigation based on the visible section.
const navItems = [...document.querySelectorAll('.nav-item')];
const sectionIds = ['home', 'couple', 'events', 'gallery', 'countdown'];
const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

  if (!visible) return;
  navItems.forEach((item) => item.classList.toggle('active', item.getAttribute('href') === `#${visible.target.id}`));
}, { threshold: [0.25, 0.5, 0.7] });

sectionIds.forEach((id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});
