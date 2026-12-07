'use strict';

// Gardez cette URL identique à celle de app.js (Web App Apps Script de Layali Perfums).
const ADMIN_CONFIG = Object.freeze({
  apiUrl: 'https://script.google.com/macros/s/AKfycbxMMaK8j5equh4EMhvCDNrWIHn_Rz53cr10DLnkMnUeePz_vUx-y4K-7ZlV5S0RgueVTQ/exec',
  tokenKey: 'layaliAdminToken'
});

const adminState = {
  token: '',
  products: [],
  offers: [],
  editingProductId: null,
  productIdWasEdited: false,
  editingOfferId: null,
  offerIdWasEdited: false,
  pendingImage: null,
  imageUploadComplete: true,
  imageUrl: '',
  toastTimer: null
};

const $ = selector => document.querySelector(selector);

function sortKey(p) {
  const v = p && p.sortOrder;
  if (v === '' || v == null) return 999;
  const n = Number(v);
  return Number.isFinite(n) ? n : 999;
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
}

function formatMoney(value) {
  return new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 }).format(Number(value) || 0) + ' DH';
}

function parseSlotsText(raw) {
  return String(raw || '').split(',').map(part => {
    const m = part.trim().match(/^(\d+)\s*[x×]\s*(\d+)\s*ml$/i);
    return m ? { qty: Number(m[1]), ml: Number(m[2]) } : null;
  }).filter(Boolean);
}

function formatSlotsText(slots, fallbackSize) {
  if (Array.isArray(slots) && slots.length) {
    return slots.map(s => s.qty + 'x' + s.ml + 'ml').join(', ');
  }
  if (typeof slots === 'string' && slots.trim()) return slots;
  return (fallbackSize || 3) + 'x50ml';
}

function categoryName(cat) {
  if (cat === 'homme') return 'Pour Homme';
  if (cat === 'unisex') return 'Unisex';
  return 'Pour Femme';
}

async function apiPost(payload) {
  const body = new URLSearchParams();
  body.set('payload', JSON.stringify(payload));
  const response = await fetch(ADMIN_CONFIG.apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: body.toString(),
    credentials: 'omit'
  });
  if (!response.ok) throw new Error('API HTTP ' + response.status);
  return response.json();
}

function showMessage(element, message, kind) {
  element.textContent = message || '';
  element.dataset.kind = kind || 'info';
  element.hidden = !message;
}

function showToast(message, kind) {
  const toast = $('#adminToast');
  toast.textContent = message;
  toast.dataset.kind = kind || 'info';
  toast.hidden = false;
  window.clearTimeout(adminState.toastTimer);
  adminState.toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
}

function setLoggedIn(isLoggedIn) {
  $('#loginPanel').classList.toggle('is-hidden', isLoggedIn);
  $('#adminPanel').classList.toggle('is-hidden', !isLoggedIn);
}

function saveToken(token) {
  adminState.token = token || '';
  try {
    if (token) sessionStorage.setItem(ADMIN_CONFIG.tokenKey, token);
    else sessionStorage.removeItem(ADMIN_CONFIG.tokenKey);
  } catch (_) {}
}

function expireSession(message) {
  saveToken('');
  setLoggedIn(false);
  showMessage($('#loginMessage'), message || 'Session expirée. Reconnectez-vous.', 'error');
}

