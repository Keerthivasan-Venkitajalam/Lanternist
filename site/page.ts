import { cinema } from './cinema.ts';
const $ = <T extends Element = HTMLElement>(s: string, e: ParentNode = document) => e.querySelector<T>(s)!,
  $$ = <T extends Element = HTMLElement>(s: string, e: ParentNode = document) => [...e.querySelectorAll<T>(s)],
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// The big screen.
{
  const hall = $('.hall'),
    film = $<HTMLVideoElement>('.hall video'),
    now = $<HTMLAnchorElement>('.now'),
    stop = $<HTMLButtonElement>('.hall .stop'),
    reel: { at: number; id: string; title: string }[] = JSON.parse($('#reel').textContent!);
  let paused = still;
  const say = () => {
      const r = reel.findLast((x) => film.currentTime >= x.at) ?? reel[0]!;
      if (now.dataset.id === r.id) return;
      now.dataset.id = r.id;
      now.hash = r.id;
      now.textContent = r.title;
    },
    play = () => {
      if (paused) film.pause();
      else film.play().catch(() => {});
      stop.textContent = paused ? 'Play the reel' : 'Pause the reel';
    };
  film.addEventListener('timeupdate', say);
  stop.onclick = () => {
    paused = !paused;
    play();
  };
  if (still)
    film.addEventListener(
      'loadeddata',
      () => {
        film.currentTime = 1.1;
      },
      { once: true },
    );
  try {
    const room = cinema($<HTMLCanvasElement>('.hall canvas'), film, { still });
    const scroll = () => {
      const k = Math.max(0, scrollY / Math.max(1, hall.offsetHeight - innerHeight));
      room.scroll = k;
      hall.style.setProperty('--gone', String(Math.min(1, k * 2.6)));
      hall.classList.toggle('inside', k > 0.45);
    };
    addEventListener('scroll', scroll, { passive: true });
    scroll();
    if (!still)
      hall.addEventListener('pointermove', (e) => {
        room.x = (e.clientX / innerWidth) * 2 - 1;
        room.y = 1 - (e.clientY / innerHeight) * 2;
      });
    new IntersectionObserver(([e]) => {
      room.seen = e!.isIntersecting;
      if (!room.seen) film.pause();
      else play();
    }).observe($('.hall .stage'));
    hall.classList.add('room');
  } catch {
    hall.classList.add('flat');
  }
  film.preload = 'auto';
  play();
  say();
}

// The strip of films. It is pulled by hand, by the buttons or by the keys, and the film in the gate runs.
{
  const strip = $('.strip'),
    all = $$('.strip li'),
    part = $('.films'),
    info = $$('.caption > div'),
    ticks = $$<HTMLButtonElement>('.ticks button'),
    clamp = (x: number) => Math.max(0, Math.min(all.length - 1, x));
  let to = Math.max(
      0,
      all.findIndex((x) => x.dataset.first !== undefined),
    ),
    is = to - 1.4,
    gate = -1,
    seen = false,
    held: { x: number; at: number; far: number } | null = null,
    speed = 0,
    running = false;
  const place = () => {
      const w = all[0]!.offsetWidth,
        step = innerWidth < 700 ? 0.2 : 0.235,
        R = w / 2 / Math.tan(step / 2);
      all.forEach((li, i) => {
        const a = (i - is) * step;
        if (Math.abs(a) > 1.35) {
          li.style.visibility = 'hidden';
          return;
        }
        li.style.visibility = 'visible';
        li.style.transform = `translate3d(${R * Math.sin(a)}px, 0, ${R * Math.cos(a) - R}px) rotateY(${a}rad)`;
        li.style.setProperty('--away', String(Math.min(1, Math.abs(i - is))));
      });
      const g = clamp(Math.round(is));
      if (g !== gate) {
        gate = g;
        const li = all[g]!;
        part.style.setProperty('--tone', li.dataset.tone!);
        info.forEach((d, i) => {
          d.hidden = i !== g;
        });
        ticks.forEach((b, i) => {
          if (i === g) b.setAttribute('aria-current', 'true');
          else b.removeAttribute('aria-current');
        });
        run();
      }
    },
    run = () =>
      all.forEach((li, i) => {
        const v = $<HTMLVideoElement>('video', li);
        if (i === gate && seen && !still) v.play().catch(() => {});
        else v.pause();
      }),
    tick = () => {
      if (!held) {
        const was = is;
        speed = still ? to - is : speed * 0.72 + (to - is) * 0.055;
        is += speed;
        if (Math.abs(to - is) < 0.0008 && Math.abs(is - was) < 0.0008) {
          is = to;
          place();
          running = false;
          return;
        }
      }
      place();
      requestAnimationFrame(tick);
    },
    go = (i: number) => {
      to = clamp(i);
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    };
  strip.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    held = { x: e.clientX, at: is, far: 0 };
    go(to);
  });
  addEventListener('pointermove', (e) => {
    if (!held) return;
    const d = e.clientX - held.x;
    held.far = Math.max(held.far, Math.abs(d));
    if (held.far > 6) strip.classList.add('pulled');
    is = Math.max(-0.4, Math.min(all.length - 0.6, held.at - d / (all[0]!.offsetWidth * 0.98)));
  });
  const drop = () => {
    if (!held) return;
    const d = is - held.at;
    to = clamp(
      Math.abs(d) < 0.12
        ? Math.round(held.at)
        : d > 0
          ? Math.max(Math.ceil(held.at + 0.01), Math.round(is))
          : Math.min(Math.floor(held.at - 0.01), Math.round(is)),
    );
    speed = 0;
    held = null;
    setTimeout(() => strip.classList.remove('pulled'));
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  strip.addEventListener('dragstart', (e) => e.preventDefault());
  strip.addEventListener('click', (e) => {
    const i = all.indexOf((e.target as Element).closest('li')!);
    if (strip.classList.contains('pulled') || (i >= 0 && i !== gate)) {
      e.preventDefault();
      if (!strip.classList.contains('pulled')) go(i);
    }
  });
  let wheel = 0;
  strip.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
      e.preventDefault();
      wheel += e.deltaX;
      if (Math.abs(wheel) > 90) {
        go(to + Math.sign(wheel));
        wheel = 0;
      }
    },
    { passive: false },
  );
  strip.addEventListener('focusin', (e) => {
    const i = all.indexOf((e.target as Element).closest('li')!);
    if (i >= 0 && !held && (e.target as Element).matches(':focus-visible')) go(i);
  });
  part.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    go(to + (e.key === 'ArrowRight' ? 1 : -1));
  });
  $<HTMLButtonElement>('.films .back').onclick = () => go(to - 1);
  $<HTMLButtonElement>('.films .on').onclick = () => go(to + 1);
  ticks.forEach((b, i) => {
    b.onclick = () => go(i);
  });
  new IntersectionObserver(
    ([e]) => {
      seen = e!.isIntersecting;
      if (seen) go(to);
      run();
    },
    { rootMargin: '10%' },
  ).observe(strip);
  new ResizeObserver(place).observe(strip);
  place();
}

