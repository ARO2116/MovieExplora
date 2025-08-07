// TMDB API Configuration
const API_KEY = 'YOUR_TMDB_API_KEY'; // Replace with your actual API key
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// DOM Elements
const moviesGrid = document.getElementById('movies-grid');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const filterButtons = document.querySelectorAll('.filter-btn');
const loadMoreBtn = document.getElementById('load-more');
const modal = document.getElementById('movie-modal');
const closeBtn = document.querySelector('.close-btn');
const movieDetails = document.getElementById('movie-details');

// App State
let currentPage = 1;
let currentFilter = 'trending';
let isSearching = false;
let currentSearchQuery = '';

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    fetchMovies(currentFilter);
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Search functionality
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Reset pagination when changing filters
            currentPage = 1;
            isSearching = false;
            currentSearchQuery = '';
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Get the filter type
            currentFilter = button.dataset.filter;
            
            // Fetch movies
            moviesGrid.innerHTML = '';
            fetchMovies(currentFilter);
        });
    });

    // Load more button
    loadMoreBtn.addEventListener('click', () => {
        currentPage++;
        if (isSearching) {
            searchMovies(currentSearchQuery, currentPage);
        } else {
            fetchMovies(currentFilter, currentPage);
        }
    });

    // Modal close button
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Fetch movies based on filter
async function fetchMovies(filter, page = 1) {
    let endpoint;
    
    switch(filter) {
        case 'trending':
            endpoint = `/trending/movie/week?page=${page}`;
            break;
        case 'top_rated':
            endpoint = `/movie/top_rated?page=${page}`;
            break;
        case 'upcoming':
            endpoint = `/movie/upcoming?page=${page}`;
            break;
        default:
            endpoint = `/trending/movie/week?page=${page}`;
    }
    
    try {
        const response = await fetch(`${BASE_URL}${endpoint}&api_key=${API_KEY}`);
        const data = await response.json();
        displayMovies(data.results);
    } catch (error) {
        console.error('Error fetching movies:', error);
    }
}

// Search movies
async function searchMovies(query, page = 1) {
    try {
        const response = await fetch(`${BASE_URL}/search/movie?query=${query}&page=${page}&api_key=${API_KEY}`);
        const data = await response.json();
        displayMovies(data.results);
    } catch (error) {
        console.error('Error searching movies:', error);
    }
}

// Perform search
function performSearch() {
    const query = searchInput.value.trim();
    
    if (query) {
        // Reset and prepare for new search
        currentPage = 1;
        isSearching = true;
        currentSearchQuery = query;
        moviesGrid.innerHTML = '';
        
        searchMovies(query);
    } else {
        // If search is empty, go back to current filter
        isSearching = false;
        currentSearchQuery = '';
        moviesGrid.innerHTML = '';
        fetchMovies(currentFilter);
    }
}

// Display movies in grid
function displayMovies(movies) {
    if (!movies || movies.length === 0) {
        moviesGrid.innerHTML = '<p class="no-results">No movies found</p>';
        return;
    }
    
    movies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.classList.add('movie-card');
        movieCard.innerHTML = `
            <img class="movie-poster" src="${movie.poster_path ? IMG_BASE_URL + movie.poster_path : 'https://via.placeholder.com/200x300?text=No+Poster'}" alt="${movie.title}">
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <p class="movie-year">${movie.release_date ? movie.release_date.substring(0, 4) : 'N/A'}</p>
                <div class="movie-rating">
                    <i class="fas fa-star"></i>
                    <span>${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}</span>
                </div>
            </div>
        `;
        
        movieCard.addEventListener('click', () => showMovieDetails(movie.id));
        moviesGrid.appendChild(movieCard);
    });
}

// Show movie details in modal
async function showMovieDetails(movieId) {
    try {
        const response = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}`);
        const movie = await response.json();
        
        // Format release date
        const releaseDate = movie.release_date ? new Date(movie.release_date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }) : 'Unknown';
        
        // Format runtime
        const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : 'Unknown';
        
        // Display movie details
        movieDetails.innerHTML = `
            <div class="movie-detail-header">
                <img class="movie-detail-poster" src="${movie.poster_path ? IMG_BASE_URL + movie.poster_path : 'https://via.placeholder.com/300x450?text=No+Poster'}" alt="${movie.title}">
                <div class="movie-detail-info">
                    <h2 class="movie-detail-title">${movie.title}</h2>
                    <div class="movie-detail-meta">
                        <span>${releaseDate}</span>
                        <span>${runtime}</span>
                        <span class="movie-detail-rating">
                            <i class="fas fa-star"></i>
                            ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'} (${movie.vote_count ? movie.vote_count : 0} votes)
                        </span>
                    </div>
                    <div class="genres">
                        ${movie.genres ? movie.genres.map(genre => `<span class="genre">${genre.name}</span>`).join('') : ''}
                    </div>
                    <h3>Overview</h3>
                    <p class="movie-detail-overview">${movie.overview || 'No overview available.'}</p>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
    } catch (error) {
        console.error('Error fetching movie details:', error);
    }
}