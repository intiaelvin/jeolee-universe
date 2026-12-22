
document.addEventListener("DOMContentLoaded", function () {
    const exploreBtn = document.getElementById("exploreBtn");
    const aboutSection = document.getElementById("about");

    if (exploreBtn && aboutSection) {
        exploreBtn.addEventListener("click", function () {
            aboutSection.scrollIntoView({
                behavior: "smooth"
            });
        });
    }
});
