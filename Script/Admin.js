// --- Selectors ---
const sidebar = document.querySelector('.sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');
const navItems = document.querySelectorAll('.nav-item a');
const contentSections = document.querySelectorAll('.content-section');
const postUploadForm = document.getElementById('post-upload-form');
const postsTableBody = document.querySelector('#posts .data-table tbody');
const logoutBtn = document.getElementById('logout-btn');

// --- Initial Setup ---
let posts = [];

// --- Functions ---
const renderPosts = () => {
    postsTableBody.innerHTML = '';
    posts.forEach(post => {
        const row = document.createElement('tr');
        row.setAttribute('data-post-id', post.id);
        row.innerHTML = `
            <td>${post.title}</td>
            <td>${post.date}</td>
            <td>
                <button class="btn btn-danger btn-delete">Delete</button>
            </td>
        `;
        postsTableBody.appendChild(row);
    });
};

// --- Fetch Posts with Firebase Auth Token ---
const fetchPosts = async () => {
    // Get Firebase ID token for the current user
    const { getAuth } = await import("https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js");
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    const idToken = await user.getIdToken();

    const response = await fetch('/api/admin/posts', {
        headers: {
            'Authorization': `Bearer ${idToken}`
        }
    });
    if (response.ok) {
        posts = await response.json();
        renderPosts();
    } else {
        // Handle error
        console.error('Failed to fetch posts');
    }
};

// --- Event Listeners ---
if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
}

navItems.forEach(item => {
    item.addEventListener('click', (event) => {
        event.preventDefault();
        navItems.forEach(nav => nav.parentElement.classList.remove('active'));
        contentSections.forEach(section => section.classList.remove('active'));
        item.parentElement.classList.add('active');
        const targetSection = item.getAttribute('data-section');
        if (targetSection) {
            const section = document.getElementById(targetSection);
            if (section) {
                section.classList.add('active');
            }
        }
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
        }
    });
});

if (postUploadForm) {
    postUploadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const title = document.getElementById('post-title').value;
        const content = document.getElementById('post-content').value;
        const imageInput = document.querySelector('input[type="file"]');
        const image = imageInput.files[0];

        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        if (image) {
            formData.append('image', image);
        }

        // Get Firebase ID token for the current user
        const { getAuth } = await import("https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js");
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) {
            window.location.href = 'login.html';
            return;
        }
        const idToken = await user.getIdToken();

        const response = await fetch('/api/admin/posts', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${idToken}`
            },
            body: formData
        });

        if (response.ok) {
            fetchPosts();
            alert('Post submitted successfully!');
            postUploadForm.reset();
        } else {
            alert('Failed to submit post');
        }
    });
}

postsTableBody.addEventListener('click', async (event) => {
    if (event.target.classList.contains('btn-delete')) {
        const row = event.target.closest('tr');
        const postId = row.getAttribute('data-post-id');
        if (confirm(`Are you sure you want to delete this post?`)) {
            // Get Firebase ID token for the current user
            const { getAuth } = await import("https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js");
            const auth = getAuth();
            const user = auth.currentUser;
            if (!user) {
                window.location.href = 'login.html';
                return;
            }
            const idToken = await user.getIdToken();

            const response = await fetch(`/api/admin/posts/${postId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${idToken}`
                    }
                });
            if (response.ok) {
                fetchPosts();
                alert('Post deleted!');
            } else {
                alert('Failed to delete post');
            }
        }
    }
});

if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        // Use Firebase signOut
        const { getAuth, signOut } = await import("https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js");
        const auth = getAuth();
        await signOut(auth);
        window.location.href = 'login.html';
    });
}