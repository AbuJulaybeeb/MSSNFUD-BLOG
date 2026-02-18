
// --- Selectors ---
const postsList = document.getElementById('posts-list');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const logoutButton = document.querySelector('.btn-logout');

// --- Functions ---
const renderPosts = () => {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    postsList.innerHTML = ''; // Clear existing posts

    if (posts.length === 0) {
        postsList.innerHTML = '<p>No posts available at the moment.</p>';
        return;
    }

    posts.forEach(post => {
        const postCard = document.createElement('div');
        postCard.classList.add('post-card');
        postCard.setAttribute('data-post-id', post.id);

        postCard.innerHTML = `
            ${post.image ? `<img src="${post.image}" alt="Post Image" style="width:100%; height:auto;"/>` : ''}
            <h2>${post.title}</h2>
            <p class="post-date">Posted on ${post.date}</p>
            <div class="post-content">
                <p>${post.content}</p>
            </div>
            <div class="post-actions">
                <button class="btn-like"><i class="fas fa-heart"></i> <span class="like-count">0</span> Likes</button>
                <button class="btn-comment-toggle"><i class="fas fa-comment"></i> Comments</button>
            </div>
            <div class="comments-section" style="display: none;">
                <div class="comment-form">
                    <textarea placeholder="Write a comment..." class="comment-input"></textarea>
                    <button class="btn-submit-comment">Post Comment</button>
                </div>
                <div class="comment-list">
                    <!-- Comments will be dynamically loaded here -->
                </div>
            </div>
        `;

        postsList.appendChild(postCard);
    });
};

// --- Initial Render ---
renderPosts();

// Toggle comments section
postsList.addEventListener('click', (event) => {
    const toggleButton = event.target.closest('.btn-comment-toggle');
    if (toggleButton) {
        const commentsSection = toggleButton.closest('.post-card').querySelector('.comments-section');
        commentsSection.style.display = commentsSection.style.display === 'none' ? 'block' : 'none';
    }
});

// Like a post
postsList.addEventListener('click', (event) => {
    const likeButton = event.target.closest('.btn-like');
    if (likeButton) {
        likeButton.classList.toggle('liked');
        const likeCountSpan = likeButton.querySelector('.like-count');
        let likeCount = parseInt(likeCountSpan.textContent);
        if (likeButton.classList.contains('liked')) {
            likeCount++;
        } else {
            likeCount--;
        }
        likeCountSpan.textContent = likeCount;

        // In a real application, you would send this to the server.
        console.log(`Post liked/unliked. New count: ${likeCount}`);
    }
});

// Submit a comment
postsList.addEventListener('click', (event) => {
    const submitButton = event.target.closest('.btn-submit-comment');
    if (submitButton) {
        const commentInput = submitButton.previousElementSibling;
        const commentText = commentInput.value.trim();

        if (commentText) {
            const commentList = submitButton.closest('.comments-section').querySelector('.comment-list');
            const newComment = document.createElement('div');
            newComment.classList.add('comment');
            newComment.innerHTML = `<p class="comment-author">You</p><p class="comment-text">${commentText}</p>`;
            commentList.appendChild(newComment);
            commentInput.value = ''; // Clear the input

            // In a real application, you would send this to the server.
            console.log(`New comment submitted: "${commentText}"`);
        }
    }
});

// Search functionality
searchButton.addEventListener('click', () => {
    performSearch();
});

searchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        performSearch();
    }
});

function performSearch() {
    const query = searchInput.value.toLowerCase();
    const postCards = document.querySelectorAll('.post-card');

    postCards.forEach(card => {
        const title = card.querySelector('h2').textContent.toLowerCase();
        const content = card.querySelector('.post-content p').textContent.toLowerCase();

        if (title.includes(query) || content.includes(query)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

    // --- Logout with Firebase ---
    logoutButton.addEventListener('click', async () => {
    // Use Firebase signOut
    const { getAuth, signOut } = await import("https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js");
    const auth = getAuth();
    await signOut(auth);
    window.location.href = 'login.html';
});