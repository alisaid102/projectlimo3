// AllState Limo Website - Static Server
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static hosting of the site
const staticDir = __dirname;
app.use(express.static(staticDir));

// URL slug routes for SEO-friendly URLs
const routes = {
    '/': 'home',
    '/home': 'home',
    '/about': 'about',
    '/about-us': 'about',
    '/fleet': 'fleet',
    '/our-fleet': 'fleet',
    '/luxury-vehicles': 'fleet',
    '/booking': 'booking',
    '/book-now': 'booking',
    '/reserve': 'booking',
    '/contact': 'contact',
    '/contact-us': 'contact',
    '/get-in-touch': 'contact'
};

// Handle URL slugs and serve appropriate content
app.get(['/home', '/about', '/about-us', '/fleet', '/our-fleet', '/luxury-vehicles', 
         '/booking', '/book-now', '/reserve', '/contact', '/contact-us', '/get-in-touch'], (req, res) => {
    const section = routes[req.path] || 'home';
    
    // Read the main HTML file
    const fs = require('fs');
    let html = fs.readFileSync(path.join(staticDir, 'index.html'), 'utf8');
    
    // Update page title and meta description based on section
    const pageInfo = getPageInfo(section);
    html = html.replace(/<title>.*?<\/title>/, `<title>${pageInfo.title}</title>`);
    
    // Add meta description if not exists
    if (!html.includes('meta name="description"')) {
        html = html.replace('<meta name="theme-color"', 
            `<meta name="description" content="${pageInfo.description}">\n    <meta name="theme-color"`);
    } else {
        html = html.replace(/content="[^"]*"/, `content="${pageInfo.description}"`);
    }
    
    // Add canonical URL
    const canonicalUrl = `http://localhost:${PORT}${req.path}`;
    if (!html.includes('rel="canonical"')) {
        html = html.replace('</head>', 
            `    <link rel="canonical" href="${canonicalUrl}">\n</head>`);
    }
    
    // Add script to handle section highlighting
    html = html.replace('</body>', 
        `<script>
            // Set active section based on URL
            document.addEventListener('DOMContentLoaded', function() {
                const section = '${section}';
                const targetElement = document.getElementById(section);
                if (targetElement && section !== 'home') {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
                
                // Update active navigation link
                const navLinks = document.querySelectorAll('.nav-link');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#${section}') {
                        link.classList.add('active');
                    }
                });
            });
        </script>
    </body>`);
    
    res.send(html);
});

// Helper function to get page-specific information
function getPageInfo(section) {
    const pageData = {
        home: {
            title: 'AllState Limo - Rhode Island\'s Premier Luxury Transportation Service',
            description: 'AllState Limo provides luxury limousine and black car services in Rhode Island. Professional chauffeurs, premium vehicles, airport transfers, weddings, and corporate events.'
        },
        about: {
            title: 'About AllState Limo - Your Premier Transportation Partner',
            description: 'Learn about AllState Limo\'s commitment to luxury transportation in Rhode Island. 15+ years of experience, 10,000+ happy clients, premium fleet.'
        },
        fleet: {
            title: 'Our Luxury Fleet - Executive Sedans, Stretch Limos & SUVs',
            description: 'Explore AllState Limo\'s premium fleet of luxury vehicles including executive sedans, stretch limousines, SUV limos, and sprinter vans.'
        },
        booking: {
            title: 'Book Your Luxury Ride - AllState Limo Reservations',
            description: 'Reserve your luxury transportation with AllState Limo. Easy online booking for airport transfers, weddings, corporate events, and special occasions.'
        },
        contact: {
            title: 'Contact AllState Limo - 24/7 Luxury Transportation Services',
            description: 'Contact AllState Limo for luxury transportation services. Call +1 401-442-1441 or email reservations@allstatelimori.com. 24/7 service available.'
        }
    };
    
    return pageData[section] || pageData.home;
}

// Simple contact form endpoint
app.post('/contact', (req, res) => {
    const { name, email, subject, message } = req.body;
    
    // Log contact form submission
    console.log('Contact form submission:', { name, email, subject, message });
    
    // In a real application, you would send an email or save to database
    res.json({
        success: true,
        message: 'Thank you for your message. We will get back to you soon.'
    });
});

// URL Slug Routing - SEO-friendly aliases for main sections
const sectionRoutes = {
    // Home page aliases
    '/': 'home',
    '/home': 'home',
    '/main': 'home',
    '/index': 'home',
    
    // About page aliases
    '/about': 'about',
    '/about-us': 'about',
    '/our-story': 'about',
    '/company': 'about',
    '/who-we-are': 'about',
    
    // Fleet page aliases
    '/fleet': 'fleet',
    '/our-fleet': 'fleet',
    '/vehicles': 'fleet',
    '/luxury-vehicles': 'fleet',
    '/limousines': 'fleet',
    '/cars': 'fleet',
    
    // Booking page aliases
    '/booking': 'booking',
    '/book': 'booking',
    '/reserve': 'booking',
    '/reservation': 'booking',
    '/book-now': 'booking',
    '/quote': 'booking',
    
    // Contact page aliases
    '/contact': 'contact',
    '/contact-us': 'contact',
    '/get-in-touch': 'contact',
    '/reach-us': 'contact'
};

// Handle section routing with SEO-friendly URLs
Object.keys(sectionRoutes).forEach(route => {
    app.get(route, (req, res) => {
        const section = sectionRoutes[route];
        
        // Set appropriate meta tags based on section
        let pageTitle = 'AllState Limo - Luxury Transportation Services';
        let pageDescription = 'Rhode Island\'s premier luxury transportation service.';
        
        switch(section) {
            case 'about':
                pageTitle = 'About AllState Limo - Your Premier Transportation Partner';
                pageDescription = 'Learn about AllState Limo\'s history of excellence in luxury transportation across Rhode Island.';
                break;
            case 'fleet':
                pageTitle = 'Our Luxury Fleet - Premium Vehicles | AllState Limo';
                pageDescription = 'Explore our premium fleet of luxury sedans, stretch limousines, and SUVs for all occasions.';
                break;
            case 'booking':
                pageTitle = 'Book Your Luxury Ride - Reservations | AllState Limo';
                pageDescription = 'Reserve your luxury transportation service online. Professional chauffeurs, premium vehicles, 24/7 service.';
                break;
            case 'contact':
                pageTitle = 'Contact AllState Limo - Get In Touch | Rhode Island';
                pageDescription = 'Contact AllState Limo for luxury transportation services. Available 24/7 for all your travel needs.';
                break;
        }
        
        // Serve the main HTML file with appropriate section hash
        res.sendFile(path.join(staticDir, 'index.html'));
    });
});

// Fallback to index.html for SPA routing
app.get('*', (_req, res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚗 AllState Limo Server running on http://localhost:${PORT}`);
    console.log(`🌐 Website available at http://localhost:${PORT}`);
    console.log(`📧 Contact form available at /contact`);
    console.log(`🔗 URL Slugs: /about, /fleet, /booking, /contact`);
});