'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHeroThree();
  initFooterThree();
  initGSAP();
  initSmoothScroll();
  initSkillBars();
});

/* ── NAVBAR ── */
function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${entry.target.id}`) link.classList.add('active');
        });
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => observer.observe(s));

  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const collapse = document.getElementById('navMenu');
      if (collapse && collapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(collapse).hide();
      }
    });
  });
}

/* ── HERO THREE.JS ── */
function initHeroThree() {
  const canvas = document.getElementById('three-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 2, 0.1, 100);
  camera.position.set(0, 0, 5);

  function resize() {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* Particles */
  const count = 1800;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const palette = [
    new THREE.Color('#e8a87c'), new THREE.Color('#f4c27a'),
    new THREE.Color('#a78bfa'), new THREE.Color('#ffffff'), new THREE.Color('#38bdf8'),
  ];
  for (let i = 0; i < count; i++) {
    pos[i*3]   = (Math.random()-0.5)*20;
    pos[i*3+1] = (Math.random()-0.5)*12;
    pos[i*3+2] = (Math.random()-0.5)*10;
    const c = palette[Math.floor(Math.random()*palette.length)];
    col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.7 });
  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  /* Floating icosahedrons */
  const meshes = [];
  [
    { r:0.4,  x:3.5,  y:0.8,  z:1,   wire:false, color:'#e8a87c', op:0.12 },
    { r:0.25, x:-3,   y:-0.5, z:0.5, wire:false, color:'#a78bfa', op:0.10 },
    { r:0.55, x:2.5,  y:-1.5, z:-1,  wire:true,  color:'#e8a87c', op:0.18 },
    { r:0.18, x:-2.5, y:1.5,  z:0,   wire:true,  color:'#38bdf8', op:0.20 },
    { r:0.35, x:-1,   y:-2,   z:2,   wire:false, color:'#f4c27a', op:0.09 },
  ].forEach(d => {
    const g = new THREE.IcosahedronGeometry(d.r, d.wire ? 1 : 0);
    const m = new THREE.MeshBasicMaterial({ color: d.color, wireframe: d.wire, transparent: true, opacity: d.op });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(d.x, d.y, d.z);
    mesh.userData = {
      speedX: (Math.random()-0.5)*0.004,
      speedY: (Math.random()-0.5)*0.003,
      amp: Math.random()*0.15+0.05,
      freq: Math.random()*0.5+0.3,
      offset: Math.random()*Math.PI*2,
      originY: d.y,
    };
    scene.add(mesh);
    meshes.push(mesh);
  });

  const mouse = { x:0, y:0 };
  const target = { x:0, y:0 };
  document.addEventListener('mousemove', e => {
    mouse.x = (e.clientX/window.innerWidth  - 0.5)*2;
    mouse.y = (e.clientY/window.innerHeight - 0.5)*2;
  }, { passive: true });

  let t = 0;
  (function animate() {
    t += 0.01;
    target.x += (mouse.x - target.x)*0.03;
    target.y += (mouse.y - target.y)*0.03;
    particles.rotation.y = t*0.04 + target.x*0.08;
    particles.rotation.x = target.y*0.05;
    meshes.forEach(m => {
      m.rotation.x += m.userData.speedX;
      m.rotation.y += m.userData.speedY;
      m.position.y = m.userData.originY + Math.sin(t*m.userData.freq + m.userData.offset)*m.userData.amp;
    });
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  })();
}

/* ── FOOTER THREE.JS ── */
function initFooterThree() {
  const canvas = document.getElementById('footer-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 2, 0.1, 100);
  camera.position.z = 4;

  function resize() {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const rings = [];
  [
    { r:1.8, tube:0.006, color:'#e8a87c', op:0.5,  tx:1.2, tz:0.3 },
    { r:2.4, tube:0.004, color:'#a78bfa', op:0.25, tx:0.5, tz:1.0 },
    { r:1.2, tube:0.008, color:'#f4c27a', op:0.35, tx:0.8, tz:0.6 },
  ].forEach(d => {
    const g = new THREE.TorusGeometry(d.r, d.tube, 12, 200);
    const m = new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: d.op });
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = d.tx; mesh.rotation.z = d.tz;
    mesh.userData.speed = (Math.random()-0.5)*0.004+0.002;
    scene.add(mesh); rings.push(mesh);
  });

  (function animate() {
    rings.forEach(r => r.rotation.y += r.userData.speed);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  })();
}

/* ── GSAP ── */
function initGSAP() {
  if (typeof gsap === 'undefined') return;
  if (typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

  /* Hero entrance */
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .to('.hero-tag',   { opacity:1, y:0, duration:0.7, delay:0.3 })
    .to('.name-line',  { opacity:1, y:0, duration:0.9, stagger:0.15 }, '-=0.3')
    .to('.hero-sub',   { opacity:1, y:0, duration:0.7 }, '-=0.5')
    .to('.hero-btns',  { opacity:1, y:0, duration:0.7 }, '-=0.4');

  if (typeof ScrollTrigger === 'undefined') return;

  /* Scroll reveals */
  gsap.utils.toArray('.gsap-reveal-up').forEach(el => {
    gsap.fromTo(el, { opacity:0, y:50 }, {
      opacity:1, y:0, duration:0.9, ease:'power3.out',
      delay: parseFloat(el.getAttribute('data-delay')||0),
      scrollTrigger: { trigger:el, start:'top 88%', once:true }
    });
  });
  gsap.utils.toArray('.gsap-reveal-left').forEach(el => {
    gsap.fromTo(el, { opacity:0, x:-60 }, {
      opacity:1, x:0, duration:1, ease:'power3.out',
      scrollTrigger: { trigger:el, start:'top 85%', once:true }
    });
  });
  gsap.utils.toArray('.gsap-reveal-right').forEach(el => {
    gsap.fromTo(el, { opacity:0, x:60 }, {
      opacity:1, x:0, duration:1, ease:'power3.out',
      scrollTrigger: { trigger:el, start:'top 85%', once:true }
    });
  });

  /* Card 3D tilt on hover */
  document.querySelectorAll('.skill-card, .project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX-r.left)/r.width  - 0.5)*12;
      const y = ((e.clientY-r.top) /r.height - 0.5)*-12;
      gsap.to(card, { rotateX:y, rotateY:x, duration:0.4, ease:'power2.out', transformPerspective:600 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX:0, rotateY:0, duration:0.5, ease:'power3.out' });
    });
  });

  /* Footer logo bounce */
  gsap.from('.footer-logo', {
    scale:0.5, opacity:0, duration:1, ease:'elastic.out(1,0.5)',
    scrollTrigger: { trigger:'#footer', start:'top 85%', once:true }
  });

  /* Social icons stagger */
  gsap.from('.social-btn', {
    scale:0, opacity:0, stagger:0.1, duration:0.6, ease:'back.out(2)',
    scrollTrigger: { trigger:'.footer-socials', start:'top 90%', once:true }
  });

  /* Floating badges via GSAP */
  gsap.to('.badge-html', { y:-10, duration:2,   repeat:-1, yoyo:true, ease:'sine.inOut' });
  gsap.to('.badge-css',  { y:-12, duration:2.5, repeat:-1, yoyo:true, ease:'sine.inOut', delay:0.5 });
  gsap.to('.badge-js',   { y:-8,  duration:1.8, repeat:-1, yoyo:true, ease:'sine.inOut', delay:1 });
}

/* ── SMOOTH SCROLL ── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navH = 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ── SKILL BARS ── */
function initSkillBars() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.getAttribute('data-width');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.skill-bar').forEach(b => observer.observe(b));
}