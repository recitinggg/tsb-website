// Writes the four pages of the website into public/ from the pieces they share (the head, the bar
// at the top, the phone menu, the foot), so those pieces are written once.
//   node build/pages.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const spark = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z"/></svg>';

// ---- The facts, in one place ----
const dishes = {
  signature: { name: 'TSBs Signature Smash', price: 29, photo: 'menu-1.webp', tag: 'Most loved', short: 'Homemade chilli jam and signature sauce.', long: 'Our signature smash burger with homemade chilli jam and signature sauce.' },
  og: { name: 'The OG Smash Burger', price: 27, photo: 'menu-2.webp', short: 'Lettuce, tomato, onion, mayo and cheese.', long: 'Classic smash burger with lettuce, tomato, onion, mayo and cheese.' },
  loaded: { name: 'A Smash Burger', price: 34, photo: 'menu-3.webp', tag: 'Loaded', short: 'Double patty, quadruple cheese, jalapeños.', long: 'Double patty, quadruple cheese, signature sauce, tomato, lettuce, onion, jalapeños and mayo.' },
  mikeys: { name: 'Mikey’s', price: 23, photo: 'menu-5.webp', short: 'Beef, cheese, ketchup and mayo.', long: 'Beef burger with cheese, ketchup and mayo.' },
  chick: { name: 'The Chick Flick', price: 25, photo: 'menu-4.webp', short: 'Crispy chicken, pepper mayo, hot honey buffalo.', long: 'Crispy fried chicken burger with pepper mayo, pickles and home-made hot honey buffalo sauce.' },
  strips: { name: 'TSB’s Crispy Strips', price: 26, photo: 'menu-6.webp', short: 'Four crispy chicken strips with dip.', long: 'Four pieces of crispy chicken strips with dip.' },
};
const spots = [
  { id: 'szr', name: 'Sheikh Zayed Road', where: 'Voco Dubai by IHG', address: 'Voco Dubai by IHG,<br> Sheikh Zayed Road', big: '24/7', state: '<p class="spot__state"><span class="dot"></span><span>Open now</span></p>', hours: 'Open 24 hours, every day', tel: ['+97143595021', '+971 4 359 5021'], map: 'https://www.google.com/maps/search/?api=1&query=Voco+Dubai+Sheikh+Zayed+Road+The+Sandwich+Box', order: 'https://www.talabat.com/uae/the-sandwich-box' },
  { id: 'motor-city', name: 'Motor City', where: 'ENOC Tasjeel', address: 'ENOC Tasjeel,<br> Motor City', big: '7am–3am', state: '<p class="spot__state" data-open="7-3"><span class="dot"></span><span data-say>Open daily</span></p>', hours: '7am to 3am, every day', tel: ['+97145754616', '+971 4 575 4616'], map: 'https://www.google.com/maps/search/?api=1&query=ENOC+Tasjeel+Motor+City+Dubai+The+Sandwich+Box', order: 'https://www.talabat.com/uae/the-sandwich-box-restaurant' },
  { id: 'jumeirah', name: 'Jumeirah', where: 'Jumeirah Beach Road', address: 'Jumeirah Beach Road,<br> Jumeirah', big: '7am–3am', state: '<p class="spot__state" data-open="7-3"><span class="dot"></span><span data-say>Open daily</span></p>', fresh: true, hours: '7am to 3am, every day', tel: ['+97143790426', '+971 4 379 0426'], map: 'https://www.google.com/maps/search/?api=1&query=The+Sandwich+Box+Jumeirah+Beach+Road+Dubai', order: 'https://www.talabat.com/uae/the-sandwich-box' },
];

