
'use strict';
document.querySelector('.tracks-toggle').addEventListener('click',function(){const open=this.getAttribute('aria-expanded')!=='true';this.setAttribute('aria-expanded',String(open));document.querySelector('#tracks').classList.toggle('open',open);if(open)animateUI(document.querySelector('#tracks'),[{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],240);this.querySelector('span').textContent=open?'−':'+';});
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);menu.textContent=open?'Закрыть −':'Меню +';});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Меню +';}));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Меню +';menu.focus();}});
const tabs=[...document.querySelectorAll('[role=tab]')];function selectTab(tab){tabs.forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;const panel=document.getElementById(t.getAttribute('aria-controls'));panel.hidden=!selected;if(selected)animateUI(panel,[{opacity:.25,translate:'0 6px'},{opacity:1,translate:'0 0'}],220);});}tabs.forEach((t,i)=>{t.addEventListener('click',()=>selectTab(t));t.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight'||e.key==='ArrowLeft')next=tabs[(i+1)%tabs.length];if(e.key==='Home')next=tabs[0];if(e.key==='End')next=tabs[tabs.length-1];if(next){e.preventDefault();selectTab(next);next.focus();}});});

const reader=document.getElementById('reader'),readerBody=document.getElementById('reader-body');let focusBefore=null;function openReader(html){focusBefore=document.activeElement;if(typeof html==="string"){const doc=new DOMParser().parseFromString(html,"text/html");readerBody.replaceChildren(...doc.body.childNodes)}else readerBody.replaceChildren(html);reader.showModal();document.body.style.overflow='hidden';reader.querySelector('.dialog-close').focus({preventScroll:true});reader.scrollTop=0;animateUI(reader,[{opacity:0,translate:'0 12px',scale:'.985'},{opacity:1,translate:'0 0',scale:'1'}],260);}let closingReader=false;function closeReader(){if(closingReader)return;closingReader=true;const a=animateUI(reader,[{opacity:1},{opacity:0}],140);const done=()=>{reader.close();closingReader=false;};if(a)a.finished.then(done,done);else done();}reader.addEventListener('cancel',e=>{e.preventDefault();closeReader();});reader.querySelector('.dialog-close').addEventListener('click',closeReader);reader.addEventListener('click',e=>{if(e.target===reader){const r=reader.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeReader();}});reader.addEventListener('close',()=>{document.body.style.overflow='';focusBefore?.focus();});



;window.MolchiReader = (() => {
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  function photo(src, alt) {
    const n = el("img");
    n.src = window.molchiSnapshot?.images[src] || window.molchiPages?.images[src] || src;
    n.alt = alt || "";
    return n;
  }
  function anchor(url, label) {
    const a = el("a", label);
    try {
      const u = new URL(url);
      if (["http:", "https:"].includes(u.protocol)) {
        a.href = u.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
    } catch {}
    return a;
  }
  function block(b) {
    if (b.type === "text") {
      let n = document.createTextNode(b.text);
      for (const m of b.marks || []) {
        const outer =
          m.type === "link"
            ? anchor(m.attrs.href)
            : el(m.type === "bold" ? "strong" : "em");
        outer.append(n);
        n = outer;
      }
      return n;
    }
    if (b.type === "image") {
      const n = el("figure");
      n.append(photo(b.attrs.src, b.attrs.alt));
      if (b.attrs.title) n.append(el("figcaption", b.attrs.title));
      return n;
    }
    const n = el(
      {
        doc: "div",
        paragraph: "p",
        heading: "h3",
        bulletList: "ul",
        orderedList: "ol",
        listItem: "li",
        blockquote: "blockquote",
        hardBreak: "br",
      }[b.type] || "div",
    );
    for (const c of b.content || []) n.append(block(c));
    return n;
  }
  function article(d) {
    const f = document.createDocumentFragment(),
      title = el("h2", d.title || "Без названия");
    title.id = "reader-title";
    f.append(
      el(
        "div",
        d.date ? (d.past ? "Архив концертов" : "Концерты") : "О жизни",
        "caps",
      ),
      title,
    );
    if (d.date)
      f.append(
        el(
          "p",
          [
            d.state,
            d.date.slice(0, 10).split("-").reverse().join(".") +
              " · " +
              d.date.slice(11),
            d.city,
            d.venue,
            d.address,
            d.age,
            d.price,
          ]
            .filter(Boolean)
            .join(" · "),
        ),
      );
    if (d.cover) f.append(photo("/media/" + d.cover + "/", d.title));
    if (d.body) f.append(block(d.body));
    if (d.tickets && !d.past && d.state !== "Отменено")
      f.append(anchor(d.tickets, "Купить билет ↗"), "  ");
    if (d.vk) f.append(anchor(d.vk, "Встреча в VK ↗"));
    return f;
  }
  return { article, el, photo };
})();
;
// Keep the audio node mounted while switching between full-page views.
(() => {
  const home = document.getElementById("home");
  const profile = document.getElementById("profile");
  const offline = !!window.molchiSnapshot;
  const links = [...home.querySelectorAll(".lineup a[data-profile]")];
  const key = (url) => offline ? url.hash : url.pathname;
  const profiles = new Map(links.map((a) => [key(a), a]));
  const root = new URL(offline ? location.href : "../../", links[0].href);
  root.hash = "";
  const homeTitle = profile.dataset.homeTitle || document.title;
  const canonical = document.querySelector('link[rel="canonical"]');
  const nav = [...document.querySelectorAll("#top a[href*='#']")];

  function show(link, focus) {
    home.hidden = !!link;
    profile.hidden = !link;
    const heading = home.querySelector(".hero-copy > :is(h1,h2)");
    const tag = link ? "h2" : "h1";
    if (heading.localName !== tag) {
      const replacement = document.createElement(tag);
      replacement.setAttribute("aria-label", heading.getAttribute("aria-label"));
      replacement.append(...heading.childNodes);
      heading.replaceWith(replacement);
    }
    if (link) {
      const source = document.getElementById(link.dataset.profile);
      const content = source.content.cloneNode(true);
      const title = document.createElement("h1");
      title.textContent = link.textContent;
      content.querySelector("h2").replaceWith(title);
      profile.replaceChildren(content);
    } else {
      profile.replaceChildren();
    }
    document.title = link ? link.textContent + " | CD Molchi" : homeTitle;
    if (canonical) canonical.href = link ? link.href : root.href;
    for (const a of nav) a.href = link ? root.href + a.hash : a.hash;
    window.dispatchEvent(new Event("profilechange"));
    if (link && focus) {
      profile.focus({preventScroll: true});
      window.scrollTo({top: 0, behavior: "instant"});
    }
  }

  function restore() {
    const link = profiles.get(key(location));
    if (link) show(link, true);
    else if (!profile.hidden) {
      show(null, false);
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({behavior: "instant"});
    }
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey ||
        e.shiftKey || e.button !== 0) return;
    if (a.hasAttribute("data-profile")) {
      e.preventDefault();
      history.pushState({bio: true}, "", a.href);
      show(profiles.get(key(a)), true);
    } else if (!profile.hidden && (a.hasAttribute("data-return") || nav.includes(a))) {
      e.preventDefault();
      const hash = a.hash;
      history.pushState(null, "", root.href + hash);
      show(null, false);
      const target = document.getElementById(hash.slice(1));
      target?.querySelector("a")?.focus({preventScroll: true});
      target?.scrollIntoView({behavior: "instant"});
    }
  });
  window.addEventListener("popstate", restore);
  if (profiles.has(key(location))) show(profiles.get(key(location)), false);
})();
;
(() => {
  const { el, photo, article } = window.MolchiReader;
  const $ = (s) => document.querySelector(s);
  const empty = $("#empty-future")?.content || $("#future").cloneNode(true);
  const offline = !!window.molchiSnapshot;
  const pages = window.molchiPages;
  const contents = new Map();
  let modalPath = "";
  function present(path, push) {
    const d = contents.get(path);
    if (!d) return;
    if (push) history.pushState({ molchi: path }, "", path);
    modalPath = path;
    openReader(article(d));
  }
  function bind(b, d) {
    if (offline) {
      b.onclick = (e) => {
        e.preventDefault();
        openReader(article(d));
      };
      return;
    }
    b.href = d.path;
    contents.set(d.path, d);
    b.onclick = (e) => {
      if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.button !== 0)
        return;
      e.preventDefault();
      present(d.path, true);
    };
  }
  if (!offline) {
    reader.addEventListener("close", () => {
      if (modalPath && history.state?.molchi === modalPath) history.back();
      modalPath = "";
    });
    window.addEventListener("popstate", () => {
      if (history.state?.molchi) {
        if (contents.has(location.pathname))
          present(location.pathname, false);
        else location.reload();
      } else if (reader.open && modalPath) {
        modalPath = "";
        reader.close();
      }
    });
  }
  let shown = 3,
    last = "";
  function stories(rows) {
    $("#life").hidden = $('.nav [href$="#life"]').hidden = !rows.length;
    const list = $(".stories");
    list.replaceChildren();
    rows.slice(0, shown).forEach((d, i) => {
      const card = el("article", "", i ? "story-card" : "story-card featured"),
        b = el(offline ? "button" : "a"),
        pic = el("div", "", "story-media"),
        meta = el("div", "", "story-meta");
      const src = "/media/" + d.cover + "/";
      const img = photo(offline || pages ? src : src + "480/", d.title);
      if (!offline) {
        img.loading = "lazy";
        const variant = (width) => pages ? pages.images[src + width + "/"] : src + width + "/";
        img.srcset = variant(480) + " 480w, " + variant(960) + " 960w";
        img.sizes = "(max-width: 700px) 90vw, 50vw";
      }
      pic.append(img);
      meta.append(
        el("span", new Date(d.published).toLocaleDateString("ru-RU")),
        el("span", "Читать ↗", "read-label"),
      );
      b.append(pic, el("h3", d.title), meta);
      bind(b, d);
      card.append(b);
      list.append(card);
    });
    $("#more").hidden = shown >= rows.length;
    $("#more").onclick = () => {
      shown += 3;
      stories(rows);
    };
  }
  function concerts(rows) {
    for (const past of [false, true]) {
      const id = past ? "past" : "future",
        panel = $("#" + id),
        group = rows.filter((d) => d.past === past);
      $("#" + id + "-tab").replaceChildren(
        past ? "Архив " : "Впереди ",
        el("span", "/ " + String(group.length).padStart(2, "0"), "caps"),
      );
      panel.replaceChildren();
      if (!group.length && !past)
        panel.append(...empty.cloneNode(true).childNodes);
      if (!group.length && past)
        panel.append(el("p", "В архиве пока нет концертов."));
      group.forEach((d) => {
        const b = el("a", "", "event"),
          dt = el(
            "time",
            d.date.slice(8, 10) + "." + d.date.slice(5, 7),
            "date",
          ),
          info = el("div");
        dt.dateTime = d.date;
        dt.append(el("small", d.date.slice(0, 4)));
        info.append(
          el("h3", d.title, "event-name"),
          el("p", [d.state, d.city, d.venue].filter(Boolean).join(" · ")),
        );
        if (offline) b.href = "#concerts";
        b.append(dt, info, el("span", "↗"));
        bind(b, d);
        panel.append(b);
      });
    }
  }
  async function refresh() {
    try {
      const data =
        window.molchiSnapshot ||
        pages ||
        Object.fromEntries(
          await Promise.all(
            ["articles", "events"].map(async (k) => {
              const r = await fetch("/api/v1/" + k + "/");
              if (!r.ok) throw Error();
              return [k, await r.json()];
            }),
          ),
        );
      const key = JSON.stringify([data.articles, data.events]);
      if (key !== last) {
        contents.clear();
        stories(data.articles);
        concerts(data.events);
        last = key;
      }
    } catch {
      if (!last && !$("#past .event"))
        $("#past").textContent =
          "Не удалось загрузить архив. Повторим через 30 секунд.";
    }
  }
  refresh();
  if (!offline && !pages)
    setInterval(() => {
      if (!document.hidden) refresh();
    }, 30000);
})();

