'use strict';

const LoveSite = (() => {
    const initSmoothAnchors = () => {
        document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach((link) => {
            link.addEventListener('click', (event) => {
                const target = document.querySelector(link.getAttribute('href'));
                if (!target) return;

                event.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    };

    const initSliders = () => {
        document.querySelectorAll('.sliderphoto').forEach((slider) => {
            if (slider.dataset.initialized === 'true') return;

            const slides = Array.from(slider.querySelectorAll(':scope > img'));
            if (slides.length === 0) return;

            const track = document.createElement('div');
            track.className = 'slider-track';

            slides.forEach((slide) => {
                const slideWrapper = document.createElement('div');
                slideWrapper.className = 'slider-slide';
                slideWrapper.appendChild(slide);
                track.appendChild(slideWrapper);
            });

            slider.replaceChildren(track);

            const dots = document.createElement('div');
            dots.className = 'slider-dots';
            dots.setAttribute('aria-label', 'Выбор изображения');

            const dotButtons = slides.map((_, index) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'slider-dot';
                dot.setAttribute('aria-label', `Изображение ${index + 1}`);
                dot.addEventListener('click', () => moveTo(index));
                dots.appendChild(dot);
                return dot;
            });

            slider.append(dots);

            const fitSliderToPhotos = () => {
                const readyImages = slides.filter((image) => image.naturalWidth && image.naturalHeight);
                if (readyImages.length === 0) return;

                const height = slider.clientHeight;
                const widestWidth = readyImages.reduce((widest, image) => {
                    return Math.max(widest, height * (image.naturalWidth / image.naturalHeight));
                }, 0);

                const block = slider.parentElement;
                const blockStyles = block ? getComputedStyle(block) : null;
                const horizontalPadding = blockStyles
                    ? parseFloat(blockStyles.paddingLeft) + parseFloat(blockStyles.paddingRight)
                    : 0;
                const availableWidth = block
                    ? Math.max(100, block.clientWidth - horizontalPadding - 440 - 40)
                    : widestWidth;
                slider.style.width = `${Math.min(widestWidth, availableWidth)}px`;
            };

            let currentIndex = 0;
            const showSlide = (index) => {
                currentIndex = (index + slides.length) % slides.length;
                track.style.transform = `translateX(-${currentIndex * 100}%)`;
                dotButtons.forEach((dot, dotIndex) => {
                    const active = dotIndex === currentIndex;
                    dot.classList.toggle('active', active);
                    dot.setAttribute('aria-current', active ? 'true' : 'false');
                });
            };

            let autoSlideTimer;
            let isHovered = false;
            const startAutoSlide = () => {
                window.clearInterval(autoSlideTimer);
                if (isHovered) return;
                autoSlideTimer = window.setInterval(() => showSlide(currentIndex + 1), 3000);
            };

            const moveTo = (index) => {
                showSlide(index);
                startAutoSlide();
            };

            slider.addEventListener('click', (event) => {
                if (event.target.closest('.slider-dots')) return;

                const clickedImage = event.target.closest('.slider-slide img');
                if (!clickedImage) return;

                const bounds = clickedImage.getBoundingClientRect();
                const relativeX = event.clientX - bounds.left;
                if (relativeX < bounds.width * 0.25) {
                    moveTo(currentIndex - 1);
                } else if (relativeX > bounds.width * 0.75) {
                    moveTo(currentIndex + 1);
                }
            });
            slider.addEventListener('mouseenter', () => {
                isHovered = true;
                window.clearInterval(autoSlideTimer);
            });
            slider.addEventListener('mouseleave', () => {
                isHovered = false;
                startAutoSlide();
            });
            showSlide(0);
            startAutoSlide();
            if (slides.every((image) => image.complete)) {
                fitSliderToPhotos();
            } else {
                Promise.all(slides.map((image) => image.complete
                    ? Promise.resolve()
                    : new Promise((resolve) => image.addEventListener('load', resolve, { once: true })))).then(fitSliderToPhotos);
            }
            window.addEventListener('resize', fitSliderToPhotos);
            slider.dataset.initialized = 'true';
        });
    };

    const initSimpleSliders = () => {
        document.querySelectorAll('.meslider, .alenkaslider').forEach((slider) => {
            if (slider.dataset.initialized === 'true') return;

            const photos = Array.from(slider.querySelectorAll('img'));
            if (photos.length === 0) return;

            let currentIndex = 0;
            const showPhoto = (index) => {
                currentIndex = (index + photos.length) % photos.length;
                photos.forEach((photo, photoIndex) => {
                    photo.classList.toggle('active', photoIndex === currentIndex);
                });
            };

            let timer = null;
            const stopTimer = () => {
                window.clearInterval(timer);
                timer = null;
            };
            const startTimer = () => {
                if (timer) return;
                timer = window.setInterval(() => showPhoto(currentIndex + 1), 6000);
            };

            showPhoto(0);
            const visibilityObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) startTimer();
                    else stopTimer();
                });
            }, { threshold: 0.1 });
            visibilityObserver.observe(slider);
            slider.dataset.initialized = 'true';
        });
    };

    const initFutureDatesSlider = () => {
        document.querySelectorAll('.futuredates-slider').forEach((slider) => {
            if (slider.dataset.initialized === 'true') return;

            const slides = Array.from(slider.querySelectorAll(':scope > .date2'));
            if (slides.length === 0) return;

            const track = document.createElement('div');
            track.className = 'futuredates-slider-track';

            slides.forEach((slide) => {
                const slideWrapper = document.createElement('div');
                slideWrapper.className = 'futuredates-slider-slide';
                slideWrapper.appendChild(slide);
                track.appendChild(slideWrapper);
            });

            const dots = document.createElement('div');
            dots.className = 'futuredates-slider-dots';

            let currentIndex = 0;
            let timer = null;
            const showSlide = (index) => {
                currentIndex = (index + slides.length) % slides.length;
                track.style.transform = `translateX(-${currentIndex * 100}%)`;
                track.style.backfaceVisibility = 'hidden';
                dots.querySelectorAll('button').forEach((dot, dotIndex) => {
                    dot.classList.toggle('active', dotIndex === currentIndex);
                });
            };
            const startTimer = () => {
                window.clearInterval(timer);
                timer = window.setInterval(() => showSlide(currentIndex + 1), 5000);
            };

            slides.forEach((_, index) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.setAttribute('aria-label', `Событие ${index + 1}`);
                dot.addEventListener('click', () => {
                    showSlide(index);
                    startTimer();
                });
                dots.appendChild(dot);
            });

            slider.replaceChildren(track, dots);
            showSlide(0);
            startTimer();

            slider.addEventListener('click', (event) => {
                if (event.target.closest('.futuredates-slider-dots')) return;

                const bounds = slider.getBoundingClientRect();
                const relativeX = event.clientX - bounds.left;
                if (relativeX < bounds.width * 0.25) {
                    showSlide(currentIndex - 1);
                    startTimer();
                } else if (relativeX > bounds.width * 0.75) {
                    showSlide(currentIndex + 1);
                    startTimer();
                }
            });
            slider.dataset.initialized = 'true';
        });
    };

    const initLightbox = () => {
        if (document.querySelector('.lightbox')) return;

        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-hidden', 'true');

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'lightbox-close';
        closeButton.setAttribute('aria-label', 'Закрыть');

        const image = document.createElement('img');
        image.className = 'lightbox-image';
        lightbox.append(closeButton, image);
        document.body.appendChild(lightbox);

        const closeLightbox = () => {
            lightbox.classList.remove('active');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('lightbox-open');
        };

        const openLightbox = (sourceImage) => {
            image.src = sourceImage.currentSrc || sourceImage.src;
            image.alt = sourceImage.alt || '';
            lightbox.classList.add('active');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('lightbox-open');
            closeButton.focus();
        };

        closeButton.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (event) => {
            if (event.target !== image && event.target !== closeButton) closeLightbox();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeLightbox();
        });

        document.querySelectorAll('img').forEach((photo) => {
            if (photo.classList.contains('lightbox-image')) return;
            photo.classList.add('photo-clickable');
            photo.setAttribute('tabindex', '0');
            photo.setAttribute('role', 'button');
            photo.setAttribute('aria-label', 'Открыть фотографию полноэкранно');
            photo.addEventListener('click', (event) => {
                const slider = photo.closest('.sliderphoto, .futuredates-slider');
                if (slider) {
                    const bounds = photo.getBoundingClientRect();
                    const relativeX = event.clientX - bounds.left;
                    if (slider.classList.contains('sliderphoto')) {
                        if (relativeX < bounds.width * 0.25 || relativeX > bounds.width * 0.75) return;
                    } else {
                        const sliderBounds = slider.getBoundingClientRect();
                        const sliderRelativeX = event.clientX - sliderBounds.left;
                        if (sliderRelativeX < sliderBounds.width * 0.25 || sliderRelativeX > sliderBounds.width * 0.75) return;
                    }
                }
                openLightbox(photo);
            });
            photo.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openLightbox(photo);
                }
            });
        });
    };

    const initCardFullscreen = (selector, overlayClass, closeClass, fullscreenClass, bodyClass, cardName) => {
        if (document.querySelector(`.${overlayClass}`)) return;

        const card = document.querySelector(selector);
        if (!card) return;

        const overlay = document.createElement('div');
        overlay.className = overlayClass;
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-hidden', 'true');

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = closeClass;
        closeButton.setAttribute('aria-label', 'Закрыть карточку');

        const closeCard = () => {
            overlay.classList.remove('active');
            overlay.setAttribute('aria-hidden', 'true');
            document.body.classList.remove(bodyClass);
            card.focus({ preventScroll: true });
        };

        const openCard = () => {
            const existingCard = overlay.querySelector(`.${fullscreenClass}`);
            if (existingCard) existingCard.remove();

            const fullscreenCard = card.cloneNode(true);
            fullscreenCard.classList.add(fullscreenClass);
            fullscreenCard.removeAttribute('id');
            fullscreenCard.removeAttribute('tabindex');
            fullscreenCard.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
            fullscreenCard.querySelectorAll('button, a, input, textarea, select').forEach((element) => {
                element.setAttribute('tabindex', '-1');
                element.setAttribute('aria-hidden', 'true');
            });

            overlay.append(fullscreenCard, closeButton);
            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');
            document.body.classList.add(bodyClass);
            closeButton.focus();
        };

        closeButton.addEventListener('click', closeCard);
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) closeCard();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && overlay.classList.contains('active')) closeCard();
        });

        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'group');
        card.setAttribute('aria-label', `Карточка ${cardName}. Нажмите на свободное место, чтобы открыть полноэкранно.`);
        card.addEventListener('click', (event) => {
            if (event.target.closest('button, a, input, textarea, select, [role="button"]')) return;
            openCard();
        });
        card.addEventListener('keydown', (event) => {
            if (event.target !== card) return;
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openCard();
            }
        });

        document.body.appendChild(overlay);
    };

    const initKiruhaFullscreen = () => {
        initCardFullscreen('.kiruha', 'kiruha-card-overlay', 'kiruha-card-close', 'kiruha-fullscreen-card', 'kiruha-card-open', 'Кирюхи');
    };

    const initAlenaFullscreen = () => {
        initCardFullscreen('.alena', 'alena-card-overlay', 'alena-card-close', 'alena-fullscreen-card', 'alena-card-open', 'Алёнки');
    };

    const initTrackButtons = () => {
        let activeAudio = null;
        let activeButton = null;
        const timeLabel = document.querySelector('.top-player-time');
        const seek = document.querySelector('.top-player-seek');
        const volume = document.querySelector('.top-player-volume');
        const topPlayer = document.querySelector('.top-player');

        const formatTime = (seconds) => {
            if (!Number.isFinite(seconds)) return '0:00';
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = Math.floor(seconds % 60);
            return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
        };

        const updatePlayer = (audio) => {
            const duration = audio.duration || 0;
            timeLabel.textContent = `${formatTime(audio.currentTime)} / ${formatTime(duration)}`;
            seek.disabled = !Number.isFinite(duration) || duration <= 0;
            seek.value = duration ? String((audio.currentTime / duration) * 100) : '0';
        };

        seek.addEventListener('input', () => {
            if (!activeAudio || !Number.isFinite(activeAudio.duration)) return;
            activeAudio.currentTime = (Number(seek.value) / 100) * activeAudio.duration;
        });

        volume.addEventListener('input', () => {
            if (activeAudio) activeAudio.volume = Number(volume.value);
        });

        document.querySelectorAll('.track-button').forEach((button) => {
            const audio = new Audio(button.dataset.track);
            audio.preload = 'metadata';
            audio.volume = Number(volume.value);

            const bindPlayerEvents = () => {
                audio.addEventListener('loadedmetadata', () => updatePlayer(audio));
                audio.addEventListener('durationchange', () => updatePlayer(audio));
                audio.addEventListener('timeupdate', () => {
                    if (activeAudio === audio) updatePlayer(audio);
                });
            };
            bindPlayerEvents();

            button.addEventListener('click', () => {
                if (!audio.paused) {
                    audio.pause();
                    audio.currentTime = 0;
                    updatePlayer(audio);
                    topPlayer.classList.remove('active');
                    button.classList.remove('playing');
                    button.setAttribute('aria-label', 'Запустить трек');
                    return;
                }

                if (activeAudio && activeAudio !== audio) {
                    activeAudio.pause();
                    topPlayer.classList.remove('active');
                    if (activeButton) {
                        activeButton.classList.remove('playing');
                        activeButton.setAttribute('aria-label', 'Запустить трек');
                    }
                }
                audio.volume = Number(volume.value);
                audio.play().then(() => {
                    activeAudio = audio;
                    activeButton = button;
                    topPlayer.classList.add('active');
                    updatePlayer(audio);
                    button.classList.add('playing');
                    button.setAttribute('aria-label', 'Приостановить трек');
                }).catch(() => {
                    button.classList.remove('playing');
                });
            });

            audio.addEventListener('ended', () => {
                topPlayer.classList.remove('active');
                button.classList.remove('playing');
                button.setAttribute('aria-label', 'Запустить трек');
            });
        });
    };

    const initTogetherTimer = () => {
        const timer = document.querySelector('.dneyvmeste');
        if (!timer) return;

        const timerValue = document.createElement('span');
        timerValue.className = 'dneyvmeste-value';
        const tooltip = timer.querySelector('.dneyvmeste-tooltip');
        timer.replaceChildren(timerValue);
        if (tooltip) timer.appendChild(tooltip);

        const startDate = new Date(2026, 8, 30, 11, 2, 0);
        const pad = (value) => String(value).padStart(2, '0');

        const updateTimer = () => {
            const elapsedMilliseconds = Math.max(0, Date.now() - startDate.getTime());
            const totalSeconds = Math.floor(elapsedMilliseconds / 1000);
            const days = Math.floor(totalSeconds / 86400);
            const hours = Math.floor((totalSeconds % 86400) / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            timerValue.textContent = `${days} дн. ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
        };

        updateTimer();
        window.setInterval(updateTimer, 1000);
    };

    const initPhotoHoverShift = () => {
        document.querySelectorAll('#photos img').forEach((photo) => {
            if (photo.closest('.sliderphoto')) return;

            if (photo.closest('.photomain')) {
                const randomizeMainPhoto = () => {
                    const direction = Math.random() < 0.5 ? -1 : 1;
                    photo.style.setProperty('--photo-hover-x', `${direction * 22}px`);
                    photo.style.setProperty('--photo-hover-rotate', `${direction * 5}deg`);
                };
                randomizeMainPhoto();
                photo.addEventListener('mouseenter', randomizeMainPhoto);
                return;
            }

            const block = photo.closest('.photoblock1, .photoblock2, .photoblock3');
            if (block && block.querySelector('.textphotoleft')) {
                photo.style.setProperty('--photo-hover-x', '-15px');
                photo.style.setProperty('--photo-hover-rotate', '-5deg');
                return;
            }
            if (block && block.querySelector('.textphotoright')) {
                photo.style.setProperty('--photo-hover-x', '15px');
                photo.style.setProperty('--photo-hover-rotate', '5deg');
                return;
            }

            const direction = Math.random() < 0.5 ? -1 : 1;
            const distance = 12 + Math.random() * 5;
            const rotation = 3.5 + Math.random() * 1.5;
            photo.style.setProperty('--photo-hover-x', `${direction * distance}px`);
            photo.style.setProperty('--photo-hover-rotate', `${direction * rotation}deg`);
        });
    };

    const initVersionEditors = () => {
        document.querySelectorAll('.version-save').forEach((button) => {
            const editor = document.getElementById(button.dataset.editor);
            if (!editor) return;

            const storageKey = `love-site-${editor.id}`;
            editor.value = localStorage.getItem(storageKey) || '';

            button.addEventListener('click', () => {
                localStorage.setItem(storageKey, editor.value);
                const previousText = button.textContent;
                button.textContent = 'Сохранено';
                window.setTimeout(() => {
                    button.textContent = previousText;
                }, 1500);
            });
        });
    };

    const initFilmRating = () => {
        const rating = document.querySelector('.ocenka');
        if (!rating) return;

        const ratingNumber = document.querySelector('.ocenka-number');
        const stars = Array.from(rating.querySelectorAll('.ocenka-krug'));

        const updateRating = (value) => {
            stars.forEach((star) => {
                const starValue = Number(star.querySelector('input').value);
                star.classList.toggle('active', starValue <= value);
            });
            if (ratingNumber) {
                ratingNumber.textContent = value;
                if (value <= 1) {
                    ratingNumber.style.animation = 'none';
                    ratingNumber.style.textShadow = 'none';
                    ratingNumber.style.setProperty('--shake-distance', '0px');
                    ratingNumber.style.setProperty('--glow-strength', '0px');
                    ratingNumber.style.setProperty('--glow-large', '0px');
                    return;
                }

                ratingNumber.style.animation = '';
                ratingNumber.style.textShadow = '';
                const shakeDistance = (0.15 + (value - 1) * 0.32).toFixed(2);
                const glowStrength = (3 + (value - 1) * 2.5).toFixed(0);
                ratingNumber.style.setProperty('--shake-distance', `${shakeDistance}px`);
                ratingNumber.style.setProperty('--shake-up', `${(-Number(shakeDistance) * 0.5).toFixed(2)}px`);
                ratingNumber.style.setProperty('--shake-down', `${shakeDistance}px`);
                ratingNumber.style.setProperty('--shake-side', `${(-Number(shakeDistance)).toFixed(2)}px`);
                ratingNumber.style.setProperty('--shake-small', `${(Number(shakeDistance) * 0.5).toFixed(2)}px`);
                ratingNumber.style.setProperty('--shake-reverse-small', `${(-Number(shakeDistance)).toFixed(2)}px`);
                ratingNumber.style.setProperty('--glow-strength', `${glowStrength}px`);
                ratingNumber.style.setProperty('--glow-large', `${Number(glowStrength) * 2}px`);
            }
        };

        stars.forEach((star) => {
            const input = star.querySelector('input');
            input.addEventListener('change', (event) => {
                updateRating(Number(event.target.value));
            });
        });

        const initialInput = rating.querySelector('input:checked');
        updateRating(initialInput ? Number(initialInput.value) : 1);
    };

    const initMnenieResize = () => {
        const textarea = document.querySelector('.mnenie');
        const block = document.querySelector('.mnenie-block');
        if (!textarea || !block) return;

        block.style.width = '100%';
    };

    const initPosterUpload = () => {
        document.querySelectorAll('.poster-upload').forEach((upload) => {
            if (upload.dataset.initialized === 'true') return;

            const input = upload.querySelector('.photo-upload-input');
            const preview = upload.querySelector('.poster-preview');
            const status = upload.querySelector('.poster-status');
            if (!input || !preview || !status) return;

            const showFile = (file) => {
                if (!file || !file.type.startsWith('image/')) {
                    status.textContent = 'Выберите или вставьте изображение';
                    return;
                }

                const reader = new FileReader();
                reader.onload = () => {
                    preview.src = reader.result;
                    preview.dataset.posterSrc = reader.result;
                    preview.style.display = 'block';
                    status.textContent = file.name || 'Изображение вставлено';
                };
                reader.readAsDataURL(file);
            };

            input.addEventListener('change', () => showFile(input.files[0]));
            upload.addEventListener('paste', (event) => {
                const image = Array.from(event.clipboardData?.items || []).find((item) => item.type.startsWith('image/'));
                if (!image) return;

                event.preventDefault();
                const file = image.getAsFile();
                if (!file) return;

                const transfer = new DataTransfer();
                transfer.items.add(file);
                input.files = transfer.files;
                showFile(file);
            });
            upload.dataset.initialized = 'true';
        });
    };

    const initFilmCards = () => {
        const sendButton = document.querySelector('.send');
        const resetButton = document.querySelector('.reset');
        const cardsList = document.querySelector('.film-cards-list');
        const nameInput = document.querySelector('.name');
        const opinionInput = document.querySelector('.mnenie');
        const posterPreview = document.querySelector('.poster-preview');
        if (!sendButton || !cardsList || !nameInput || !opinionInput) return;

        const storageKey = 'love-site-film-cards';
        let cards = [];
        try { cards = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch (_) { cards = []; }
        let editingId = null;

        let overlay = document.querySelector('.film-card-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'film-card-overlay';
            overlay.innerHTML = '<button class="film-card-fullscreen-close" type="button" aria-label="Закрыть">×</button>';
            document.body.appendChild(overlay);
        }

        const closeOverlay = () => {
            overlay.classList.remove('active');
            document.body.classList.remove('film-card-open');
            overlay.querySelectorAll('.film-card-fullscreen').forEach((card) => card.remove());
        };

        const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[character]);

        overlay.querySelector('.film-card-fullscreen-close').addEventListener('click', closeOverlay);
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) closeOverlay();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && overlay.classList.contains('active')) closeOverlay();
        });

        const saveCards = () => {
            try { localStorage.setItem(storageKey, JSON.stringify(cards)); }
            catch (_) { alert('Изображение слишком большое для локального сохранения.'); }
        };

        const openCard = (item) => {
            overlay.querySelectorAll('.film-card-fullscreen').forEach((card) => card.remove());
            const fullscreen = document.createElement('article');
            fullscreen.className = 'film-card-fullscreen';
            fullscreen.innerHTML = `
                ${item.poster ? `<img src="${item.poster}" alt="${escapeHtml(item.name)}">` : ''}
                <div>
                    <h2>${escapeHtml(item.name)}</h2>
                    <p><strong>Оценка:</strong> ${item.rating}</p>
                    <p>${escapeHtml(item.opinion || 'Мнение не указано')}</p>
                </div>`;
            overlay.appendChild(fullscreen);
            overlay.classList.add('active');
            document.body.classList.add('film-card-open');
        };

        const resetForm = () => {
            nameInput.value = '';
            opinionInput.value = '';
            document.querySelectorAll('.ocenka input').forEach((input, index) => { input.checked = index === 0; });
            document.querySelectorAll('.ocenka-krug').forEach((star, index) => {
                star.classList.toggle('active', index === 0);
            });
            const ratingNumber = document.querySelector('.ocenka-number');
            if (ratingNumber) {
                ratingNumber.textContent = '1';
                ratingNumber.style.animation = 'none';
                ratingNumber.style.textShadow = 'none';
            }
            posterPreview.removeAttribute('src');
            posterPreview.removeAttribute('data-poster-src');
            posterPreview.style.display = 'none';
            const fileInput = document.querySelector('.photo-upload-input');
            if (fileInput) fileInput.value = '';
            editingId = null;
            sendButton.value = 'Отправить';
        };

        const renderCards = () => {
            cardsList.replaceChildren();
            cards.forEach((item) => {
                const card = document.createElement('article');
                card.className = 'film-card';
                card.tabIndex = 0;
                card.innerHTML = `
                    ${item.poster ? `<img src="${item.poster}" alt="${escapeHtml(item.name)}">` : '<div style="height:170px;background:#777"></div>'}
                    <button class="film-card-menu-button" type="button" aria-label="Действия">⋮</button>
                    <div class="film-card-menu">
                        <button type="button" data-action="edit">Изменить</button>
                        <button type="button" data-action="delete">Удалить</button>
                    </div>
                    <div class="film-card-body">
                        <h3 class="film-card-name">${escapeHtml(item.name)}</h3>
                        <div>Оценка: ${item.rating}</div>
                    </div>`;

                card.addEventListener('click', (event) => {
                    if (!event.target.closest('.film-card-menu-button, .film-card-menu')) openCard(item);
                });
                const menuButton = card.querySelector('.film-card-menu-button');
                const menu = card.querySelector('.film-card-menu');
                menuButton.addEventListener('click', (event) => {
                    event.stopPropagation();
                    document.querySelectorAll('.film-card-menu.open').forEach((openMenu) => {
                        if (openMenu !== menu) openMenu.classList.remove('open');
                    });
                    menu.classList.toggle('open');
                });
                menu.addEventListener('click', (event) => {
                    event.stopPropagation();
                    if (event.target.dataset.action === 'delete') {
                        cards = cards.filter((cardItem) => cardItem.id !== item.id);
                        saveCards();
                        renderCards();
                    }
                    if (event.target.dataset.action === 'edit') {
                        editingId = item.id;
                        nameInput.value = item.name;
                        opinionInput.value = item.opinion;
                        const radio = document.querySelector(`.ocenka input[value="${item.rating}"]`);
                        if (radio) radio.checked = true;
                        const ratingNumber = document.querySelector('.ocenka-number');
                        if (ratingNumber) ratingNumber.textContent = item.rating;
                        posterPreview.removeAttribute('src');
                        posterPreview.removeAttribute('data-poster-src');
                        posterPreview.style.display = 'none';
                        if (item.poster) {
                            posterPreview.src = item.poster;
                            posterPreview.dataset.posterSrc = item.poster;
                            posterPreview.style.display = 'block';
                        }
                        sendButton.value = 'Сохранить';
                        document.querySelector('.ocenkafilms').scrollIntoView({ behavior: 'smooth', block: 'start' });
                        nameInput.focus();
                    }
                });
                cardsList.appendChild(card);
            });
        };

        sendButton.addEventListener('click', () => {
            const name = nameInput.value.trim();
            if (!name) {
                nameInput.focus();
                return;
            }
            const opinion = opinionInput.value.trim();
            const ratingInput = document.querySelector('.ocenka input:checked');
            const rating = ratingInput ? ratingInput.value : '1';
            const poster = posterPreview?.dataset.posterSrc || posterPreview?.src || '';
            const item = { id: editingId || `${Date.now()}-${Math.random().toString(16).slice(2)}`, name, opinion, rating, poster };
            if (editingId) cards = cards.map((cardItem) => cardItem.id === editingId ? item : cardItem);
            else cards.push(item);
            saveCards();
            renderCards();
            resetForm();
        });

        if (resetButton) resetButton.addEventListener('click', resetForm);
        document.addEventListener('click', (event) => {
            if (!event.target.closest('.film-card')) {
                document.querySelectorAll('.film-card-menu.open').forEach((menu) => menu.classList.remove('open'));
            }
        });
        renderCards();
    };

    const initRecipeCards = () => {
        const section = document.querySelector('.recepts');
        if (!section) return;

        const sendButton = section.querySelector('.recipe-send');
        const resetButton = section.querySelector('.recipe-reset');
        const cardsList = section.querySelector('.film-cards-list');
        const nameInput = section.querySelector('.recipe-name');
        const recipeInput = section.querySelector('.recept');
        const ingredientList = section.querySelector('.ingredient-list');
        const addIngredientButton = section.querySelector('.ingredient-add');
        const posterPreview = section.querySelector('.poster-preview');
        if (!sendButton || !cardsList || !nameInput || !recipeInput || !ingredientList) return;

        const storageKey = 'love-site-recipe-cards';
        let cards = [];
        try { cards = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch (_) { cards = []; }
        let editingId = null;

        let overlay = document.querySelector('.recipe-card-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'recipe-card-overlay';
            overlay.innerHTML = '<button class="recipe-card-fullscreen-close" type="button" aria-label="Закрыть">×</button>';
            document.body.appendChild(overlay);
        }

        const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[character]);

        const closeOverlay = () => {
            overlay.classList.remove('active');
            document.body.classList.remove('recipe-card-open');
            overlay.querySelectorAll('.recipe-card-fullscreen').forEach((card) => card.remove());
        };

        overlay.querySelector('.recipe-card-fullscreen-close').addEventListener('click', closeOverlay);
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) closeOverlay();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && overlay.classList.contains('active')) closeOverlay();
        });

        const saveCards = () => {
            try { localStorage.setItem(storageKey, JSON.stringify(cards)); }
            catch (_) { alert('Изображение слишком большое для локального сохранения.'); }
        };

        const updateRemoveButtons = () => {
            const rows = ingredientList.querySelectorAll('.ingredient-row');
            rows.forEach((row) => {
                const removeButton = row.querySelector('.ingredient-remove');
                removeButton.hidden = rows.length === 1;
            });
        };

        const createIngredientRow = (ingredient = {}) => {
            const row = document.createElement('div');
            row.className = 'ingredient-row';
            row.innerHTML = `
                <input type="text" class="ingredient-name" placeholder="Например: мука" required>
                <input type="number" class="ingredient-amount" min="0" step="0.1" placeholder="Кол-во">
                <select class="ingredient-unit" aria-label="Единица измерения">
                    <option value="г">Гр.</option>
                    <option value="кг">Кг</option>
                    <option value="мл">Мл</option>
                    <option value="л">Л</option>
                    <option value="шт">Шт</option>
                    <option value="ст. л.">Ст. л.</option>
                    <option value="ч. л.">Ч. л.</option>
                    <option value="по вкусу">По вкусу</option>
                </select>
                <button type="button" class="ingredient-remove" aria-label="Удалить ингредиент" hidden>×</button>`;
            row.querySelector('.ingredient-name').value = ingredient.name || '';
            row.querySelector('.ingredient-amount').value = ingredient.amount || '';
            row.querySelector('.ingredient-unit').value = ingredient.unit || 'г';
            row.querySelector('.ingredient-remove').addEventListener('click', () => {
                row.remove();
                updateRemoveButtons();
            });
            ingredientList.appendChild(row);
            updateRemoveButtons();
            return row;
        };

        addIngredientButton.addEventListener('click', () => {
            createIngredientRow().querySelector('.ingredient-name').focus();
        });
        ingredientList.querySelectorAll('.ingredient-remove').forEach((button) => {
            button.addEventListener('click', () => {
                button.closest('.ingredient-row').remove();
                updateRemoveButtons();
            });
        });

        const getIngredients = () => Array.from(ingredientList.querySelectorAll('.ingredient-row'))
            .map((row) => ({
                name: row.querySelector('.ingredient-name').value.trim(),
                amount: row.querySelector('.ingredient-amount').value.trim(),
                unit: row.querySelector('.ingredient-unit').value
            }))
            .filter((ingredient) => ingredient.name);

        const formatIngredients = (ingredients) => ingredients.map((ingredient) => {
            if (!ingredient.amount || ingredient.unit === 'по вкусу') {
                return `${ingredient.name}${ingredient.unit === 'по вкусу' ? ' — по вкусу' : ''}`;
            }
            return `${ingredient.name} — ${ingredient.amount} ${ingredient.unit}`;
        }).join('\n');

        const resetForm = () => {
            nameInput.value = '';
            recipeInput.value = '';
            ingredientList.replaceChildren();
            createIngredientRow();
            if (posterPreview) {
                posterPreview.removeAttribute('src');
                posterPreview.removeAttribute('data-poster-src');
                posterPreview.style.display = 'none';
            }
            const fileInput = section.querySelector('.photo-upload-input');
            if (fileInput) fileInput.value = '';
            const status = section.querySelector('.poster-status');
            if (status) status.textContent = '';
            editingId = null;
            sendButton.value = 'Отправить';
        };

        const openCard = (item) => {
            overlay.querySelectorAll('.recipe-card-fullscreen').forEach((card) => card.remove());
            const fullscreen = document.createElement('article');
            fullscreen.className = 'recipe-card-fullscreen';
            fullscreen.innerHTML = `
                ${item.poster ? `<img src="${item.poster}" alt="${escapeHtml(item.name)}">` : ''}
                <div>
                    <h2>${escapeHtml(item.name)}</h2>
                    <h3>Ингредиенты</h3>
                    <p style="white-space:pre-line">${escapeHtml(formatIngredients(item.ingredients))}</p>
                    <h3>Рецепт</h3>
                    <p style="white-space:pre-line">${escapeHtml(item.recipe || 'Рецепт не указан')}</p>
                </div>`;
            overlay.appendChild(fullscreen);
            overlay.classList.add('active');
            document.body.classList.add('recipe-card-open');
        };

        const renderCards = () => {
            cardsList.replaceChildren();
            cards.forEach((item) => {
                const card = document.createElement('article');
                card.className = 'recipe-card';
                card.tabIndex = 0;
                card.innerHTML = `
                    ${item.poster ? `<img src="${item.poster}" alt="${escapeHtml(item.name)}">` : '<div style="height:220px;background:#777"></div>'}
                    <button class="film-card-menu-button" type="button" aria-label="Действия">⋮</button>
                    <div class="film-card-menu">
                        <button type="button" data-action="edit">Изменить</button>
                        <button type="button" data-action="delete">Удалить</button>
                    </div>
                    <div class="recipe-card-body">
                        <h3 class="recipe-card-name">${escapeHtml(item.name)}</h3>
                        <div class="recipe-card-ingredients">${escapeHtml(formatIngredients(item.ingredients))}</div>
                    </div>`;

                card.addEventListener('click', (event) => {
                    if (!event.target.closest('.film-card-menu-button, .film-card-menu')) openCard(item);
                });
                card.addEventListener('keydown', (event) => {
                    if (event.target === card && (event.key === 'Enter' || event.key === ' ')) {
                        event.preventDefault();
                        openCard(item);
                    }
                });
                const menuButton = card.querySelector('.film-card-menu-button');
                const menu = card.querySelector('.film-card-menu');
                menuButton.addEventListener('click', (event) => {
                    event.stopPropagation();
                    document.querySelectorAll('.film-card-menu.open').forEach((openMenu) => {
                        if (openMenu !== menu) openMenu.classList.remove('open');
                    });
                    menu.classList.toggle('open');
                });
                menu.addEventListener('click', (event) => {
                    event.stopPropagation();
                    if (event.target.dataset.action === 'delete') {
                        cards = cards.filter((cardItem) => cardItem.id !== item.id);
                        saveCards();
                        renderCards();
                    }
                    if (event.target.dataset.action === 'edit') {
                        editingId = item.id;
                        nameInput.value = item.name;
                        recipeInput.value = item.recipe;
                        ingredientList.replaceChildren();
                        item.ingredients.forEach((ingredient) => createIngredientRow(ingredient));
                        if (!item.ingredients.length) createIngredientRow();
                        if (posterPreview) {
                            posterPreview.removeAttribute('src');
                            posterPreview.removeAttribute('data-poster-src');
                            posterPreview.style.display = 'none';
                            if (item.poster) {
                                posterPreview.src = item.poster;
                                posterPreview.dataset.posterSrc = item.poster;
                                posterPreview.style.display = 'block';
                            }
                        }
                        sendButton.value = 'Сохранить';
                        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        nameInput.focus();
                    }
                });
                cardsList.appendChild(card);
            });
        };

        sendButton.addEventListener('click', (event) => {
            event.preventDefault();
            const name = nameInput.value.trim();
            const ingredients = getIngredients();
            const recipe = recipeInput.value.trim();
            if (!name) {
                nameInput.focus();
                return;
            }
            if (!ingredients.length) {
                ingredientList.querySelector('.ingredient-name').focus();
                return;
            }
            if (!recipe) {
                recipeInput.focus();
                return;
            }

            const poster = posterPreview?.dataset.posterSrc || posterPreview?.src || '';
            const item = {
                id: editingId || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                name,
                ingredients,
                recipe,
                poster
            };
            if (editingId) cards = cards.map((cardItem) => cardItem.id === editingId ? item : cardItem);
            else cards.push(item);
            saveCards();
            renderCards();
            resetForm();
        });

        if (resetButton) resetButton.addEventListener('click', resetForm);
        document.addEventListener('click', (event) => {
            if (!event.target.closest('.recipe-card')) {
                document.querySelectorAll('.recipe-card .film-card-menu.open').forEach((menu) => menu.classList.remove('open'));
            }
        });
        updateRemoveButtons();
        renderCards();
    };

    const init = () => {
        initSmoothAnchors();
        initFutureDatesSlider();
        initSliders();
        initSimpleSliders();
        initLightbox();
        initPhotoHoverShift();
        initKiruhaFullscreen();
        initAlenaFullscreen();
        initTrackButtons();
        initTogetherTimer();
        initVersionEditors();
        initFilmRating();
        initMnenieResize();
        initPosterUpload();
        initFilmCards();
        initRecipeCards();
    };

    return { init, initSmoothAnchors, initSliders, initSimpleSliders, initLightbox, initKiruhaFullscreen, initAlenaFullscreen, initTrackButtons, initTogetherTimer, initVersionEditors, initFilmRating, initMnenieResize, initPosterUpload, initFilmCards, initRecipeCards };
})();

document.addEventListener('DOMContentLoaded', LoveSite.init);
