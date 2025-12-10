// =========================================================
// 1. HELPER FUNCTIONS
// =========================================================

function attachRemoveListeners() {
    const removeButtons = document.querySelectorAll('.remove-from-watch');
    removeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const movieId = button.getAttribute('data-id');
            removeMovie(movieId);
        });
    });
}

// =========================================================
// 2. FETCH: INTERNAL API CALLS
// =========================================================

async function fetchWatchlist() {
    if (window.location.pathname === '/watchlist') {
        try {
            const response = await fetch('/api/watchlist'); 
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json(); 
            renderWatchlist(data.watchlist); 
        } catch (error) {
            console.error('Error fetching watchlist:', error);
        }
    }
}

async function removeMovie(movieId) {
    try {
        const response = await fetch(`/remove-movie/${movieId}`, { method: 'POST' });
        const result = await response.json();
        if (result.success) {
             console.log(`Movie with ID ${movieId} removed.`);
             fetchWatchlist(); 
        } else {
             alert('Failed to remove movie.');
        }
    } catch (error) {
        console.error('Error removing movie:', error);
    }
}

async function addMovie(movie) {
    try {
        const response = await fetch("/add-movie", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(movie),
        });
        const result = await response.json();
        if (result.success) {
            alert("Movie added to Watchlist");
        } else {
            alert("Failed to add movie");
        }
    } catch (err) {
        console.error(err); 
    }
}


// =========================================================
// 3. DOM RENDERING LOGIC & LIBRARIES
// =========================================================

function renderWatchlist(movies) {
    const watchlistContainer = document.getElementById('watchlist-container');
    if (!watchlistContainer) return;
    watchlistContainer.innerHTML = ''; 

    if (movies.length === 0) {
        watchlistContainer.innerHTML = '<p>Your watchlist is empty!</p>';
        return;
    }
    movies.forEach(movie => {
        const div = document.createElement('div');
        div.classList.add('movie', 'watchlist-item');
        // ⭐ CHANGE: Used movie.id instead of movie._id
        div.innerHTML = `
            <h2>${movie.title}</h2>
            <p>Plot: ${movie.overview}</p>
            <p>Rating: ${movie.vote_average} / 10</p>
            <button class="remove-from-watch" data-id="${movie.id}">Remove</button>
        `;
        watchlistContainer.appendChild(div);
    });
    attachRemoveListeners();
}

// ⭐ LIBRARY 1: Chart.js
function renderRatingChart(movies) {
    const chartCanvas = document.getElementById('ratingChart');
    if (!chartCanvas) return; 

    const labels = movies.map(movie => movie.title);
    const dataPoints = movies.map(movie => movie.vote_average);

    if (window.myChart) {
        window.myChart.destroy();
    }
    window.myChart = new Chart(chartCanvas, {
        type: 'bar', 
        data: {
            labels: labels,
            datasets: [{
                label: 'Rating',
                data: dataPoints,
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true, max: 10 } }
        }
    });
}

// ⭐ LIBRARY 2: Swiper.js (Carousel)
function initializeMovieSlider() {
    if (typeof Swiper !== 'undefined') {
        if (window.movieSwiper) window.movieSwiper.destroy(true, true);

        window.movieSwiper = new Swiper(".mySwiper", {
            slidesPerView: 1,
            spaceBetween: 10,
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            breakpoints: {
                640: { slidesPerView: 2, spaceBetween: 20 },
                1024: { slidesPerView: 3, spaceBetween: 30 },
            }
        });
    }
}


// =========================================================
// 4. MAIN EVENT LISTENERS
// =========================================================

const genreForm = document.getElementById("genreForm");

if (genreForm) {
    genreForm.addEventListener("submit", async (obj) => {
        obj.preventDefault();
        const genreId = document.getElementById("genreSelect").value;
        const url = `https://advanced-movie-search.p.rapidapi.com/discover/movie?with_genres=${genreId}&page=1`;
        const options = {
            method: "GET",
            headers: {
                "x-rapidapi-key": "ab85314932msh41eda850fcafbebp15f75bjsnf94a43dc95cc",
                "x-rapidapi-host": "advanced-movie-search.p.rapidapi.com",
            },
        };

        try {
            const response = await fetch(url, options);
            const data = await response.json();
            const movieList = document.getElementById("movies");
            movieList.innerHTML = "";

            data.results.forEach((movie) => {
                const div = document.createElement("div");
                // ⭐ UPDATE: Added 'swiper-slide' class for the library
                div.classList.add("movie", "swiper-slide"); 
                // Basic styling for the slide
                div.style.padding = "20px";
                div.style.textAlign = "center";
                
                div.innerHTML = `
                    <img src="${movie.backdrop_path}" alt="${movie.title}" style="width:100%; border-radius:10px;">
                    <h3>${movie.title}</h3>
                    <p>Rating: ${movie.vote_average}</p>
                    <button class="add-to-watch" data-movie='${JSON.stringify(movie)}'>Add to Watchlist</button>
                `;
                movieList.appendChild(div);
            });

            // ⭐ Initialize Libraries
            renderRatingChart(data.results); 
            initializeMovieSlider();

            const addButtons = document.querySelectorAll(".add-to-watch");
            addButtons.forEach((button) => {
                button.addEventListener("click", async () => {
                    const movie = JSON.parse(button.getAttribute("data-movie"));
                    await addMovie(movie); 
                });
            });
        } catch (err) {
            console.error(err);
        }
    });
}

// =========================================================
// 5. INITIALIZATION
// =========================================================

window.onload = fetchWatchlist;