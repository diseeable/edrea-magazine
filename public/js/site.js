const page = document.body.dataset.page;
const money = (n) => `£${n.toFixed(2)}`;

function loadBag() {
  try { return JSON.parse(localStorage.getItem("edrea-bag")) || []; }
  catch { return []; }
}
function saveBag(items) {
  localStorage.setItem("edrea-bag", JSON.stringify(items));
  paintBagCount();
}

function shell() {
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <a class="logo" href="index.html"><strong>EDREA</strong><span>Magazine</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false">Menu</button>
    <nav class="nav">
      <a href="index.html">home</a>
      <a href="about.html">about</a>
      <a href="shop.html">shop</a>
      <a href="contact.html">contact us</a>
      <a href="articles.html">articles</a>
    </nav>
    <button class="bag-btn" type="button">Bag <em class="is-empty">0</em></button>
  `;
  document.body.prepend(header);

  const current = {
    home: "index.html",
    about: "about.html",
    shop: "shop.html",
    contact: "contact.html",
    articles: "articles.html",
    issue: "shop.html"
  }[page];
  header.querySelectorAll(".nav a").forEach((a) => {
    if (a.getAttribute("href") === current) a.setAttribute("aria-current", "page");
  });
  header.querySelector(".menu-toggle").addEventListener("click", (e) => {
    const nav = header.querySelector(".nav");
    const open = nav.classList.toggle("is-open");
    e.currentTarget.setAttribute("aria-expanded", open ? "true" : "false");
  });
  header.querySelector(".bag-btn").addEventListener("click", openBag);
  document.addEventListener("scroll", () => {
    header.classList.toggle("is-scrolled", window.scrollY > 4);
  }, { passive: true });

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <p>Join our email list and get access to specials deals exclusive to our subscribers.</p>
    <form id="subscribe">
      <input type="email" name="email" required placeholder="Enter your email here" aria-label="Email">
      <button type="submit">Sign Up</button>
    </form>
    <p class="fine" id="subscribe-note">EDREA Magazine · Instagram · TikTok</p>
  `;
  document.body.append(footer);
  footer.querySelector("#subscribe").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    const list = JSON.parse(localStorage.getItem("edrea-list") || "[]");
    if (!list.includes(email)) list.push(email);
    localStorage.setItem("edrea-list", JSON.stringify(list));
    e.currentTarget.reset();
    footer.querySelector("#subscribe-note").textContent = "Thanks for submitting!";
  });
  const note = footer.querySelector("#subscribe-note");
  note.innerHTML = `EDREA Magazine · <a href="${EDREA.instagram}">Instagram</a> · <a href="${EDREA.tiktok}">TikTok</a>`;
  paintBagCount();
}

function paintBagCount() {
  const count = loadBag().reduce((n, item) => n + item.qty, 0);
  const em = document.querySelector(".bag-btn em");
  if (!em) return;
  em.textContent = String(count);
  em.classList.toggle("is-empty", count === 0);
}

function findIssue(id) {
  return EDREA.issues.find((issue) => issue.id === id) || EDREA.issues[0];
}

function renderHome() {
  const issue = findIssue("006");
  const root = document.createElement("main");
  root.className = "home";
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  issue.covers.forEach((cover) => {
    const link = document.createElement("a");
    link.className = "cover-link";
    link.href = `issue.html?issue=006&cover=${cover.id}`;
    link.innerHTML = `<img src="${cover.image}" alt="${cover.credit}"><figcaption>${cover.name}</figcaption>`;
    if (canHover) {
      let timer;
      link.addEventListener("mouseenter", () => {
        timer = setTimeout(() => { window.location.href = link.href; }, 520);
      });
      link.addEventListener("mouseleave", () => clearTimeout(timer));
    }
    root.append(link);
  });
  document.body.insertBefore(root, document.querySelector(".site-footer"));
}

