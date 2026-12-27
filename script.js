$(function () {
  // Dark / light mode, remembered across pages
  function setTheme(dark) {
    $('body').toggleClass('dark', dark);
    $('#theme').text(dark ? 'Light mode' : 'Dark mode');
  }
  let saved = false;
  try { saved = localStorage.getItem('theme') === 'dark'; } catch (e) {}
  setTheme(saved);
  $('#theme').on('click', function () {
    const dark = !$('body').hasClass('dark');
    setTheme(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });

  $('#year').text(new Date().getFullYear());

  // jQuery entrance animation for the home hero
  $('.hero').hide().fadeIn(900);

  // Reveal cards as they scroll into view
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $(entry.target).removeClass('hide');
          observer.unobserve(entry.target);
        }
      });
    });
    $('.reveal').addClass('hide').each(function () { observer.observe(this); });
  }

  // Back-to-top button
  $(window).on('scroll', () => $('#top').toggle($(window).scrollTop() > 300));
  $('#top').on('click', () => $('html, body').animate({ scrollTop: 0 }, 200));

  // Contact form validation: each rule returns true when the value is valid
  const rules = {
    name: [v => /^[A-Za-z][A-Za-z .'-]{1,}$/.test(v), 'Enter your name using at least 2 letters.'],
    email: [v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), 'Enter a valid email, like name@example.com.'],
    phone: [v => /^\d{10}$/.test(v), 'Enter exactly 10 digits.'],
    message: [v => v.length >= 10, 'Write at least 10 characters.']
  };
  function check(id) {
    const field = $('#' + id);
    const ok = rules[id][0](field.val().trim());
    field.toggleClass('is-invalid', !ok).next('.invalid-feedback').text(ok ? '' : rules[id][1]);
    return ok;
  }
  $('#contactForm .form-control').on('blur', function () { check(this.id); });

  $('#contactForm').on('submit', function (e) {
    e.preventDefault();
    const results = Object.keys(rules).map(check); // checks every field
    if (results.includes(false)) {
      $('#status').text('Please correct the highlighted fields.');
      return;
    }
    // A static site has no server, so open the visitor's email app
    const body = `${$('#message').val()}\n\nFrom: ${$('#name').val()}\n${$('#email').val()}\n${$('#phone').val()}`;
    location.href = 'mailto:' + (window.profile.email || '[Your Email]') + '?subject=Portfolio%20message&body=' + encodeURIComponent(body);
    $('#status').text('Press Send in your email app to deliver the message.');
  });
});
