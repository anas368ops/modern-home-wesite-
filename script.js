/* ==========================================================================
   MODERN HOME BUILDERS - PREMIUM INTERACTION SCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // 1. PREMIUM PRELOADER HANDLER
    const preloader = document.getElementById('preloader');
    if (preloader) {
        // Force preloader to stay visible for at least 1.5 seconds for visual effect
        setTimeout(() => {
            preloader.classList.add('fade-out');
            document.body.style.overflow = 'auto'; // Re-enable scroll
            
            // Trigger animation on initial screen load elements
            triggerHeroAnimations();
        }, 1800);
    }

    // 2. STICKY NAVBAR HEADER & ACTIVE LINK TRACKING
    const header = document.querySelector('.navbar-header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    window.addEventListener('scroll', () => {
        // Toggle sticky state
        if (window.scrollY > 50) {
            header.classList.add('shrink');
        } else {
            header.classList.remove('shrink');
        }

        // Active link tracking
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // 3. MOBILE MENU BURGER TOGGLE
    const burgerMenu = document.getElementById('burgerMenu');
    const navMenu = document.getElementById('navMenu');

    if (burgerMenu && navMenu) {
        burgerMenu.addEventListener('click', () => {
            burgerMenu.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking links
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                burgerMenu.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // 4. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
    const revealElements = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-up');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Once animate is complete, we stop observing this element
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // Special trigger for hero sections (in case observation missed it during preloader)
    function triggerHeroAnimations() {
        const heroReveals = document.querySelectorAll('#home .scroll-reveal');
        heroReveals.forEach(el => el.classList.add('revealed'));
    }

    // 5. ANIMATING STAT COUNTERS ON VIEWPORT ENTER
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersAnimated = false;

    const statsObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !countersAnimated) {
            countersAnimated = true;
            statNumbers.forEach(num => {
                const target = parseInt(num.getAttribute('data-target'));
                const duration = 2000; // 2 seconds
                const stepTime = Math.abs(Math.floor(duration / target));
                let current = 0;
                
                // Slow down step time if it's too fast, speed up if it's too slow
                const increment = target > 100 ? Math.ceil(target / 100) : 1;
                
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        num.textContent = target;
                        clearInterval(timer);
                    } else {
                        num.textContent = current;
                    }
                }, Math.max(stepTime, 15));
            });
        }
    }, { threshold: 0.3 });

    const statsGrid = document.querySelector('.stats-grid');
    if (statsGrid) {
        statsObserver.observe(statsGrid);
    }

    // 6. GALLERY FILTER FUNCTIONALITY
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                if (filterValue === 'all' || item.classList.contains(filterValue)) {
                    item.style.display = 'block';
                    // Re-trigger visual scale animation
                    item.style.animation = 'none';
                    item.offsetHeight; // Trigger reflow
                    item.style.animation = 'fadeInGalleryItem 0.5s ease forwards';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // 7. LIGHTBOX IMAGE PREVIEW MODAL
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');

    if (lightbox && lightboxImg) {
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const imgSrc = item.getAttribute('data-src');
                const imgAlt = item.querySelector('img').getAttribute('alt');
                lightboxImg.setAttribute('src', imgSrc);
                lightboxImg.setAttribute('alt', imgAlt);
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden'; // Stop background scroll
            });
        });

        // Close lightbox functions
        const closeLightbox = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto'; // Re-enable scroll
            setTimeout(() => { lightboxImg.setAttribute('src', ''); }, 300); // Clear source
        };

        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        // Close with escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                closeLightbox();
            }
        });
    }

    // 8. CUSTOMER TESTIMONIALS SLIDER
    const testimonials = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.slider-dots .dot');
    const btnPrev = document.getElementById('sliderPrev');
    const btnNext = document.getElementById('sliderNext');
    let currentSlide = 0;
    let autoSlideInterval;

    if (testimonials.length > 0) {
        function showTestimonial(index) {
            testimonials.forEach(card => card.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));

            testimonials[index].classList.add('active');
            dots[index].classList.add('active');
            currentSlide = index;
        }

        function nextSlide() {
            let next = currentSlide + 1;
            if (next >= testimonials.length) next = 0;
            showTestimonial(next);
        }

        function prevSlide() {
            let prev = currentSlide - 1;
            if (prev < 0) prev = testimonials.length - 1;
            showTestimonial(prev);
        }

        // Click actions
        if (btnNext) btnNext.addEventListener('click', () => {
            nextSlide();
            resetAutoSlide();
        });

        if (btnPrev) btnPrev.addEventListener('click', () => {
            prevSlide();
            resetAutoSlide();
        });

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const targetSlide = parseInt(dot.getAttribute('data-slide'));
                showTestimonial(targetSlide);
                resetAutoSlide();
            });
        });

        // Auto sliding timer setup
        function startAutoSlide() {
            autoSlideInterval = setInterval(nextSlide, 5000); // Next slide every 5 seconds
        }

        function resetAutoSlide() {
            clearInterval(autoSlideInterval);
            startAutoSlide();
        }

        startAutoSlide();

        // Pause auto-sliding on hover
        const sliderWrapper = document.querySelector('.testimonials-slider-wrapper');
        if (sliderWrapper) {
            sliderWrapper.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
            sliderWrapper.addEventListener('mouseleave', startAutoSlide);
        }
    }

    // 9. FAQ ACCORDION TRANSITIONS
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const isActive = item.classList.contains('active');
            const content = item.querySelector('.accordion-content');

            // Close all other accordion items
            document.querySelectorAll('.accordion-item').forEach(otherItem => {
                otherItem.classList.remove('active');
                otherItem.querySelector('.accordion-content').style.maxHeight = null;
            });

            if (!isActive) {
                item.classList.add('active');
                // Calculate dynamic height to allow clean CSS transition
                content.style.maxHeight = content.scrollHeight + 'px';
            }
        });
    });

    // 10. SCROLL TO TOP BUTTON TRIGGER
    const scrollToTopBtn = document.getElementById('scrollToTop');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.remove('show');
        }
    });

    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // 11. PREMIUM CONTACT FORM VALIDATION & FICTIVE HANDLERS
    const contactForm = document.getElementById('contactForm');
    const btnRequestQuote = document.getElementById('btnRequestQuote');
    const btnBookVisit = document.getElementById('btnBookVisit');
    const toast = document.getElementById('formToast');
    const toastTitle = document.getElementById('toastTitle');
    const toastBody = document.getElementById('toastBody');
    const toastIcon = document.getElementById('toastIcon');

    // Fields
    const formName = document.getElementById('formName');
    const formPhone = document.getElementById('formPhone');
    const formEmail = document.getElementById('formEmail');
    const formService = document.getElementById('formService');
    const formMessage = document.getElementById('formMessage');

    if (contactForm) {
        // Validate single group helper
        function setError(field, errorId) {
            const parent = field.parentElement;
            parent.classList.add('error');
            return false;
        }

        function clearErrors() {
            document.querySelectorAll('.form-group').forEach(group => {
                group.classList.remove('error');
            });
        }

        function validateForm() {
            clearErrors();
            let isValid = true;

            // Name checks
            if (!formName.value.trim()) {
                setError(formName);
                isValid = false;
            }

            // Phone checks (Allow optional + prefix, spaces, and min 8 digits)
            const phoneRegex = /^\+?[0-9\s-]{8,15}$/;
            if (!phoneRegex.test(formPhone.value.trim())) {
                setError(formPhone);
                isValid = false;
            }

            // Email checks (Optional, but if filled must be valid)
            if (formEmail.value.trim()) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(formEmail.value.trim())) {
                    setError(formEmail);
                    isValid = false;
                }
            }

            // Service select checks
            if (!formService.value) {
                setError(formService);
                isValid = false;
            }

            // Message checks
            if (!formMessage.value.trim() || formMessage.value.trim().length < 5) {
                setError(formMessage);
                isValid = false;
            }

            return isValid;
        }

        // Show toast notification utility
        function showToast(title, message, isError = false) {
            toastTitle.textContent = title;
            toastBody.textContent = message;
            
            if (isError) {
                toast.classList.add('error-toast');
                toastIcon.className = "fa-solid fa-circle-xmark";
            } else {
                toast.classList.remove('error-toast');
                toastIcon.className = "fa-solid fa-circle-check";
            }

            toast.classList.add('show');
            
            setTimeout(() => {
                toast.classList.remove('show');
            }, 4000);
        }

        // Handle button submit clicks
        let submitActionType = "Quote Request";

        btnRequestQuote.addEventListener('click', () => {
            submitActionType = "Quote Request";
        });

        btnBookVisit.addEventListener('click', () => {
            submitActionType = "Site Visit Booking";
            document.getElementById('_subject').value = 'Site Visit Booking – Modern Home Builders';
            contactForm.dispatchEvent(new Event('submit'));
        });

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!validateForm()) {
                showToast("Submission Error", "Please correct the highlighted fields in red before submitting.", true);
                return;
            }

            // Populate hidden _replyto with submitter email (if given)
            const replyToField = document.getElementById('_replyto');
            if (replyToField && formEmail.value.trim()) {
                replyToField.value = formEmail.value.trim();
            }

            // Update subject line dynamically
            const subjectField = document.getElementById('_subject');
            if (subjectField && submitActionType === "Quote Request") {
                subjectField.value = `Quote Request: ${formService.value} – Modern Home Builders`;
            }

            // Show loading state on active button
            const activeBtn = submitActionType === "Quote Request" ? btnRequestQuote : btnBookVisit;
            const originalHtml = activeBtn.innerHTML;
            activeBtn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Sending...`;
            activeBtn.disabled = true;

            try {
                // POST to Formspree — delivers to modernhomeofficial4@gmail.com
                const formData = new FormData(contactForm);
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                activeBtn.innerHTML = originalHtml;
                activeBtn.disabled = false;

                if (response.ok) {
                    if (submitActionType === "Quote Request") {
                        showToast(
                            "Quote Request Sent! ✓",
                            `Hi ${formName.value}, your request for ${formService.value} has been sent. We will contact you shortly.`
                        );
                    } else {
                        showToast(
                            "Site Visit Booked! ✓",
                            `Hi ${formName.value}, your site visit request is received. Shahin will call you to confirm.`
                        );
                    }
                    contactForm.reset();
                    clearErrors();
                    if (subjectField) subjectField.value = 'New Enquiry – Modern Home Builders';
                } else {
                    const data = await response.json();
                    const errMsg = data.errors ? data.errors.map(err => err.message).join(', ') : 'Submission failed. Please try again.';
                    showToast("Send Failed", errMsg, true);
                }
            } catch (err) {
                activeBtn.innerHTML = originalHtml;
                activeBtn.disabled = false;
                showToast("Network Error", "Could not send message. Please call or WhatsApp us directly.", true);
            }
        });
    }

    // 12. VIEW DETAILS BUTTONS LINKING TO FORM SELECTS
    const detailsButtons = document.querySelectorAll('.view-details-trigger');
    detailsButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const project = btn.getAttribute('data-project');
            
            // Auto populate form select and text area based on clicked project
            if (formService && formMessage) {
                formService.value = "Project Consultation";
                formMessage.value = `I am interested in knowing more details about the project: "${project}". Please send design specifications and costing.`;
            }
            
            // Scroll down to contact form smoothly
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // 13. LEGAL MODAL FOR PRIVACY POLICY & TERMS
    const legalModal = document.getElementById('legalModal');
    const legalModalClose = document.getElementById('legalModalClose');
    const legalModalBody = document.getElementById('legalModalBody');
    const privacyLink = document.getElementById('privacyLink');
    const termsLink = document.getElementById('termsLink');

    const privacyContent = `
        <h2>Privacy Policy</h2>
        <p>Last updated: August 1, 2026</p>
        <p>At Modern Home Builders, accessible from Olavakkode, Palakkad, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by Modern Home Builders and how we use it.</p>
        
        <h3>Information We Collect</h3>
        <p>If you contact us directly, we may receive additional information about you such as your name, email address, phone number, the contents of the message and/or attachments you may send us, and any other information you may choose to provide.</p>
        <p>When you register for a Consultation or request pricing estimates on our website, we ask for your contact information, including items such as name, email address, and telephone number.</p>
        
        <h3>How We Use Your Information</h3>
        <p>We use the information we collect in various ways, including to:</p>
        <ul>
            <li>Provide, operate, and maintain our website services</li>
            <li>Improve, personalize, and expand our website design</li>
            <li>Understand and analyze how you use our website</li>
            <li>Develop new construction projects, services, features, and functionality</li>
            <li>Communicate with you, either directly or through one of our directors, to provide you with updates and other information relating to the website, and for marketing and promotional purposes</li>
            <li>Send you emails or contact you via call/WhatsApp to arrange site visits</li>
            <li>Find and prevent fraudulent transactions</li>
        </ul>
        
        <h3>Cookies</h3>
        <p>Like any other website, Modern Home Builders uses 'cookies'. These cookies are used to store information including visitors' preferences, and the pages on the website that the visitor accessed or visited. The information is used to optimize the users' experience by customizing our web page content based on visitors' browser type and/or other information.</p>
    `;

    const termsContent = `
        <h2>Terms & Conditions</h2>
        <p>Last updated: August 1, 2026</p>
        <p>Welcome to Modern Home Builders!</p>
        <p>These terms and conditions outline the rules and regulations for the use of Modern Home Builders' Website, located at Olavakkode, Palakkad, Kerala.</p>
        <p>By accessing this website we assume you accept these terms and conditions. Do not continue to use Modern Home Builders if you do not agree to take all of the terms and conditions stated on this page.</p>
        
        <h3>License & Intellectual Property Rights</h3>
        <p>Unless otherwise stated, Modern Home Builders and/or its licensors own the intellectual property rights for all material on Modern Home Builders. All intellectual property rights are reserved. You may access this from Modern Home Builders for your own personal use subjected to restrictions set in these terms and conditions.</p>
        <p>You must not:</p>
        <ul>
            <li>Republish material (renderings, photographs, plans) from Modern Home Builders</li>
            <li>Sell, rent or sub-license material from Modern Home Builders</li>
            <li>Reproduce, duplicate or copy material from Modern Home Builders</li>
            <li>Redistribute content from Modern Home Builders</li>
        </ul>
        
        <h3>Estimations & Consultation Disclaimer</h3>
        <p>Estimates and pricing rates shown on this website or calculated via the request forms are initial consultations only. Final pricing structures are determined solely by signed, legal, physical contract agreements between Modern Home Builders and the client, based on verified structural drawings, specific local site soil conditions, and municipal permits.</p>
        <p>All listings for plots or lands are subject to final document checking and availability.</p>
    `;

    if (legalModal && legalModalBody && legalModalClose) {
        const openLegalModal = (content) => {
            legalModalBody.innerHTML = content;
            legalModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Stop background scroll
        };

        const closeLegalModal = () => {
            legalModal.classList.remove('active');
            document.body.style.overflow = 'auto'; // Re-enable scroll
        };

        if (privacyLink) {
            privacyLink.addEventListener('click', (e) => {
                e.preventDefault();
                openLegalModal(privacyContent);
            });
        }

        if (termsLink) {
            termsLink.addEventListener('click', (e) => {
                e.preventDefault();
                openLegalModal(termsContent);
            });
        }

        legalModalClose.addEventListener('click', closeLegalModal);
        legalModal.addEventListener('click', (e) => {
            if (e.target === legalModal) {
                closeLegalModal();
            }
        });
    }

});
