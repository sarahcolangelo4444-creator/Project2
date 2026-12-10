const root = document.documentElement;
const themeBtn = document.querySelector('#themeBtn');
let savedIds = JSON.parse(localStorage.getItem('styleSaved') || '[]');
// Apply the selected colour mode and update its accessible state.
function applyTheme(dark) {
  root.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
  themeBtn.textContent = dark ? 'Light mode' : 'Dark mode';
  themeBtn.setAttribute('aria-pressed', dark);
  localStorage.setItem('styleTheme', dark ? 'dark' : 'light');
}
applyTheme(localStorage.getItem('styleTheme') === 'dark');
themeBtn.addEventListener('click', () => applyTheme(root.dataset.bsTheme !== 'dark'));
// Synchronize the saved count and all visible save buttons.
function syncSaved() {
  document.querySelector('#savedCount').textContent = savedIds.length;
  document.querySelectorAll('.save-btn').forEach(btn => {
    const saved = savedIds.includes(Number(btn.dataset.id));
    btn.textContent = saved ? 'Saved' : 'Save';
    btn.classList.toggle('is-saved', saved);
    btn.setAttribute('aria-pressed', saved);
  });
}
// Generate one product card from the catalogue data.
function cardHTML(item) {
    return `
        <div class="col-12 md:col-6 lg:col-3">

            <article class="card h-100 d-flex flex-column">

                <!-- Product Image -->
                <img
                    src="${item.image}"
                    alt="${item.alt}">

                <!-- Product Information -->
                <div class="card-body d-flex flex-column">

                    <span class="eyebrow">
                        ${item.category}
                    </span>

                    <h3>${item.title}</h3>

                    <strong>$${item.price} CAD</strong>

                    <p>${item.description}</p>

                    <!-- Product Action Buttons -->
                    <div class="card-actions mt-auto">

                        <!-- Product Details Link -->
                        <a
                            class="btn-solid theme-primary"
                            href="detail.html?id=${item.id}"
                            aria-label="Details for ${item.title}">
                            Details
                        </a>

                        <!-- Save Product Button -->
                        <button
                            class="save-btn"
                            data-id="${item.id}"
                            aria-label="Save ${item.title}"
                            aria-pressed="false">
                            Save
                        </button>

                    </div>

                </div>

            </article>

        </div>
    `;
}
const cards = document.querySelector('#cards');
// Filter and redraw the catalogue using current controls.
function renderCards() {
  const query = document.querySelector('#search').value.toLowerCase();
  const category = document.querySelector('#category').value;
  const onlySaved = document.querySelector('#savedOnly').checked;
  const shown = items.filter(item => (category === 'All' || item.category === category) && item.title.toLowerCase().includes(query) && (!onlySaved || savedIds.includes(item.id)));
  cards.innerHTML = shown.map(cardHTML).join('') || '<p>No matching pieces.</p>';
  document.querySelector('#results').textContent = `Showing ${shown.length} of ${items.length} pieces`;
  syncSaved();
}
if (cards) {
  renderCards();
  document.querySelector('#search').addEventListener('input', renderCards);
  document.querySelector('#category').addEventListener('change', renderCards);
  document.querySelector('#savedOnly').addEventListener('change', renderCards);
}
// Toggle an item when any save button is activated.
document.addEventListener('click', event => {
  const btn = event.target.closest('.save-btn');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (savedIds.includes(id)) savedIds = savedIds.filter(saved => saved !== id);
  else savedIds.push(id);
  localStorage.setItem('styleSaved', JSON.stringify(savedIds));
  syncSaved();
  if (cards && document.querySelector('#savedOnly').checked) { renderCards(); document.querySelector('#savedOnly').focus(); }
});
const itemTitle = document.querySelector('#itemTitle');
if (itemTitle) {
  const id = Number(new URLSearchParams(location.search).get('id'));
  const item = items.find(entry => entry.id === id) || items[0];
  itemTitle.textContent = item.title;
  document.querySelector('#itemLead').textContent = item.description;
  document.querySelector('#overview').textContent = `${item.title} is designed with a ${item.fit.toLowerCase()} for everyday styling.`;
  const image = document.querySelector('#itemImage'); image.src = item.image; image.alt = item.alt;
  document.querySelector('#care').textContent = item.care;
  document.querySelector('#metadata').innerHTML = `<dt>Category</dt><dd>${item.category}</dd><dt>Price</dt><dd>$${item.price} CAD</dd><dt>Fit</dt><dd>${item.fit}</dd>`;
  document.querySelector('#detailSave').dataset.id = item.id;
  const readMore = document.querySelector('#readMore');
  readMore.addEventListener('click', () => {
    const extra = document.querySelector('#extra'); extra.hidden = !extra.hidden;
    readMore.textContent = extra.hidden ? 'Read more' : 'Show less';
    readMore.setAttribute('aria-expanded', !extra.hidden);
  });
}
const form = document.querySelector('#contactForm');
if (form) {
  const message = document.querySelector('#message');
  // Count the characters in the message field.
  function updateCounter() { document.querySelector('#counter').textContent = `${message.value.length} / 500 characters`; }
  message.addEventListener('input', updateCounter);
  form.addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('#confirmation').textContent = `Thanks, ${document.querySelector('#firstName').value}! Your demo inquiry was validated. No message was sent.`;
    form.reset(); updateCounter();
  });
}
syncSaved();