document.querySelector('[data-sources]').addEventListener('click',()=>openReader(`<div class="caps">CD Molchi 2.0</div><h2 id="reader-title">Источники и материалы</h2><p>Источники сведений о группе и релизах.</p><ul><li>Дискография и оригинальные обложки: <a href="https://music.apple.com/us/artist/cd-molchi/1689165961" target="_blank" rel="noopener">Apple Music</a>. Найдены один альбом и пять синглов.</li><li>Прослушивание и фото группы: <a href="https://cdmolchi.bandcamp.com/" target="_blank" rel="noopener">Bandcamp CD Molchi</a>.</li><li>История, состав и город: <a href="https://cd-molchi.tilda.ws/about" target="_blank" rel="noopener">официальный текст группы</a>, сохранён без переписывания.</li><li>Две архивные афиши: <a href="https://cd-molchi.tilda.ws/" target="_blank" rel="noopener">главная страница Tilda</a>, где они связаны с событиями VK. Прямое чтение VK было недоступно; актуальные анонсы публикует группа.</li><li>Трек-лист и длительности: <a href="https://music.amazon.com/albums/B0F2HLCM3B" target="_blank" rel="noopener">Amazon Music</a>.</li><li>Фото Ивана на сцене предоставлено группой. Три иллюстрации блога созданы встроенным ImageGen. </li><li>Шрифты: Unbounded и Manrope, Google Fonts.</li></ul>`));

