// Saves the Details form in localStorage and shows the data on every page
$(function () {
  let data = {};
  try { data = JSON.parse(localStorage.getItem('profile')) || {}; } catch (e) {}
  window.profile = data;
  const split = v => v.split('\n').map(x => x.trim()).filter(Boolean);
  const pair = line => { const i = line.indexOf(':'); return i < 0 ? [line, ''] : [line.slice(0, i), line.slice(i + 1).trim()]; };
  const date = v => v.split('-').reverse().join('/'); // YYYY-MM-DD to DD/MM/YYYY

  // ---- Display saved details (.text() keeps typed HTML from running) ----
  const skills = split((data.programming || '') + '\n' + (data.skills || ''));
  const view = Object.assign({}, data, { skillsline: [...new Set(skills)].join(', ') });
  $('[data-f]').each(function () {
    const el = $(this), key = el.data('f'), type = el.data('type');
    let value = view[key];
    if (!value) return; // keep the placeholder
    if (key === 'dob' || key === 'date') value = date(value);
    if (!type) return el.text(value);
    if (type === 'text') return el.text(value).css('white-space', 'pre-line');
    el.empty();
    split(value).forEach(line => {
      const [title, info] = pair(line);
      if (type === 'ul') el.append($('<li>').text(line));
      if (type === 'chips') el.append($('<span>').text(line));
      if (type === 'table') el.append($('<tr>').append($('<th>').text(title), $('<td>').text(info)));
      if (type === 'projects') el.append($('<h3>').text(title), $('<p>').text(info));
    });
  });
  if (data.photo) $('[data-photo], #preview').attr('src', data.photo);
  if (data.name) {
    document.title = document.title.split('|')[0] + '| ' + data.name;
    $('[data-photo]').attr('alt', 'Profile photo of ' + data.name);
  }
  $('[data-link]').each(function () {
    const url = data[$(this).data('link')];
    if (url && /^https?:\/\//i.test(url)) this.href = url;
  });
  if (data.email) $('a[href^="mailto:"]').attr('href', 'mailto:' + data.email);
  if (data.phone) $('a[href^="tel:"]').attr('href', 'tel:' + data.phone);

  // ---- Details form ----
  const form = $('#detailsForm');
  if (form.length) {
    let photo = data.photo || '';
    form.find('[name]').not('[type=file]').each(function () { this.value = data[this.name] || ''; });
    function lock(on) {
      form.find('fieldset').prop('disabled', on);
      form.find('[type=submit]').toggle(!on);
      $('#edit').toggle(on);
    }
    lock(Boolean(data.name));
    $('#edit').on('click', () => { lock(false); $('#saved').text(''); $('#name').trigger('focus'); });

    // Preview and shrink the photo so it fits in browser storage
    $('#photo').on('change', function () {
      const file = this.files[0];
      if (!file) return;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 500 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        photo = canvas.toDataURL('image/jpeg', 0.85);
        $('#preview').attr('src', photo);
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => $('#saved').text('That file could not be read. Choose a JPG or PNG image.');
      img.src = URL.createObjectURL(file);
    });

    form.on('submit', function (e) {
      e.preventDefault();
      const next = { photo: photo };
      form.find('[name]').not('[type=file]').each(function () { next[this.name] = this.value.trim(); });
      try {
        localStorage.setItem('profile', JSON.stringify(next));
        location.reload();
      } catch (err) {
        $('#saved').text('Could not save. Allow browser storage or use a smaller photo.');
      }
    });
    if (data.name) $('#saved').text('Your details are saved in this browser.');
  }

  // ---- Print and PDF ----
  $('#print').on('click', () => window.print());
  $('#pdf').on('click', function (e) {
    if (!data.name || !window.jspdf) return; // otherwise download the sample PDF
    e.preventDefault();
    const doc = new window.jspdf.jsPDF();
    let y = 18;
    function write(text, size, style) {
      doc.setFontSize(size).setFont('helvetica', style || 'normal');
      doc.splitTextToSize(text, 180).forEach(row => {
        if (y > 282) { doc.addPage(); y = 18; }
        doc.text(row, 15, y);
        y += size * 0.5;
      });
    }
    write(data.name, 20, 'bold');
    write([data.email, data.phone, data.address].filter(Boolean).join(' | '), 10);
    $('main .box').each(function () {
      y += 4;
      write($(this).find('h2').text(), 13, 'bold');
      const chips = $(this).find('.chips span').map((i, s) => $(s).text()).get();
      if (chips.length) write(chips.join(', '), 11);
      $(this).find('tr, li, h3, p').each(function () {
        const cells = $(this).children('th, td').map((i, c) => c.innerText).get();
        write(cells.length ? cells.join(': ') : $(this).text(), 11);
      });
    });
    doc.save('resume.pdf');
  });
});
