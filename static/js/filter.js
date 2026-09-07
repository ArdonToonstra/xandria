// Filter the te-huur listing by status.
// Reads data-status off each card/row rather than scraping the visible label,
// so the filter keeps working if the wording of a status ever changes.
document.addEventListener('DOMContentLoaded', function () {
  var buttons = document.querySelectorAll('.filter-btn');
  var rows = document.querySelectorAll('.prow, .feature');
  var empty = document.getElementById('filter-empty');
  if (!buttons.length || !rows.length) return;

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      buttons.forEach(function (b) { b.classList.remove('active'); });
      this.classList.add('active');

      var want = this.getAttribute('data-status');
      var shown = 0;

      rows.forEach(function (row) {
        var match = want === 'all' || row.getAttribute('data-status') === want;
        row.hidden = !match;
        if (match) shown++;
      });

      if (empty) empty.hidden = shown > 0;
    });
  });
});