function renderIssue() {
  const params = new URLSearchParams(location.search);
  const issue = findIssue(params.get("issue") || "006");
  let cover = issue.covers.find((item) => item.id === params.get("cover")) || issue.covers[0];

  const main = document.createElement("main");
  main.className = "product";
  main.innerHTML = `
    <div class="stage"><img alt=""></div>
    <div class="product-copy">
      <p class="kicker"></p>
      <h1></h1>
      <p class="theme"></p>
      <p class="blurb"></p>
      <p class="choose">Choose cover</p>
      <div class="thumbs"></div>
      <p class="credit"></p>
      <div class="buy-row">
        <div class="price"></div>
        <button class="add" type="button">Add to bag</button>
      </div>
      <ul class="features"></ul>
      <div class="letter" hidden></div>
    </div>
  `;
  document.body.insertBefore(main, document.querySelector(".site-footer"));

  const img = main.querySelector(".stage img");
  const credit = main.querySelector(".credit");
  const thumbs = main.querySelector(".thumbs");
  main.querySelector(".kicker").textContent = issue.status;
  main.querySelector("h1").textContent = issue.title;
  main.querySelector(".theme").textContent = issue.theme;
  main.querySelector(".blurb").textContent = issue.blurb;
  main.querySelector(".price").textContent = issue.price == null ? "" : money(issue.price);
  main.querySelector(".features").innerHTML = issue.features.map((name) => `<li>${name}</li>`).join("");
  if (issue.letter) {
    const letter = main.querySelector(".letter");
    letter.hidden = false;
    letter.textContent = issue.letter;
  }
  const add = main.querySelector(".add");
  if (!issue.available || issue.price == null) {
    add.disabled = true;
    add.textContent = issue.status === "Sold out" ? "Sold out" : "Archive";
  }

  function show(next) {
    cover = next;
    img.src = next.image;
    img.alt = next.credit;
    credit.textContent = next.credit;
    thumbs.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.id === next.id ? "true" : "false");
    });
    const url = `issue.html?issue=${issue.id}&cover=${next.id}`;
    history.replaceState(null, "", url);
    document.title = `${next.name} — ${issue.title} · EDREA`;
  }

  issue.covers.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.id = item.id;
    button.innerHTML = `<img src="${item.image}" alt="${item.name}">`;
    button.addEventListener("click", () => show(item));
    thumbs.append(button);
  });
  if (issue.covers.length < 2) main.querySelector(".choose").hidden = true;
  show(cover);

  add.addEventListener("click", () => {
    const bag = loadBag();
    const key = `${issue.id}:${cover.id}`;
    const existing = bag.find((item) => item.key === key);
    if (existing) existing.qty += 1;
    else bag.push({
      key,
      issue: issue.id,
      cover: cover.id,
      name: `${issue.title} — ${cover.name}`,
      price: issue.price,
      image: cover.image,
      qty: 1
    });
    saveBag(bag);
    add.textContent = "Added";
    setTimeout(() => { add.textContent = "Add to bag"; }, 900);
    openBag();
  });
}

function renderShop() {
  const main = document.createElement("main");
  main.className = "page";
  main.innerHTML = `<p class="kicker">Shop</p><h1 style="font-family:var(--serif);font-weight:500;font-size:56px;letter-spacing:-0.03em;margin:0 0 28px;">Issues</h1><div class="issue-grid"></div>`;
  const grid = main.querySelector(".issue-grid");
  EDREA.issues.forEach((issue) => {
    const href = `issue.html?issue=${issue.id}&cover=${issue.covers[0].id}`;
    const card = document.createElement("a");
    card.className = "issue-card";
    card.href = href;
    const price = issue.price == null ? issue.status : `${money(issue.price)} · ${issue.status}`;
    card.innerHTML = `
      <img src="${issue.covers[0].image}" alt="${issue.title}">
      <div>
        <p class="kicker">${issue.theme}</p>
        <h2>${issue.title}</h2>
        <p>${issue.blurb}</p>
        <p class="meta">${price}</p>
        <div class="covers-row">${issue.covers.map((cover) => `<img src="${cover.image}" alt="${cover.name}">`).join("")}</div>
      </div>
    `;
    grid.append(card);
  });
  document.body.insertBefore(main, document.querySelector(".site-footer"));
}

function renderAbout() {
  const main = document.createElement("main");
  main.className = "page about";
  main.innerHTML = `
    <p class="kicker">About us</p>
    <h1 style="font-size:56px;margin:0 0 18px;">EDREA</h1>
    ${EDREA.about.map((p) => `<p>${p}</p>`).join("")}
    <p class="kicker" style="margin-top:36px;">Models</p>
    <ul class="roster">${EDREA.models.map((name) => `<li>${name}</li>`).join("")}</ul>
  `;
  document.body.insertBefore(main, document.querySelector(".site-footer"));
}

