/* Approved testimonials only. Nothing submitted through the form
   appears here automatically. Template:
   { name: "Jordan M.", location: "City, ST", service: "Performance",
     race: "First IRONMAN 70.3", rating: 5,
     headline: "Short headline in their words",
     quote: "Their approved testimonial text, exactly as approved.",
     result: "Finished strong" }, */

window.F2F_TESTIMONIALS = [
  {"name": "Devin", "location": "Austin, TX", "service": "Performance", "race": "Marathon", "rating": 5, "headline": "I stopped guessing my training and finally conquered 26.2 miles", "quote": "When I signed up for my first marathon, I had no real plan beyond just trying to run harder every week. Honestly, the distance scared me\u2014I was worried about burning out during peak training, picking up an injury, or blowing up at mile 20 because I didn't know how to pace myself. Working with Coach Smitty completely changed the game. Having a structured plan with built-in recovery and real accountability took all the doubt out of my prep. By the time race morning rolled around, I trusted the work I had put in. Breaking 4 hours and crossing that finish line was easily one of the best moments of my life.", "result": "Finished my first Marathon (3:54:18)"}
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

  var sum=document.getElementById('rating-summary');
  if(sum && items.length){
    var avg=items.reduce(function(a,t){return a+(parseInt(t.rating,10)||0)},0)/items.length;
    var rows=[5,4,3,2,1].map(function(n){
      var c=items.filter(function(t){return parseInt(t.rating,10)===n}).length;
      var pct=Math.round(c/items.length*100);
      return '<div class="rating-row"><span>'+n+' star</span><div class="rating-track"><div class="rating-fill" style="width:'+pct+'%"></div></div><span>'+c+'</span></div>';
    }).join('');
    sum.innerHTML='<div class="rating-summary"><div class="rating-big"><div class="num">'+avg.toFixed(1)+'</div><div class="stars">'+'★'.repeat(Math.round(avg))+'</div><div class="count">'+items.length+' verified review'+(items.length===1?'':'s')+'</div></div><div class="rating-bars">'+rows+'</div></div>';
  }
  grid.innerHTML = items.map(function (t) {
    var meta = [t.service, t.race, t.location].filter(Boolean).map(esc).join(' · ');
    return '<article class="ed-story">' +
      stars(t.rating) +
      (t.headline ? '<h3>' + esc(t.headline) + '</h3>' : '') +
      '<blockquote>“' + esc(t.quote) + '”</blockquote>' +
      (t.result ? '<p class="result-badge">' + esc(t.result) + '</p>' : '') +
      '<p class="who">' + esc(t.name) + '</p>' +
      (meta ? '<p class="meta">' + meta + '</p>' : '') +
      '</article>';
  }).join('');
})();
