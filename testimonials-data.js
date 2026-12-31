/* Approved testimonials only. Nothing submitted through the form
   appears here automatically. Template:
   { name: "Jordan M.", location: "City, ST", service: "Performance",
     race: "First IRONMAN 70.3", rating: 5,
     headline: "Short headline in their words",
     quote: "Their approved testimonial text, exactly as approved.",
     result: "Finished strong" }, */

window.F2F_TESTIMONIALS = [
  // Approved testimonials go here. Intentionally empty at launch —
  // no invented quotes, ever.
];

(function renderTestimonials() {
  var grid = document.getElementById('testimonial-grid');
  var empty = document.getElementById('testimonial-empty');
  if (!grid) return;

  var items = Array.isArray(window.F2F_TESTIMONIALS) ? window.F2F_TESTIMONIALS : [];
  if (!items.length) {
    grid.hidden = true;
    if (empty) empty.hidden = false;
    return;
  }
  if (empty) empty.hidden = true;

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function stars(rating) {
    var n = Math.max(0, Math.min(5, parseInt(rating, 10) || 0));
    return n ? '<p class="stars" aria-label="' + n + ' out of 5 stars">' +
      '★'.repeat(n) + '☆'.repeat(5 - n) + '</p>' : '';
  }

  grid.innerHTML = items.map(function (t) {
    var meta = [t.service, t.race, t.location].filter(Boolean).map(esc).join(' · ');
    return '<article class="ed-story">' +
      stars(t.rating) +
      (t.headline ? '<h3>' + esc(t.headline) + '</h3>' : '') +
      '<blockquote>“' + esc(t.quote) + '”</blockquote>' +
      (t.result ? '<p class="meta">' + esc(t.result) + '</p>' : '') +
      '<p class="who">' + esc(t.name) + '</p>' +
      (meta ? '<p class="meta">' + meta + '</p>' : '') +
      '</article>';
  }).join('');
})();