function renderArticles() {
  const main = document.createElement("main");
  main.className = "page";
  main.innerHTML = `<p class="kicker">Articles</p><h1 style="font-family:var(--serif);font-weight:500;font-size:56px;letter-spacing:-0.03em;margin:0 0 28px;">Stories</h1><div class="article-list"></div>`;
  const list = main.querySelector(".article-list");
  EDREA.articles.forEach((article) => {
    const card = document.createElement("a");
    card.href = article.source;
    card.target = "_blank";
    card.rel = "noreferrer";
    card.innerHTML = `
      <img src="${article.image}" alt="">
      <div>
        <p class="meta">${article.by} · ${article.date}</p>
        <h2>${article.title}</h2>
        <p>${article.excerpt}</p>
      </div>
    `;
    list.append(card);
  });
  document.body.insertBefore(main, document.querySelector(".site-footer"));
}

function renderContact() {
  const main = document.createElement("main");
  main.className = "page";
  main.innerHTML = `
    <p class="kicker">Contact us</p>
    <h1 style="font-family:var(--serif);font-weight:500;font-size:56px;letter-spacing:-0.03em;margin:0 0 12px;">Get in Touch</h1>
    <div class="contact-grid">
      <form id="contact">
        <label>Name<input name="name" required></label>
        <label>Email<input type="email" name="email" required></label>
        <label>Message<textarea name="message" required></textarea></label>
        <button class="send" type="submit">Send</button>
        <p class="note" id="contact-note"></p>
      </form>
      <div>
        <p class="socials">
          <a href="${EDREA.instagram}">Instagram</a>
          <a href="${EDREA.tiktok}">TikTok</a>
        </p>
        <p class="lede">Messages stay on this computer for now, until the form is connected to a mailbox.</p>
      </div>
    </div>
  `;
  document.body.insertBefore(main, document.querySelector(".site-footer"));
  main.querySelector("#contact").addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const notes = JSON.parse(localStorage.getItem("edrea-notes") || "[]");
    notes.push({ ...data, at: new Date().toISOString() });
    localStorage.setItem("edrea-notes", JSON.stringify(notes));
    e.currentTarget.reset();
    main.querySelector("#contact-note").textContent = "Thanks for submitting!";
  });
}

function openBag() {
  document.querySelector(".drawer-back")?.remove();
  document.querySelector(".drawer")?.remove();
  const bag = loadBag();
  const back = document.createElement("div");
  back.className = "drawer-back";
  const drawer = document.createElement("aside");
  drawer.className = "drawer";
  const lines = bag.map((item, index) => `
    <li>
      <img src="${item.image}" alt="">
      <div>
        <div>${item.name}</div>
        <div class="qty">
          <button type="button" data-dec="${index}">–</button>
          <span>${item.qty}</span>
          <button type="button" data-inc="${index}">+</button>
        </div>
      </div>
      <div>${money(item.price * item.qty)}</div>
    </li>
  `).join("");
  const total = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  drawer.innerHTML = `
    <header><strong>Bag</strong><button type="button" data-close>Close</button></header>
    ${bag.length ? `<ul class="bag-list">${lines}</ul><div class="total"><span>Total</span><span>${money(total)}</span></div><p class="note">Payment isn’t connected yet. The bag keeps your cover choice in this browser.</p>` : `<p class="empty">Your bag is empty.</p>`}
  `;
  const close = () => { back.remove(); drawer.remove(); };
  back.addEventListener("click", close);
  drawer.querySelector("[data-close]").addEventListener("click", close);
  drawer.querySelectorAll("[data-inc],[data-dec]").forEach((button) => {
    button.addEventListener("click", () => {
      const items = loadBag();
      const index = Number(button.dataset.inc ?? button.dataset.dec);
      items[index].qty += button.dataset.inc != null ? 1 : -1;
      const next = items.filter((item) => item.qty > 0);
      saveBag(next);
      close();
      openBag();
    });
  });
  document.body.append(back, drawer);
}

shell();
const titles = {
  home: "EDREA Magazine",
  shop: "Shop · EDREA Magazine",
  about: "About · EDREA Magazine",
  articles: "Articles · EDREA Magazine",
  contact: "Contact · EDREA Magazine"
};
if (titles[page]) document.title = titles[page];
if (page === "home") renderHome();
if (page === "issue") renderIssue();
if (page === "shop") renderShop();
if (page === "about") renderAbout();
if (page === "articles") renderArticles();
if (page === "contact") renderContact();