// ---- The pieces every page shares ----
const head = ({ title, description, file, preload }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#B50A27">
<link rel="canonical" href="https://sandwichbox.co/${file === 'index' ? '' : file}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="The Sandwich Box">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="https://sandwichbox.co/img/menu-1.webp">
<link rel="icon" type="image/png" sizes="32x32" href="img/favicon.png">
<link rel="apple-touch-icon" sizes="180x180" href="img/touch-icon.png">
${preload || ''}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css">
</head>`;

const links = [['/menu', 'Menu', 'menu'], ['/visit', 'Locations', 'visit'], ['/catering', 'Catering', 'catering'], ['/#story', 'Our story', '']];
const nav = (file) => `
<a class="skip" href="#main">Skip to the page</a>
<header class="nav">
  <div class="wrap nav__in">
    <a class="brand" href="/" aria-label="The Sandwich Box, home"><img src="img/touch-icon.png" width="44" height="44" alt=""><span>The Sandwich Box</span></a>
    <nav class="nav__links" aria-label="Pages">
      ${links.map(([href, word, f]) => `<a href="${href}"${f === file ? ' aria-current="page"' : ''}>${word}</a>`).join('\n      ')}
    </nav>
    <a class="btn btn--sun nav__order" href="/visit">Order now</a>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i><i></i></button>
  </div>
</header>
<div class="sheet" id="menu" hidden>
  ${links.map(([href, word]) => `<a class="big" href="${href}">${word} ${arrow}</a>`).join('\n  ')}
  <a class="btn btn--sun btn--lg" href="/visit">Order now</a>
  <p class="sheet__foot"><a href="https://www.instagram.com/thesandwichbox" target="_blank" rel="noopener">Instagram</a><a href="https://www.tiktok.com/@thesandwichbox" target="_blank" rel="noopener">TikTok</a><a href="tel:+97143595021">+971 4 359 5021</a></p>
</div>`;

const foot = ({ bar }) => `
<footer class="foot">
  <div class="wrap">
    <p class="foot__say">Real ingredients.<br> <em>Unreal taste.</em></p>
    <div class="foot__cols">
      <div>
        <p class="foot__h">Visit</p>
        <ul>
          <li><b>Sheikh Zayed Road</b>Voco Dubai by IHG · 24/7</li>
          <li><b>Motor City</b>ENOC Tasjeel · 7am–3am</li>
          <li><b>Jumeirah</b>Jumeirah Beach Road · 7am–3am</li>
        </ul>
      </div>
      <div>
        <p class="foot__h">Get in touch</p>
        <ul>
          <li><a href="tel:+97143595021">+971 4 359 5021</a></li>
          <li><a href="mailto:info@sandwichbox.co">info@sandwichbox.co</a></li>
        </ul>
      </div>
      <div>
        <p class="foot__h">Follow</p>
        <ul>
          <li><a href="https://www.instagram.com/thesandwichbox" target="_blank" rel="noopener">Instagram</a></li>
          <li><a href="https://www.tiktok.com/@thesandwichbox" target="_blank" rel="noopener">TikTok</a></li>
        </ul>
      </div>
      <div>
        <p class="foot__h">Pages</p>
        <ul>
          <li><a href="/menu">Menu</a></li>
          <li><a href="/visit">Locations</a></li>
          <li><a href="/catering">Catering</a></li>
        </ul>
      </div>
    </div>
    <p class="foot__end"><span>© 2026 The Sandwich Box. All rights reserved.</span><span>Smashed fresh to order in Dubai.</span></p>
  </div>
</footer>
${bar ? '<div class="bar"><a class="btn btn--red btn--lg" href="/visit">Order now</a></div>\n' : ''}<script src="js/site.js" defer></script>
</body>
</html>
`;

const price = (n) => `<span class="price"><small>AED</small>${n}</span>`;
const card = (id, { link, long, eager } = {}) => {
  const d = dishes[id];
  const inner = `
          <span class="dish__photo">${d.tag ? `<span class="tag">${d.tag}</span>` : ''}<img src="img/${d.photo}" width="800" height="600" alt="${d.name.replace('’', "'")} from The Sandwich Box"${eager ? '' : ' loading="lazy"'} decoding="async"></span>
          <span class="dish__row"><${long ? 'h3' : 'span'} class="dish__name">${d.name}</${long ? 'h3' : 'span'}>${price(d.price)}</span>
          <span class="dish__desc">${long ? d.long : d.short}</span>`;
  return link
    ? `<li><a class="dish" href="/menu#${id}">${inner}\n        </a></li>`
    : `<li><article class="dish dish--still" id="${id}">${inner}\n        </article></li>`;
};
const fries = `<div class="side" id="fries">
          <img src="img/fries-seasoned.jpg" width="520" height="520" alt="Seasoned fries from The Sandwich Box" loading="lazy" decoding="async">
          <div><p class="side__name">Seasoned Fries</p><p class="side__note">Add them to anything.</p></div>
          ${price(16)}
        </div>`;
const promise = '<p class="promise">All burgers come with fresh-smashed beef, melted cheese &amp; our signature sauce.</p>';
const spot = (s, { full } = {}) => `
      <article class="spot" id="${s.id}">
        ${s.state}
        <p class="spot__hours">${s.big}</p>
        <${full ? 'h2' : 'h3'} class="spot__name">${s.name}${s.fresh ? ' <span class="chip">New</span>' : ''}</${full ? 'h2' : 'h3'}>
        <dl class="spot__facts">
          <div><dt>Address</dt><dd>${full ? s.address : s.where}</dd></div>
          ${s.hours ? `<div><dt>Hours</dt><dd>${s.hours}</dd></div>` : ''}
          ${s.tel ? `<div><dt>Call</dt><dd><a href="tel:${s.tel[0]}">${s.tel[1]}</a></dd></div>` : ''}
        </dl>
        <div class="spot__go">
          ${s.order ? `<a class="btn btn--red" href="${s.order}" target="_blank" rel="noopener">Order on Talabat</a>` : ''}
          <a class="btn ${s.order ? 'btn--line' : 'btn--ink'}" href="${s.map}" target="_blank" rel="noopener">Get directions</a>
          ${s.order || !s.tel ? '' : `<a class="btn btn--line" href="tel:${s.tel[0]}">Call</a>`}
        </div>
      </article>`;

// ---- The pages ----
const pages = {};

pages.index = head({
  file: 'index',
  title: 'The Sandwich Box | Dubai’s Smash Burger',
  description: 'Real ingredients. Unreal taste. Dubai smash burgers made fresh to order on Sheikh Zayed Road, in Motor City and in Jumeirah.',
  preload: '<link rel="preload" as="image" href="img/hero-burger.webp" media="(min-width: 900px)" fetchpriority="high">\n<link rel="preload" as="image" href="img/menu-1.webp" media="(max-width: 899px)" fetchpriority="high">\n',
}) + `
<body>${nav('index')}
<main id="main">
  <section class="hero">
    <div class="wrap hero__in">
      <div class="hero__text">
        <p class="status" data-in style="--i:0"><span class="dot"></span>Open 24/7 on Sheikh Zayed Road</p>
        <h1 data-in style="--i:1">Dubai’s<br> smash<br> burger.</h1>
        <p class="hero__lead" data-in style="--i:2"><strong>Real ingredients. Unreal taste.</strong> Smashed fresh to order at three spots across the city.</p>
        <div class="actions" data-in style="--i:3" data-first-action>
          <a class="btn btn--sun btn--lg" href="/visit">Order now</a>
          <a class="btn btn--ghost btn--lg" href="/menu">See the menu ${arrow}</a>
        </div>
      </div>
    </div>
    <picture class="hero__photo">
      <source media="(max-width: 899px)" srcset="img/menu-1.webp" width="800" height="600">
      <img src="img/hero-burger.webp" width="1600" height="599" alt="TSB’s Signature Smash burger with chilli jam and signature sauce" fetchpriority="high">
    </picture>
  </section>

  <div class="ticker" aria-hidden="true">
    <div class="ticker__row">
      ${Array(2).fill(`<span>Seriously fresh ${spark} Smashed to order ${spark} Real beef ${spark} Open late ${spark} Seriously fresh ${spark} Smashed to order ${spark} Real beef ${spark} Open late ${spark}</span>`).join('\n      ')}
    </div>
  </div>

  <section class="section" id="menu-picks">
    <div class="wrap">
      <div class="head">
        <h2>A tight menu,<br> done right.</h2>
        <div class="head__side"><p>Smashed to order, never sitting around.</p><a class="more" href="/menu"><span>Full menu</span> ${arrow}</a></div>
      </div>
      <ul class="dishes">
        ${['signature', 'og', 'loaded', 'chick', 'mikeys', 'strips'].map((id) => card(id, { link: true })).join('\n        ')}
      </ul>
      <div class="extras">
        ${fries}
        ${promise}
      </div>
    </div>
  </section>

  <section class="section section--sand" id="story">
    <div class="wrap">
      <div class="story">
        <figure class="story__photo"><img src="img/story-burger.webp" width="900" height="900" alt="Mikey’s, a stacked TSB smash burger, up close" loading="lazy" decoding="async"></figure>
        <div>
          <h2>Started on a Dubai street corner.</h2>
          <p class="lead">The Sandwich Box began with one idea: that a proper smash burger, real beef, smashed hard on the flat-top, fresh to order, shouldn’t cost a fortune or take a reservation.</p>
          <p>We set up where the city actually moves: Sheikh Zayed Road, Motor City and now Jumeirah. Thousands of people walk past every day, and we asked the obvious question. Why settle for average?</p>
          <p>Premium ingredients, approachable prices. That’s the whole promise, and it’s on every tray we hand over.</p>
        </div>
      </div>
      <div class="focus">
        <p class="kicker">Our focus</p>
        <p class="say" data-fill>High-quality, full of flavour, smashed to order. <em>Every single time.</em></p>
      </div>
    </div>
  </section>

  <section class="section" id="visit">
    <div class="wrap">
      <div class="head">
        <h2>Three spots<br> across Dubai.</h2>
        <div class="head__side"><p>Walk in, pick up, or get it delivered.</p><a class="more" href="/visit"><span>All locations</span> ${arrow}</a></div>
      </div>
      <div class="spots">${spots.map((s) => spot(s)).join('')}
      </div>
    </div>
  </section>

  <section class="section on-red" id="catering">
    <div class="wrap band">
      <div>
        <p class="kicker">Catering</p>
        <h2>Feeding<br> a crowd?</h2>
        <p class="lead">The easiest, best way to feed the whole team. Let us cater your next thing.</p>
        <div class="actions"><a class="btn btn--sun btn--lg" href="/catering">Plan your catering ${arrow}</a></div>
      </div>
      <ul class="ways">
        <li><b>Pickup</b><span>Collect from us, ready to go.</span></li>
        <li><b>Delivery</b><span>We bring it to your door.</span></li>
        <li><b>Full service</b><span>On-site staff, smashed fresh.</span></li>
        <li><b>Any size</b><span>From a ten-person meeting to a few hundred guests.</span></li>
      </ul>
    </div>
  </section>
</main>
${foot({ bar: true })}`;

pages.menu = head({
  file: 'menu',
  title: 'Menu | The Sandwich Box',
  description: 'The Sandwich Box menu: smash burgers, crispy chicken and seasoned fries, smashed fresh to order in Dubai. Burgers from AED 23.',
}) + `
<body>${nav('menu')}
<main id="main">
  <section class="top on-red">
    <div class="wrap">
      <p class="kicker">The menu</p>
      <div class="top__row">
        <h1>Seriously<br> fresh.</h1>
        <p class="lead">A tight menu, done right. Smashed to order, never sitting around.</p>
      </div>
      <nav class="jump" aria-label="Parts of the menu" data-first-action><a href="#burgers">Smash burgers</a><a href="#chicken">Chicken</a><a href="#sides">Sides</a></nav>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="group" id="burgers">
        <div class="group__head"><h2>Smash burgers</h2><span>4 burgers</span></div>
        <ul class="dishes dishes--two">
          ${['signature', 'og', 'loaded', 'mikeys'].map((id, i) => card(id, { long: true, eager: i < 2 })).join('\n          ')}
        </ul>
      </div>
      <div class="group" id="chicken">
        <div class="group__head"><h2>Chicken</h2><span>2 ways</span></div>
        <ul class="dishes dishes--two">
          ${['chick', 'strips'].map((id) => card(id, { long: true })).join('\n          ')}
        </ul>
      </div>
      <div class="group" id="sides">
        <div class="group__head"><h2>Sides</h2><span>1 side</span></div>
        <div class="extras">
          ${fries}
          ${promise}
        </div>
      </div>
    </div>
  </section>

  <section class="section section--tight on-red">
    <div class="wrap call">
      <div><h2>Hungry yet?</h2><p>Order ahead for pickup or delivery and skip the wait.</p></div>
      <a class="btn btn--sun btn--lg" href="/visit">Order now ${arrow}</a>
    </div>
  </section>
</main>
${foot({ bar: true })}`;

pages.visit = head({
  file: 'visit',
  title: 'Locations | The Sandwich Box',
  description: 'Find The Sandwich Box in Dubai: Sheikh Zayed Road at Voco Dubai (open 24/7), Motor City at ENOC Tasjeel (7am to 3am) and Jumeirah Beach Road (7am to 3am).',
}) + `
<body>${nav('visit')}
<main id="main">
  <section class="top on-red">
    <div class="wrap">
      <p class="kicker">Locations</p>
      <div class="top__row">
        <h1>Find<br> the box.</h1>
        <p class="lead">Three smash burger spots across Dubai: on Sheikh Zayed Road at Voco Dubai, in Motor City at ENOC Tasjeel, and on Jumeirah Beach Road. Come say hi.</p>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="spots">${spots.map((s) => spot(s, { full: true })).join('')}
      </div>
    </div>
  </section>

  <section class="section section--tight on-red">
    <div class="wrap call">
      <div><h2>Feeding a crowd?</h2><p>Office lunch, birthday or a few hundred guests. We cater all of it.</p></div>
      <a class="btn btn--sun btn--lg" href="/catering">Plan your catering ${arrow}</a>
    </div>
  </section>
</main>
${foot({ bar: false })}`;

pages.catering = head({
  file: 'catering',
  title: 'Catering | The Sandwich Box',
  description: 'Smash burger catering in Dubai from The Sandwich Box: pickup, delivery or full service with on-site staff, from a ten-person meeting to a few hundred guests.',
}) + `
<body>${nav('catering')}
<main id="main">
  <section class="top on-red">
    <div class="wrap">
      <p class="kicker">Catering</p>
      <div class="top__row">
        <h1>Feeding<br> a crowd?</h1>
        <p class="lead">Whether it’s a working lunch for the office or a celebration with friends, we bring crowd-pleasing smash burgers that are easy to order and even better to eat.</p>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap ask">
      <div class="ask__side">
        <ul class="perks">
          <li><b>Smashed on site</b><span>Fresh to order, never sitting under a heat lamp.</span></li>
          <li><b>Any size crowd</b><span>From a ten-person meeting to a few hundred guests.</span></li>
          <li><b>Three ways</b><span>Pick it up, get it delivered, or we bring the team.</span></li>
        </ul>
        <p class="reach">Rather talk it through? Call <a href="tel:+97143595021">+971 4 359 5021</a> or email <a href="mailto:info@sandwichbox.co">info@sandwichbox.co</a>.</p>
      </div>

      <form class="form" id="cateringForm" action="https://formspree.io/f/xaqrgyqr" method="POST" novalidate>
        <input type="hidden" name="_subject" value="New Catering Request — The Sandwich Box">
        <input class="trap" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">

        <fieldset>
          <legend>Basic info</legend>
          <p class="hint">Tell us who you are and when you need us.</p>
          <div class="fields">
            <div class="field"><label for="fname">First name <span class="req">*</span></label><input id="fname" name="First Name" type="text" autocomplete="given-name" required></div>
            <div class="field"><label for="lname">Last name</label><input id="lname" name="Last Name" type="text" autocomplete="family-name"></div>
            <div class="field"><label for="company">Company name</label><input id="company" name="Company" type="text" autocomplete="organization" placeholder="Optional"></div>
            <div class="field"><label for="phone">Phone <span class="req">*</span></label><input id="phone" name="Phone" type="tel" autocomplete="tel" placeholder="+971 50 000 0000" required></div>
            <div class="field field--full"><label for="email">Email <span class="req">*</span></label><input id="email" name="Email" type="email" autocomplete="email" placeholder="you@example.com" required></div>
            <div class="field"><label for="edate">Event date <span class="req">*</span></label><input id="edate" name="Event Date" type="date" required></div>
            <div class="field"><label for="etime">Event time <span class="req">*</span></label><input id="etime" name="Event Time" type="time" required></div>
            <div class="field field--full"><label for="location">Event location <span class="req">*</span></label><input id="location" name="Event Location" type="text" placeholder="Venue or address in Dubai" required></div>
            <div class="field field--full"><label for="etype">Type of event <span class="req">*</span></label>
              <select id="etype" name="Event Type" required>
                <option value="">Select an option</option>
                <option>Office lunch / corporate</option>
                <option>Birthday party</option>
                <option>Wedding or engagement</option>
                <option>Community or school event</option>
                <option>Film / production catering</option>
                <option>Other</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Guest details</legend>
          <p class="hint">How many are we feeding, and how would you like it served?</p>
          <div class="fields">
            <div class="field field--full"><label for="guests">Number of guests <span class="req">*</span></label><input id="guests" name="Number of Guests" type="number" min="1" inputmode="numeric" placeholder="e.g. 40" required></div>
            <div class="field field--full" role="group" aria-labelledby="svc-label">
              <span class="label" id="svc-label">Service type <span class="req">*</span></span>
              <div class="choices">
                <label class="choice"><input type="radio" name="Service Type" value="Pickup" required><span><b>Pickup</b><small>Collect from us, ready to go</small></span></label>
                <label class="choice"><input type="radio" name="Service Type" value="Delivery"><span><b>Delivery</b><small>We bring it to your door</small></span></label>
                <label class="choice"><input type="radio" name="Service Type" value="Full-service"><span><b>Full service</b><small>On-site staff, smashed fresh</small></span></label>
              </div>
            </div>
            <div class="field field--full"><label for="notes">Anything else?</label><textarea id="notes" name="Notes" placeholder="Dietary requirements, budget, setup details..."></textarea></div>
          </div>
        </fieldset>

        <div class="send">
          <button type="submit" class="btn btn--red btn--lg">Send request</button>
          <p class="send__note" role="status">We’ll get back to you within one working day.</p>
        </div>
      </form>
    </div>
  </section>
</main>
${foot({ bar: false })}`;

for (const [name, html] of Object.entries(pages)) {
  fs.writeFileSync(path.join(out, `${name}.html`), html);
  console.log(`${name}.html`, html.length);
}