// Every film has its own page over the page. The address says which one, so it can be sent to somebody.
{
  const open = () => {
    const d = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    for (const x of $$<HTMLDialogElement>('dialog[open]')) if (x !== d) x.close();
    if (d instanceof HTMLDialogElement && !d.open) {
      d.showModal();
      d.scrollTop = 0;
    }
  };
  let from = 0;
  addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const d = document.getElementById(a.hash.slice(1));
    if (!(d instanceof HTMLDialogElement)) return;
    e.preventDefault();
    from = scrollY;
    history.replaceState(null, '', a.hash);
    open();
  });
  for (const d of $$<HTMLDialogElement>('dialog')) {
    d.addEventListener('close', () => {
      for (const v of $$<HTMLVideoElement>('video', d)) v.pause();
      if (location.hash === `#${d.id}`) history.replaceState(null, '', location.pathname);
      if (from) scrollTo({ top: from, behavior: 'instant' });
    });
    d.addEventListener('click', (e) => {
      if (e.target === d || (e.target as Element).closest('.shut')) d.close();
    });
  }
  addEventListener('hashchange', open);
  open();
}

// The jury. The visitor sees both films without their names, says which one is better, and only then learns what is what.
for (const jury of $$('.jury')) {
  const two = $$('.pair > figure', jury);
  if (Math.random() < 0.5) two[0]!.before(two[1]!);
  $$('.pair > figure', jury).forEach((f, i) => {
    $('.letter', f).textContent = i ? 'B' : 'A';
    $('button', f).setAttribute('aria-label', `Film ${i ? 'B' : 'A'} looks better`);
    $('button', f).onclick = () => {
      jury.classList.add('told');
      f.classList.add('mine');
      const own = f.dataset.who === 'engine';
      $('.answer', jury).hidden = false;
      $('.you', jury).textContent = own ? 'You picked the one made with lanternist.' : 'You picked the one made without lanternist.';
      $('.answer', jury).focus({ preventScroll: true });
    };
  });
  const films = $$<HTMLVideoElement>('video', jury);
  new IntersectionObserver(
    ([e]) => {
      for (const v of films) {
        if (e!.isIntersecting && !still) v.play().catch(() => {});
        else v.pause();
      }
    },
    { threshold: 0.35 },
  ).observe($('.pair', jury));
}

// Things come up as they are reached.
if (!still) {
  const io = new IntersectionObserver(
    (l) => {
      for (const e of l)
        if (e.isIntersecting) {
          e.target.classList.add('here');
          io.unobserve(e.target);
        }
    },
    { threshold: 0.18 },
  );
  for (const e of $$('.rise')) io.observe(e);
}

// On the bright part of the page the header is dark.
{
  const head = $('header'),
    use = $('.use'),
    see = () => head.classList.toggle('day', use.getBoundingClientRect().top < 40);
  addEventListener('scroll', see, { passive: true });
  see();
}
// How to add it.
for (const box of $$('.agents')) {
  const tabs = $$<HTMLButtonElement>('[role=tab]', box),
    show = (i: number, focus = false) => {
      tabs.forEach((t, n) => {
        t.setAttribute('aria-selected', String(n === i));
        t.tabIndex = n === i ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')!)!.hidden = n !== i;
      });
      if (focus) tabs[i]!.focus();
    };
  tabs.forEach((t, i) => {
    t.onclick = () => show(i);
    t.onkeydown = (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) show((i + d + tabs.length) % tabs.length, true);
    };
  });
  show(0);
}
for (const b of $$<HTMLButtonElement>('button[data-copy]'))
  b.onclick = async () => {
    await navigator.clipboard.writeText($('code', b.parentElement!).textContent!);
    b.textContent = 'Copied';
    setTimeout(() => {
      b.textContent = 'Copy';
    }, 1500);
  };
// One film with sound at a time.
document.addEventListener(
  'play',
  (e) => {
    for (const v of $$<HTMLVideoElement>('video[controls]')) if (v !== e.target && (e.target as HTMLVideoElement).controls) v.pause();
  },
  true,
);