function slugify(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

async function login(event) {
  event.preventDefault();
  const button = $('#loginButton');
  const passwordInput = $('#adminPassword');
  const password = passwordInput.value;
  if (!password) return;
  button.disabled = true;
  button.textContent = 'Connexion…';
  showMessage($('#loginMessage'), '', 'info');
  try {
    const result = await apiPost({ action: 'adminLogin', password });
    if (!result.ok || !result.token) {
      showMessage($('#loginMessage'), result.message || 'Connexion refusée.', 'error');
      passwordInput.select();
      return;
    }
    saveToken(result.token);
    passwordInput.value = '';
    setLoggedIn(true);
    await loadAll();
  } catch (_) {
    showMessage($('#loginMessage'), 'Impossible de joindre le serveur. Vérifiez la connexion et l’URL de l’API.', 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'Se connecter';
  }
}

async function loadAll() {
  if (!adminState.token) return;
  $('#catalogMeta').textContent = 'Chargement du catalogue…';
  $('#offersMeta').textContent = 'Chargement…';
  showMessage($('#adminMessage'), '', 'info');
  try {
    const result = await apiPost({ action: 'adminList', token: adminState.token });
    if (!result.ok) {
      if (result.code === 'UNAUTHORIZED') {
        expireSession('Votre session a expiré. Reconnectez-vous.');
        return;
      }
      throw new Error(result.message || 'Impossible de charger le catalogue.');
    }
    adminState.products = Array.isArray(result.products) ? result.products : [];
    adminState.offers = Array.isArray(result.offers) ? result.offers : [];
    renderOffers();
    renderProducts();
  } catch (error) {
    $('#catalogMeta').textContent = 'Catalogue indisponible';
    $('#offersMeta').textContent = 'Offres indisponibles';
    showMessage($('#adminMessage'), error.message || 'Impossible de charger le catalogue.', 'error');
  }
}

/* ---------- Offers ---------- */

function renderOffers() {
  const container = $('#adminOffers');
  container.replaceChildren();
  const offers = adminState.offers.slice().sort((a, b) => sortKey(a) - sortKey(b) || Number(a.price) - Number(b.price));
  const visible = offers.filter(offer => offer.active).length;
  $('#offersMeta').textContent = offers.length + (offers.length === 1 ? ' offre' : ' offres') + ' (' + visible + ' visibles)';
  if (!offers.length) {
    container.appendChild(node('p', 'admin-lead', 'Aucune offre configurée.'));
    return;
  }
  offers.forEach(offer => container.appendChild(createOfferRow(offer)));
}

function createOfferRow(offer) {
  const card = node('article', 'admin-product');
  const main = node('div', 'admin-product-main');
  main.appendChild(node('div', 'admin-thumb is-offer', offer.size));
  const detail = node('div', 'admin-product-detail');
  const title = node('h3', 'admin-product-title', offer.name);
  title.appendChild(node('span', 'status-pill' + (offer.active ? '' : ' inactive'), offer.active ? 'Visible' : 'Archivée'));
  detail.appendChild(title);
  const slotsLabel = formatSlotsText(offer.slots, offer.size);
  detail.appendChild(node('p', 'admin-product-meta', slotsLabel + ' · ' + formatMoney(offer.price) + ' · ' + offer.id + (offer.badge ? ' · ' + offer.badge : '')));
  if (offer.description) detail.appendChild(node('p', 'admin-product-meta', offer.description));
  main.appendChild(detail);
  const actions = node('div', 'admin-product-actions');
  const edit = node('button', 'small-button', 'Modifier');
  edit.type = 'button';
  edit.addEventListener('click', () => openOfferEditor(offer));
  actions.appendChild(edit);
  if (offer.active) {
    const archive = node('button', 'small-button small-button-danger', 'Archiver');
    archive.type = 'button';
    archive.addEventListener('click', () => archiveOffer(offer));
    actions.appendChild(archive);
  }
  card.append(main, actions);
  return card;
}

function openOfferEditor(offer) {
  adminState.editingOfferId = offer ? offer.id : null;
  adminState.offerIdWasEdited = Boolean(offer);
  $('#offerForm').reset();
  $('#offerDialogTitle').textContent = offer ? 'Modifier l’offre' : 'Nouvelle offre';
  $('#offerId').value = offer ? offer.id : '';
  $('#offerId').readOnly = Boolean(offer);
  $('#offerName').value = offer ? offer.name || '' : '';
  $('#offerSlots').value = offer ? formatSlotsText(offer.slots, offer.size) : '3x50ml, 1x5ml';
  $('#offerPrice').value = offer ? String(offer.price) : '';
  $('#offerBadge').value = offer ? offer.badge || '' : '';
  $('#offerDescription').value = offer ? offer.description || '' : '';
  $('#offerSortOrder').value = offer ? sortKey(offer) : 10;
  $('#offerActive').checked = offer ? offer.active === true : true;
  showMessage($('#offerEditorMessage'), '', 'info');
  $('#offerDialog').showModal();
  $('#offerName').focus();
}

function collectOfferForm() {
  const id = $('#offerId').value.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Identifiant invalide.');
  const name = $('#offerName').value.trim();
  if (!name) throw new Error('Le nom de l’offre est obligatoire.');
  const slots = parseSlotsText($('#offerSlots').value);
  if (!slots.length) throw new Error('Répartition invalide. Exemple : 3x50ml, 1x5ml');
  const size = slots.reduce((sum, s) => sum + s.qty, 0);
  const price = Number($('#offerPrice').value);
  if (!Number.isFinite(price) || price <= 0) throw new Error('Le prix doit être supérieur à zéro.');
  return {
    id,
    name,
    size,
    slots,
    price,
    badge: $('#offerBadge').value.trim(),
    description: $('#offerDescription').value.trim(),
    sortOrder: sortKey({ sortOrder: $('#offerSortOrder').value }),
    active: $('#offerActive').checked
  };
}

async function saveOffer(event) {
  event.preventDefault();
  const button = $('#saveOfferBtn');
  let offer;
  try { offer = collectOfferForm(); } catch (error) {
    showMessage($('#offerEditorMessage'), error.message, 'error');
    return;
  }
  button.disabled = true;
  button.textContent = 'Enregistrement…';
  try {
    const result = await apiPost({ action: 'adminSaveOffer', token: adminState.token, offer });
    if (!result.ok) {
      if (result.code === 'UNAUTHORIZED') { $('#offerDialog').close(); return expireSession(result.message); }
      throw new Error(result.message || 'Impossible d’enregistrer l’offre.');
    }
    $('#offerDialog').close();
    await loadAll();
    showMessage($('#adminMessage'), 'Offre enregistrée.', 'success');
    showToast('Offre enregistrée.', 'success');
  } catch (error) {
    showMessage($('#offerEditorMessage'), error.message || 'Erreur lors de l’enregistrement.', 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'Enregistrer l’offre';
  }
}

async function archiveOffer(offer) {
  if (!window.confirm('Archiver « ' + offer.name + ' » ?')) return;
  try {
    const result = await apiPost({ action: 'adminArchiveOffer', token: adminState.token, id: offer.id });
    if (!result.ok) {
      if (result.code === 'UNAUTHORIZED') return expireSession(result.message);
      throw new Error(result.message || 'Impossible d’archiver cette offre.');
    }
    await loadAll();
    showMessage($('#adminMessage'), 'Offre archivée.', 'success');
  } catch (error) {
    showMessage($('#adminMessage'), error.message || 'Erreur lors de l’archivage.', 'error');
  }
}

/* ---------- Perfumes ---------- */

function renderProducts() {
  const container = $('#adminProducts');
  container.replaceChildren();
  const products = adminState.products.slice().sort((a, b) => sortKey(a) - sortKey(b) || String(a.name).localeCompare(String(b.name)));
  const visible = products.filter(product => product.active).length;
  const sellable = products.filter(product => product.active && Number(product.price) > 0).length;
  $('#catalogMeta').textContent = products.length + ' références (' + visible + ' visibles, ' + sellable + ' vendues à l’unité)';
  if (!products.length) {
    container.appendChild(node('p', 'admin-lead', 'Aucune référence.'));
    return;
  }
  products.forEach(product => container.appendChild(createProductRow(product)));
}

function createProductRow(product) {
  const card = node('article', 'admin-product');
  const main = node('div', 'admin-product-main');
  const thumb = node('div', 'admin-thumb');
  if (product.imageUrl) {
    const image = node('img');
    image.src = product.imageUrl;
    image.alt = '';
    image.loading = 'lazy';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('error', () => image.remove(), { once: true });
    thumb.appendChild(image);
  } else {
    thumb.textContent = product.code || 'L';
  }
  const detail = node('div', 'admin-product-detail');
  const title = node('h3', 'admin-product-title', (product.code ? '[' + product.code + '] ' : '') + (product.name || '(sans nom)'));
  title.appendChild(node('span', 'status-pill' + (product.active ? '' : ' inactive'), product.active ? 'Visible' : 'Archivé'));
  detail.appendChild(title);
  const unit = Number(product.price) > 0 ? 'À l’unité : ' + formatMoney(product.price) : 'Coffret uniquement';
  detail.appendChild(node('p', 'admin-product-meta', (product.brand ? 'Insp. ' + product.brand + ' · ' : '') + categoryName(product.category) + ' · ' + unit + (product.badge ? ' · ' + product.badge : '')));
  main.append(thumb, detail);
  const actions = node('div', 'admin-product-actions');
  const edit = node('button', 'small-button', 'Modifier');
  edit.type = 'button';
  edit.addEventListener('click', () => openProductEditor(product));
  actions.appendChild(edit);
  if (product.active) {
    const archive = node('button', 'small-button small-button-danger', 'Archiver');
    archive.type = 'button';
    archive.addEventListener('click', () => archiveProduct(product));
    actions.appendChild(archive);
  }
  card.append(main, actions);
  return card;
}

function openProductEditor(product) {
  adminState.editingProductId = product ? product.id : null;
  adminState.productIdWasEdited = Boolean(product);
  adminState.pendingImage = null;
  adminState.imageUploadComplete = true;
  adminState.imageUrl = product ? String(product.imageUrl || '') : '';
  $('#productForm').reset();
  $('#productDialogTitle').textContent = product ? 'Modifier la référence' : 'Nouvelle référence';
  $('#productId').value = product ? product.id : '';
  $('#productId').readOnly = Boolean(product);
  $('#productCode').value = product ? product.code || '' : '';
  $('#productName').value = product ? product.name || '' : '';
  $('#productBrand').value = product ? product.brand || '' : '';
  $('#productCategory').value = ['homme', 'femme', 'unisex'].includes(product && product.category) ? product.category : 'homme';
  $('#productPrice').value = product && Number(product.price) > 0 ? String(product.price) : '';
  $('#productBadge').value = product ? product.badge || '' : '';
  $('#productDescription').value = product ? product.description || '' : '';
  $('#productSortOrder').value = product ? sortKey(product) : 999;
  $('#productActive').checked = product ? product.active === true : true;
  $('#productImage').value = '';
  showMessage($('#editorMessage'), '', 'info');
  renderImagePreview(adminState.imageUrl, product ? 'Photo actuelle' : 'Aucune photo sélectionnée.');
  $('#productDialog').showModal();
  $('#productName').focus();
}

function renderImagePreview(url, message) {
  const preview = $('#imagePreview');
  preview.replaceChildren();
  if (url) {
    const image = node('img');
    image.src = url;
    image.alt = 'Aperçu';
    image.referrerPolicy = 'no-referrer';
    preview.appendChild(image);
  } else {
    preview.appendChild(node('div', 'admin-thumb', 'L'));
  }
  preview.appendChild(node('p', '', message || (url ? 'Photo prête à être enregistrée.' : 'Aucune photo sélectionnée.')));
}

function collectProductForm() {
  const id = $('#productId').value.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Identifiant invalide.');
  const code = $('#productCode').value.trim().toUpperCase();
  const name = $('#productName').value.trim();
  const brand = $('#productBrand').value.trim();
  if (!name) throw new Error('Le nom du parfum est obligatoire.');
  const priceText = $('#productPrice').value.trim();
  const price = priceText === '' ? 0 : Number(priceText);
  const rawCat = $('#productCategory').value;
  const category = ['homme', 'femme', 'unisex'].includes(rawCat) ? rawCat : 'homme';
  return {
    id,
    code,
    name,
    brand,
    category,
    price,
    description: $('#productDescription').value.trim() || (brand ? 'Inspiration « ' + brand + ' » · Réf. ' + code : ''),
    badge: $('#productBadge').value.trim(),
    sortOrder: sortKey({ sortOrder: $('#productSortOrder').value }),
    active: $('#productActive').checked,
    imageUrl: adminState.imageUrl
  };
}

async function saveProduct(event) {
  event.preventDefault();
  const button = $('#saveProductBtn');
  if (adminState.pendingImage && !adminState.imageUploadComplete) {
    showMessage($('#editorMessage'), 'Téléversez la nouvelle photo avant d’enregistrer.', 'error');
    return;
  }
  let product;
  try { product = collectProductForm(); } catch (error) {
    showMessage($('#editorMessage'), error.message, 'error');
    return;
  }
  button.disabled = true;
  button.textContent = 'Enregistrement…';
  try {
    const result = await apiPost({ action: 'adminSaveProduct', token: adminState.token, product });
    if (!result.ok) {
      if (result.code === 'UNAUTHORIZED') { $('#productDialog').close(); return expireSession(result.message); }
      throw new Error(result.message || 'Impossible d’enregistrer.');
    }
    $('#productDialog').close();
    await loadAll();
    showMessage($('#adminMessage'), 'Référence enregistrée.', 'success');
    showToast('Catalogue mis à jour.', 'success');
  } catch (error) {
    showMessage($('#editorMessage'), error.message || 'Erreur lors de l’enregistrement.', 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'Enregistrer';
  }
}

async function archiveProduct(product) {
  if (!window.confirm('Archiver « ' + product.name + ' » ?')) return;
  try {
    const result = await apiPost({ action: 'adminArchiveProduct', token: adminState.token, id: product.id });
    if (!result.ok) {
      if (result.code === 'UNAUTHORIZED') return expireSession(result.message);
      throw new Error(result.message || 'Impossible d’archiver.');
    }
    await loadAll();
    showMessage($('#adminMessage'), 'Référence archivée.', 'success');
  } catch (error) {
    showMessage($('#adminMessage'), error.message || 'Erreur lors de l’archivage.', 'error');
  }
}

async function applyBulkPrice(event) {
  event.preventDefault();
  const category = $('#bulkCategory').value;
  const price = Number($('#bulkPrice').value);
  if (!Number.isFinite(price) || price < 0) {
    showMessage($('#adminMessage'), 'Prix invalide.', 'error');
    return;
  }
  const button = $('#bulkBtn');
  button.disabled = true;
  try {
    const result = await apiPost({ action: 'adminBulkPrice', token: adminState.token, category, price });
    if (!result.ok) {
      if (result.code === 'UNAUTHORIZED') return expireSession(result.message);
      throw new Error(result.message || 'Impossible d’appliquer le prix.');
    }
    await loadAll();
    showMessage($('#adminMessage'), 'Prix mis à jour pour ' + result.updated + ' références.', 'success');
    showToast('Prix mis à jour.', 'success');
  } catch (error) {
    showMessage($('#adminMessage'), error.message || 'Erreur.', 'error');
  } finally {
    button.disabled = false;
  }
}

/* ---------- Images ---------- */

async function uploadImage() {
  const file = adminState.pendingImage;
  if (!file) {
    showMessage($('#editorMessage'), 'Choisissez une image avant de la téléverser.', 'error');
    return;
  }
  const button = $('#uploadImageBtn');
  button.disabled = true;
  button.textContent = 'Préparation…';
  try {
    const blob = await resizeImage(file, 1500, 0.84);
    const base64 = await blobToBase64(blob);
    const result = await apiPost({
      action: 'adminUploadImage',
      token: adminState.token,
      name: file.name || 'layali-product',
      mime: blob.type,
      base64
    });
    if (!result.ok) {
      if (result.code === 'UNAUTHORIZED') { $('#productDialog').close(); return expireSession(result.message); }
      throw new Error(result.message || 'Le téléversement a échoué.');
    }
    adminState.imageUrl = result.url || result.fallbackUrl || '';
    adminState.pendingImage = null;
    adminState.imageUploadComplete = true;
    $('#productImage').value = '';
    renderImagePreview(adminState.imageUrl, 'Photo téléversée.');
    showMessage($('#editorMessage'), 'Image téléversée avec succès.', 'success');
  } catch (error) {
    showMessage($('#editorMessage'), error.message || 'Impossible de téléverser l’image.', 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'Téléverser l’image';
  }
}

async function resizeImage(file, maxSide, quality) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d', { alpha: false });
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if (bitmap.close) bitmap.close();
  let blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
  if (!blob) blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
  return blob;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(result.slice(comma + 1));
    };
    reader.readAsDataURL(blob);
  });
}

async function logout() {
  const token = adminState.token;
  saveToken('');
  adminState.products = [];
  adminState.offers = [];
  setLoggedIn(false);
  try { if (token) await apiPost({ action: 'adminLogout', token }); } catch (_) {}
  showMessage($('#loginMessage'), 'Vous êtes déconnecté.', 'info');
}

function wireDialogBackdrop(dialog) {
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    const outside = event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
    if (event.target === dialog && outside) dialog.close();
  });
}

