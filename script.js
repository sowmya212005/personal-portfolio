
$(document).ready(function () {

  // Update current year
  $("#year").text(new Date().getFullYear());

  // Dark mode toggle
  $("#theme").on("click", function () {

    $("body").toggleClass("dark-mode");

    if ($("body").hasClass("dark-mode")) {
      $(this).text("Light mode");
      localStorage.setItem("theme", "dark");
    } else {
      $(this).text("Dark mode");
      localStorage.setItem("theme", "light");
    }

  });

  // Restore saved theme
  if (localStorage.getItem("theme") === "dark") {
    $("body").addClass("dark-mode");
    $("#theme").text("Light mode");
  }

  // Back to top
  $("#top").on("click", function () {
    $("html, body").animate({ scrollTop: 0 }, 600);
  });

  // Show back-to-top button
  $(window).on("scroll", function () {
    if ($(this).scrollTop() > 200) {
      $("#top").fadeIn();
    } else {
      $("#top").fadeOut();
    }
  });

  // Reveal animation
  $(".reveal").css({
    opacity: 1,
    transform: "translateY(0)"
  });

});
