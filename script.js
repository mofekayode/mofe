// Theme management
class ThemeManager {
    constructor() {
        this.theme = this.getStoredTheme() || 'dark';
        this.init();
    }

    init() {
        this.applyTheme();
        this.setupEventListeners();
    }

    getStoredTheme() {
        return localStorage.getItem('theme');
    }

    storeTheme(theme) {
        localStorage.setItem('theme', theme);
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.storeTheme(this.theme);
        this.applyTheme();
    }

    setupEventListeners() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }
}

// Intersection Observer for scroll animations
class ScrollAnimationManager {
    constructor() {
        this.setupObserver();
        this.animateOnLoad();
    }

    setupObserver() {
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -100px 0px',
            threshold: 0.1
        };

        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, observerOptions);

        // Observe all sections and work items
        document.querySelectorAll('section, .work-item').forEach(element => {
            this.observer.observe(element);
        });
    }

    animateElement(element) {
        if (element.tagName === 'SECTION') {
            element.classList.add('animate');
            
            // Animate section heading
            const heading = element.querySelector('h2');
            if (heading) {
                heading.classList.add('animate');
            }
            
            // Animate work items with staggered delay
            const workItems = element.querySelectorAll('.work-item');
            workItems.forEach((item, index) => {
                setTimeout(() => {
                    item.classList.add('fade-in', 'animate');
                }, index * 150);
            });
            
            // Animate list items
            const listItems = element.querySelectorAll('li');
            listItems.forEach((item, index) => {
                setTimeout(() => {
                    item.classList.add('slide-in-left', 'animate');
                }, index * 100);
            });
        }
    }

    animateOnLoad() {
        // Animate hero section on load
        setTimeout(() => {
            const hero = document.querySelector('.hero');
            if (hero) {
                hero.classList.add('animate');
            }
        }, 100);
    }
}

// Smooth scrolling for internal links
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Parallax effect for hero section
function setupParallax() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const parallaxSpeed = 0.2;
        const heroHeight = hero.offsetHeight;
        
        // Only apply parallax when hero is visible
        if (scrolled < heroHeight) {
            hero.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
        }
    });
}

// Create starfield background
function createStars() {
    const starsContainer = document.createElement('div');
    starsContainer.className = 'stars';
    document.body.appendChild(starsContainer);

    const numberOfStars = 100;
    
    for (let i = 0; i < numberOfStars; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 3 + 's';
        star.style.animationDuration = (Math.random() * 3 + 2) + 's';
        starsContainer.appendChild(star);
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ThemeManager();
    new ScrollAnimationManager();
    setupSmoothScrolling();
    setupParallax();
    createStars();
    
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();
});

// Handle system theme preference changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
        const themeManager = new ThemeManager();
        themeManager.theme = e.matches ? 'dark' : 'light';
        themeManager.applyTheme();
    }
});

// Add cursor trail effect
document.addEventListener('mousemove', (e) => {
    const trail = document.createElement('div');
    trail.className = 'cursor-trail';
    trail.style.cssText = `
        position: fixed;
        width: 2px;
        height: 2px;
        background: var(--accent-color);
        pointer-events: none;
        left: ${e.clientX}px;
        top: ${e.clientY}px;
        border-radius: 50%;
        opacity: 0.5;
        z-index: 9999;
        animation: fadeTrail 0.5s ease-out forwards;
    `;
    document.body.appendChild(trail);
    
    setTimeout(() => {
        trail.remove();
    }, 500);
});

// Add fade trail animation
const trailStyle = document.createElement('style');
trailStyle.textContent = `
    @keyframes fadeTrail {
        0% { opacity: 0.5; transform: scale(1); }
        100% { opacity: 0; transform: scale(0); }
    }
`;
document.head.appendChild(trailStyle);