function wireEvents() {
  $('#loginForm').addEventListener('submit', login);
  $('#logoutBtn').addEventListener('click', logout);
  $('#newOfferBtn').addEventListener('click', () => openOfferEditor(null));
  $('#newProductBtn').addEventListener('click', () => openProductEditor(null));
  $('#offerForm').addEventListener('submit', saveOffer);
  $('#productForm').addEventListener('submit', saveProduct);
  $('#bulkForm').addEventListener('submit', applyBulkPrice);
  $('#closeOfferDialog').addEventListener('click', () => $('#offerDialog').close());
  $('#cancelOfferBtn').addEventListener('click', () => $('#offerDialog').close());
  $('#closeProductDialog').addEventListener('click', () => $('#productDialog').close());
  $('#cancelProductBtn').addEventListener('click', () => $('#productDialog').close());
  $('#uploadImageBtn').addEventListener('click', uploadImage);
  $('#productImage').addEventListener('change', event => {
    const file = event.target.files && event.target.files[0];
    adminState.pendingImage = file || null;
    adminState.imageUploadComplete = !file;
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      renderImagePreview(previewUrl, 'Nouvelle photo choisie.');
    } else {
      renderImagePreview(adminState.imageUrl, 'Photo actuelle.');
    }
  });
  $('#productCode').addEventListener('input', () => {
    if (!adminState.editingProductId && !adminState.productIdWasEdited) $('#productId').value = slugify($('#productCode').value);
  });
  $('#productId').addEventListener('input', () => { adminState.productIdWasEdited = true; });
  $('#offerName').addEventListener('input', () => {
    if (!adminState.editingOfferId && !adminState.offerIdWasEdited) $('#offerId').value = slugify($('#offerName').value);
  });
  $('#offerId').addEventListener('input', () => { adminState.offerIdWasEdited = true; });
  wireDialogBackdrop($('#productDialog'));
  wireDialogBackdrop($('#offerDialog'));
}

async function restoreSession() {
  let token = '';
  try { token = sessionStorage.getItem(ADMIN_CONFIG.tokenKey) || ''; } catch (_) {}
  if (!token) { setLoggedIn(false); return; }
  adminState.token = token;
  setLoggedIn(true);
  await loadAll();
  if (!adminState.token) setLoggedIn(false);
}

wireEvents();
restoreSession();
