(() => {
  const emojiPattern = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;
  const removeEmojis = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) textNodes.push(node);
    textNodes.forEach((textNode) => {
      if (textNode.parentElement?.closest('script,style,noscript')) return;
      const cleaned = textNode.nodeValue.replace(emojiPattern, '').replace(/\s{2,}/g, ' ');
      if (cleaned !== textNode.nodeValue) textNode.nodeValue = cleaned;
    });
    root.querySelectorAll?.('[title], [aria-label], [placeholder], [alt]').forEach((element) => {
      ['title', 'aria-label', 'placeholder', 'alt'].forEach((attribute) => {
        if (element.hasAttribute(attribute)) element.setAttribute(attribute, element.getAttribute(attribute).replace(emojiPattern, '').replace(/\s{2,}/g, ' ').trim());
      });
    });
  };
  const makeFallback = (image) => {
    if (image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    const label = (image.alt || 'สารทเมืองเพชร').slice(0, 34).replace(/[&<>"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff4e3"/><stop offset="1" stop-color="#f4c7ad"/></linearGradient></defs><rect width="800" height="800" fill="url(#bg)"/><circle cx="400" cy="310" r="185" fill="#fffaf4" opacity=".75"/><path d="M185 415 Q400 320 615 415 L570 555 Q400 625 230 555Z" fill="#c47a45"/><path d="M225 430 Q400 355 575 430" fill="none" stroke="#f6d294" stroke-width="22" stroke-linecap="round"/><circle cx="300" cy="455" r="18" fill="#6f432c"/><circle cx="375" cy="425" r="16" fill="#6f432c"/><circle cx="460" cy="465" r="19" fill="#6f432c"/><circle cx="525" cy="430" r="14" fill="#6f432c"/><text x="400" y="690" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#633e24">${label}</text><text x="400" y="735" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" fill="#a86c35">สารทเมืองเพชร</text></svg>`;
    image.src = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };
  const watch = (image) => {
    image.addEventListener('error', () => makeFallback(image), { once: true });
    if (image.complete && image.naturalWidth === 0) makeFallback(image);
  };
  document.querySelectorAll('img').forEach((image) => { image.dataset.fallbackWatched = 'true'; watch(image); });
  new MutationObserver(() => document.querySelectorAll('img:not([data-fallback-watched])').forEach((image) => {
    image.dataset.fallbackWatched = 'true';
    watch(image);
  })).observe(document.body, { childList: true, subtree: true });
  removeEmojis(document.body);
  new MutationObserver((mutations) => mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) removeEmojis(node);
    else if (node.nodeType === Node.TEXT_NODE && !node.parentElement?.closest('script,style,noscript')) node.nodeValue = node.nodeValue.replace(emojiPattern, '');
  }))).observe(document.body, { childList: true, subtree: true });
  const flavorLabels = ['ทั้งหมด (All Flavors)', 'รสดั้งเดิมเตาถ่าน', 'รสใบเตยหอมมะพร้าวอ่อน', 'รสช็อกโกแลตโกโก้เข้มข้น', 'รสมันม่วง & เผือกหอม', 'รสต้มยำสมุนไพรทรงเครื่อง', 'สูตรธัญพืช 7 ชนิดหวานน้อย', 'เซ็ตของขวัญรวมทุกรส'];
  const flavorButtons = [...document.querySelectorAll('main button')].filter((button) => flavorLabels.some((label) => button.textContent.includes(label)));
  const products = [...document.querySelectorAll('main article')];
  const flavorKeywords = { 'รสดั้งเดิมเตาถ่าน': 'ดั้งเดิม', 'รสใบเตยหอมมะพร้าวอ่อน': 'ใบเตย', 'รสช็อกโกแลตโกโก้เข้มข้น': 'ช็อกโกแลต', 'รสมันม่วง & เผือกหอม': 'มันม่วง', 'รสต้มยำสมุนไพรทรงเครื่อง': 'ต้มยำ', 'สูตรธัญพืช 7 ชนิดหวานน้อย': 'ธัญพืช', 'เซ็ตของขวัญรวมทุกรส': 'เซ็ตของขวัญ' };
  flavorButtons.forEach((button) => button.addEventListener('click', () => {
    const selected = flavorLabels.find((label) => button.textContent.includes(label)) || flavorLabels[0];
    const keyword = flavorKeywords[selected] || '';
    products.forEach((product) => { product.hidden = Boolean(keyword && !product.textContent.includes(keyword)); });
    flavorButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  }));
  document.querySelectorAll('a, button').forEach((element) => {
    const icon = element.querySelector('.material-symbols-outlined')?.textContent.trim();
    if (icon === 'favorite' || icon === 'favorite_border' || element.dataset.path === 'wishlist' || element.dataset.path === 'favorites' || element.getAttribute('aria-label') === 'Favorites') element.remove();
  });
})();