const motionButton=document.querySelector('.motion-toggle'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let storedMotion=null;try{storedMotion=localStorage.getItem('cd-molchi-motion');}catch{}
let motion=!reduced.matches&&storedMotion!=='off';
const uiAnimations=new Set();
function animateUI(el,frames,duration=280){if(!motion||!el.animate)return null;const a=el.animate(frames,{duration,easing:'cubic-bezier(.16,1,.3,1)'});uiAnimations.add(a);a.finished.then(()=>uiAnimations.delete(a),()=>uiAnimations.delete(a));return a;}
function applyMotion(){document.documentElement.classList.toggle('motion-off',!motion);motionButton.setAttribute('aria-pressed',String(motion));motionButton.textContent=motion?'Анимация: включена':'Анимация: выключена';if(!motion)uiAnimations.forEach(a=>a.finish());}
applyMotion();
const hero=document.querySelector('.hero');let heroVisible=true;
window.addEventListener('scroll',()=>{document.querySelector('.back-top').classList.toggle('visible',scrollY>800);if(scrollY<hero.offsetHeight*.7)nav.querySelectorAll('a').forEach(a=>a.removeAttribute('aria-current'));},{passive:true});
if('IntersectionObserver' in window){
 const entry=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){entry.unobserve(e.target);e.target.classList.add('in-view');animateUI(e.target,[{opacity:.12,translate:'0 32px',clipPath:'inset(3% 0 0 0)'},{opacity:1,translate:'0 0',clipPath:'inset(0 0 0 0)'}],720);}}),{threshold:.08});
 document.querySelectorAll('.reveal,.release,.lineup li').forEach((el,i)=>{entry.observe(el);});
 const active=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}),{rootMargin:'-15% 0px -55% 0px'});document.querySelectorAll('main>section').forEach(el=>active.observe(el));
 new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;syncMotion();},{threshold:0}).observe(hero);
}
function syncMotion(){document.documentElement.classList.toggle('hero-paused',!motion||!heroVisible||document.hidden);}
motionButton.addEventListener('click',()=>{motion=!motion;try{localStorage.setItem('cd-molchi-motion',motion?'on':'off');}catch{}applyMotion();syncMotion();});
reduced.addEventListener('change',()=>{let pref=null;try{pref=localStorage.getItem('cd-molchi-motion');}catch{}motion=!reduced.matches&&pref!=='off';applyMotion();syncMotion();});
document.addEventListener('visibilitychange',syncMotion);syncMotion();
let photoFrame=0;
function movePhotos(){photoFrame=0;document.querySelectorAll('.hero-photo img,.mic img').forEach(img=>{const r=img.parentElement.getBoundingClientRect();const y=motion&&r.bottom>0&&r.top<innerHeight?Math.max(-12,Math.min(12,(innerHeight/2-r.top-r.height/2)*.035)):0;img.style.setProperty('--photo-y',y+'px');});}
addEventListener('scroll',()=>{if(!photoFrame)photoFrame=requestAnimationFrame(movePhotos);},{passive:true});motionButton.addEventListener('click',movePhotos);reduced.addEventListener('change',movePhotos);
