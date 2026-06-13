const POSTER_PRESETS = {
  classroom: {
    imageSrc: 'classroom.png',
    quote: 'Nearly 2.2 million girls have been denied access to secondary school education.',
    attribution: '— UNESCO',
    highlight: '2.2 million girls'
  },
  graduation: {
    imageSrc: 'graduation.png',
    quote: 'Afghanistan is the only country in the world to ban girls from attending secondary and higher education.',
    attribution: '— UNESCO',
    highlight: 'ban girls'
  },
  whiteboard: {
    imageSrc: 'whiteboard.png',
    quote: 'Almost 8 in 10 Afghan girls and women are excluded from education, employment and training.',
    attribution: '— UN WOMEN',
    highlight: '8 in 10'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const quoteInput = document.getElementById('quote-input');
  const highlightInput = document.getElementById('highlight-input');
  const authorInput = document.getElementById('author-input');
  
  const quotePreview = document.getElementById('quote-preview');
  const authorPreview = document.getElementById('author-preview');
  const highlightPart = document.getElementById('highlight-part');
  
  const posterFrame = document.getElementById('poster-frame');
  const posterContent = document.getElementById('poster-content');
  const textContainer = document.getElementById('text-container');
  const gradientOverlay = document.getElementById('gradient-overlay');
  const posterFooterElement = document.getElementById('poster-footer-element');
  
  // Controls
  const positionBtns = document.querySelectorAll('#position-controls .control-btn');
  const styleBtns = document.querySelectorAll('#style-controls .control-btn');
  const fontBtns = document.querySelectorAll('#font-controls .control-btn');
  const highlightColorBtns = document.querySelectorAll('#highlight-color-controls .control-btn');
  
  const textSizeSlider = document.getElementById('text-size-slider');
  const textSizeVal = document.getElementById('text-size-val');
  
  const opacitySlider = document.getElementById('opacity-slider');
  const opacityVal = document.getElementById('opacity-val');
  
  const footerToggle = document.getElementById('footer-toggle');
  const footerTextInput = document.getElementById('footer-text-input');

  const presetSelect = document.getElementById('preset-select');

  const shiftXSlider = document.getElementById('shift-x-slider');
  const shiftXVal = document.getElementById('shift-x-val');

  const shiftYSlider = document.getElementById('shift-y-slider');
  const shiftYVal = document.getElementById('shift-y-val');

  const zoomSlider = document.getElementById('zoom-slider');
  const zoomVal = document.getElementById('zoom-val');

  const fitImageCheckbox = document.getElementById('fit-image-checkbox');
  
  const helpBtn = document.getElementById('help-btn');
  const helpModal = document.getElementById('help-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  
  const downloadBtn = document.getElementById('download-btn');
  const exportCanvas = document.getElementById('export-canvas');
  const posterImage = document.querySelector('.poster-image');

  // App State
  let state = {
    position: 'bottom', // 'top', 'bottom', 'center', 'left', 'right'
    style: 'glass', // 'glass', 'gradient', 'minimal'
    font: 'sans', // 'sans', 'serif'
    textSize: 1.05, // rem unit scale
    opacity: 40, // percentage opacity for card background or gradient darkening
    highlightColor: 'danger', // 'danger' (red), 'accent' (gold)
    showFooter: true,
    footerText: "SUPPORT AFGHAN WOMEN'S EDUCATION & HUMAN RIGHTS",
    footerColor: '#ffffff',
    imageSrc: 'classroom.jpg',
    sizePreset: 'auto',
    shiftX: 0,
    shiftY: 0,
    zoom: 1.0,
    fitImage: false
  };

  // Help Modal Handlers
  helpBtn.addEventListener('click', () => {
    helpModal.classList.add('open');
  });
  
  modalCloseBtn.addEventListener('click', () => {
    helpModal.classList.remove('open');
  });

  helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) {
      helpModal.classList.remove('open');
    }
  });

  // Sync Input to Preview
  function updateTextContent() {
    const rawQuote = quoteInput.value;
    const highlight = highlightInput.value;
    const author = authorInput.value;

    authorPreview.innerText = author;

    if (highlight && rawQuote.includes(highlight)) {
      const parts = rawQuote.split(highlight);
      // Rebuild HTML with wrapped highlight span
      quotePreview.innerHTML = `"${parts[0]}<span class="highlight-${state.highlightColor}" id="highlight-part">${highlight}</span>${parts[1]}”`;
    } else {
      quotePreview.innerHTML = `"${rawQuote}”`;
    }
    
    // Update footer tagline text
    posterFooterElement.innerText = state.footerText;
  }

  quoteInput.addEventListener('input', updateTextContent);
  highlightInput.addEventListener('input', updateTextContent);
  authorInput.addEventListener('input', updateTextContent);
  footerTextInput.addEventListener('input', (e) => {
    state.footerText = e.target.value;
    updateTextContent();
  });

  // Layout Position Handlers
  positionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      positionBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.position = btn.dataset.pos;
      
      // Update Preview Classes
      posterContent.className = `poster-content pos-${state.position}`;
      gradientOverlay.className = `gradient-overlay pos-${state.position}`;
      
      // Make gradient overlay hidden if style is not gradient
      if (state.style !== 'gradient') {
        gradientOverlay.style.opacity = '0';
      } else {
        gradientOverlay.style.opacity = (state.opacity / 100).toString();
      }
    });
  });

  // Backdrop Style Handlers
  styleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      styleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.style = btn.dataset.style;
      
      // Toggle CSS Styles
      textContainer.className = `text-container style-${state.style}`;
      
      // If style is split, add split modifier to posterFrame
      if (state.style === 'split') {
        posterFrame.classList.add('style-split');
      } else {
        posterFrame.classList.remove('style-split');
      }
      
      // Update Opacity Label based on context
      const opacityLabel = document.querySelector('#opacity-val').parentNode.firstElementChild;
      if (state.style === 'glass') {
        opacityLabel.innerText = "Glass Opacity";
        gradientOverlay.style.opacity = '0';
      } else if (state.style === 'gradient') {
        opacityLabel.innerText = "Gradient Darkening";
        gradientOverlay.style.opacity = (state.opacity / 100).toString();
      } else {
        opacityLabel.innerText = "Overlay Darkening";
        gradientOverlay.style.opacity = '0';
      }
      
      updateStyleStyles();
    });
  });

  function updateStyleStyles() {
    const decimalOpacity = state.opacity / 100;
    if (state.style === 'glass') {
      textContainer.style.background = `rgba(15, 23, 42, ${decimalOpacity})`;
      textContainer.style.border = `1px solid rgba(255, 255, 255, ${Math.min(0.2, decimalOpacity * 0.4)})`;
      gradientOverlay.style.opacity = '0';
    } else if (state.style === 'gradient') {
      textContainer.style.background = 'transparent';
      textContainer.style.border = 'none';
      gradientOverlay.style.opacity = decimalOpacity.toString();
    } else if (state.style === 'split') {
      textContainer.style.background = 'transparent';
      textContainer.style.border = 'none';
      gradientOverlay.style.opacity = '0';
    } else {
      textContainer.style.background = `rgba(0, 0, 0, ${decimalOpacity * 0.4})`;
      textContainer.style.border = 'none';
      gradientOverlay.style.opacity = '0';
    }
  }

  // Typography Settings
  fontBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      fontBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.font = btn.dataset.font;
      
      if (state.font === 'sans') {
        textContainer.style.fontFamily = 'var(--font-sans)';
        quotePreview.style.fontWeight = '400';
      } else {
        textContainer.style.fontFamily = 'var(--font-serif)';
        quotePreview.style.fontWeight = '500';
      }
    });
  });

  textSizeSlider.addEventListener('input', (e) => {
    const size = parseFloat(e.target.value);
    state.textSize = size;
    textSizeVal.innerText = `${size}rem`;
    textContainer.style.fontSize = `${size}rem`;
  });

  opacitySlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    state.opacity = val;
    opacityVal.innerText = `${val}%`;
    updateStyleStyles();
  });

  // Highlight Tone Settings
  highlightColorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      highlightColorBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.highlightColor = btn.dataset.color;
      updateTextContent();
    });
  });

  // Footer Tagline toggle
  footerToggle.addEventListener('change', (e) => {
    state.showFooter = e.target.checked;
    if (state.showFooter) {
      posterFooterElement.style.display = 'block';
      document.getElementById('footer-text-input').disabled = false;
    } else {
      posterFooterElement.style.display = 'none';
      document.getElementById('footer-text-input').disabled = true;
    }
  });

  // Footer color picker
  const footerColorInput = document.getElementById('footer-color-input');
  footerColorInput.addEventListener('input', (e) => {
    state.footerColor = e.target.value;
    posterFooterElement.style.color = state.footerColor;
  });

  // Size Preset Handlers
  const sizePresetBtns = document.querySelectorAll('#size-preset-controls .control-btn');
  
  function updatePreviewAspectRatio() {
    if (state.sizePreset === 'social') {
      posterFrame.style.aspectRatio = '4 / 5';
    } else if (state.sizePreset === 'story') {
      posterFrame.style.aspectRatio = '9 / 16';
    } else if (state.sizePreset === 'print') {
      posterFrame.style.aspectRatio = '2 / 3';
    } else if (state.sizePreset === 'letter') {
      posterFrame.style.aspectRatio = '8.5 / 11';
    } else { // auto
      const aspect = posterImage.naturalWidth / posterImage.naturalHeight;
      posterFrame.style.aspectRatio = aspect ? aspect.toString() : '0.75';
    }
  }

  sizePresetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sizePresetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.sizePreset = btn.dataset.preset;
      updatePreviewAspectRatio();
    });
  });

  // Image Upload handler
  const imageUpload = document.getElementById('image-upload');
  const imageFilename = document.getElementById('image-filename');

  imageUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        state.imageSrc = event.target.result;
        posterImage.src = event.target.result;
        imageFilename.innerText = `Custom: ${file.name}`;
        
        posterImage.onload = () => {
          if (state.sizePreset === 'auto') {
            updatePreviewAspectRatio();
          }
        };
      };
      reader.readAsDataURL(file);
    }
  });

  // Image styling helper
  function updateImageStyles() {
    if (state.fitImage) {
      posterImage.style.objectFit = 'contain';
    } else {
      posterImage.style.objectFit = 'cover';
    }
    posterImage.style.transform = `translate(${state.shiftX}%, ${state.shiftY}%) scale(${state.zoom})`;
  }

  function resetImageAdjustments() {
    state.shiftX = 0;
    state.shiftY = 0;
    state.zoom = 1.0;
    state.fitImage = false;

    shiftXSlider.value = 0;
    shiftXVal.innerText = "0%";

    shiftYSlider.value = 0;
    shiftYVal.innerText = "0%";

    zoomSlider.value = 1.0;
    zoomVal.innerText = "1.00x";

    fitImageCheckbox.checked = false;

    updateImageStyles();
  }

  // Bind Image Adjustment Controls
  shiftXSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    state.shiftX = val;
    shiftXVal.innerText = `${val}%`;
    updateImageStyles();
  });

  shiftYSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    state.shiftY = val;
    shiftYVal.innerText = `${val}%`;
    updateImageStyles();
  });

  zoomSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    state.zoom = val;
    zoomVal.innerText = `${val.toFixed(2)}x`;
    updateImageStyles();
  });

  fitImageCheckbox.addEventListener('change', (e) => {
    state.fitImage = e.target.checked;
    updateImageStyles();
  });

  // Preset Selector Logic
  presetSelect.addEventListener('change', (e) => {
    const selected = e.target.value;
    if (selected === 'custom') return;

    const preset = POSTER_PRESETS[selected];
    if (preset) {
      // 1. Update text inputs
      quoteInput.value = preset.quote;
      authorInput.value = preset.attribution;
      highlightInput.value = preset.highlight;
      
      // 2. Update text previews
      updateTextContent();

      // 3. Update image preview
      state.imageSrc = preset.imageSrc;
      posterImage.src = preset.imageSrc;
      imageFilename.innerText = `Preset: ${preset.imageSrc}`;

      // 4. Reset shifts/scale back to default
      resetImageAdjustments();
      
      posterImage.onload = () => {
        if (state.sizePreset === 'auto') {
          updatePreviewAspectRatio();
        }
      };
    }
  });

  // If user modifies inputs manually, set preset selection to custom
  quoteInput.addEventListener('input', () => { presetSelect.value = 'custom'; });
  authorInput.addEventListener('input', () => { presetSelect.value = 'custom'; });
  highlightInput.addEventListener('input', () => { presetSelect.value = 'custom'; });
  imageUpload.addEventListener('change', () => { presetSelect.value = 'custom'; resetImageAdjustments(); });

  // Handle aspect ratio on initial load of default image
  posterImage.onload = () => {
    if (state.sizePreset === 'auto') {
      updatePreviewAspectRatio();
    }
  };

  // HIGH-RESOLUTION EXPORT ENGINE (CANVAS)
  downloadBtn.addEventListener('click', () => {
    downloadBtn.disabled = true;
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = `
      <svg class="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="animation: spin 1s linear infinite;">
        <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)"></circle>
        <path d="M12 2a10 10 0 0 1 10 10" stroke="#000"></path>
      </svg>
      Generating...
    `;
    
    // Add dynamic spin animation css just in case
    if (!document.getElementById('spin-anim')) {
      const style = document.createElement('style');
      style.id = 'spin-anim';
      style.innerHTML = `@keyframes spin { to { transform: rotate(360deg); } }`;
      document.head.appendChild(style);
    }

    const img = new Image();
    img.src = state.imageSrc;
    
    img.onload = () => {
      const ctx = exportCanvas.getContext('2d');
      let w = img.naturalWidth;
      let h = img.naturalHeight;

      if (state.sizePreset === 'social') {
        w = 1080;
        h = 1350;
      } else if (state.sizePreset === 'story') {
        w = 1080;
        h = 1920;
      } else if (state.sizePreset === 'print') {
        w = 2400;
        h = 3600;
      } else if (state.sizePreset === 'letter') {
        w = 2550;
        h = 3300;
      }
      
      exportCanvas.width = w;
      exportCanvas.height = h;
      
      // Clear/fill background with dark tone
      ctx.fillStyle = '#05070a';
      ctx.fillRect(0, 0, w, h);
      
      if (state.style === 'split') {
        // Draw background image in top 55%
        drawBackground(ctx, img, w, h * 0.55, state.shiftX, state.shiftY, state.zoom, state.fitImage);
        
        // Draw solid bottom card in bottom 45%
        ctx.fillStyle = '#12121c';
        ctx.fillRect(0, h * 0.55, w, h * 0.45);
        
        // Draw top accent line (red)
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = Math.max(3, w * 0.003);
        ctx.beginPath();
        ctx.moveTo(0, h * 0.55);
        ctx.lineTo(w, h * 0.55);
        ctx.stroke();
      } else {
        // 1. Draw background image with shifting, zooming, and fitting over entire canvas
        drawBackground(ctx, img, w, h, state.shiftX, state.shiftY, state.zoom, state.fitImage);
      }
      
      // 2. Draw opacity layer/vignette if needed
      const decimalOpacity = state.opacity / 100;
      
      if (state.style === 'gradient') {
        // Create custom gradient based on position settings
        let grad;
        if (state.position === 'bottom') {
          grad = ctx.createLinearGradient(0, h * 0.4, 0, h);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.6, `rgba(0,0,0,${decimalOpacity * 0.5})`);
          grad.addColorStop(1, `rgba(0,0,0,${decimalOpacity})`);
        } else if (state.position === 'top') {
          grad = ctx.createLinearGradient(0, h * 0.6, 0, 0);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.6, `rgba(0,0,0,${decimalOpacity * 0.5})`);
          grad.addColorStop(1, `rgba(0,0,0,${decimalOpacity})`);
        } else if (state.position === 'left') {
          grad = ctx.createLinearGradient(w * 0.6, 0, 0, 0);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.6, `rgba(0,0,0,${decimalOpacity * 0.5})`);
          grad.addColorStop(1, `rgba(0,0,0,${decimalOpacity})`);
        } else if (state.position === 'right') {
          grad = ctx.createLinearGradient(w * 0.4, 0, w, 0);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.6, `rgba(0,0,0,${decimalOpacity * 0.5})`);
          grad.addColorStop(1, `rgba(0,0,0,${decimalOpacity})`);
        } else {
          // center / full overlay
          grad = `rgba(0,0,0,${decimalOpacity * 0.45})`;
        }
        
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      
      // 3. Compute relative layout scale factors
      const frameRect = posterFrame.getBoundingClientRect();
      const textRect = textContainer.getBoundingClientRect();
      
      // Calculate ratios from DOM preview
      const relLeft = (textRect.left - frameRect.left) / frameRect.width;
      const relTop = (textRect.top - frameRect.top) / frameRect.height;
      const relWidth = textRect.width / frameRect.width;
      const relHeight = textRect.height / frameRect.height;
      
      // Position parameters in Canvas space
      const cardX = relLeft * w;
      const cardY = relTop * h;
      const cardW = relWidth * w;
      const cardH = relHeight * h;
      
      // 4. Draw card background overlays (Glassmorphism / Minimal block)
      if (state.style === 'glass') {
        // Draw Glass Backdrop Blur
        ctx.save();
        
        // Define card path with rounded corners (radius relative to width)
        const radius = Math.min(24, cardW * 0.05);
        drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, radius);
        ctx.clip();
        
        // Apply blur on the image area inside the card
        if (typeof ctx.filter !== 'undefined') {
          ctx.filter = 'blur(20px) saturate(180%)';
          drawBackground(ctx, img, w, h, state.shiftX, state.shiftY, state.zoom, state.fitImage); // redraw blurred shifted background
          ctx.filter = 'none'; // reset
        }
        
        // Draw Glass tint overlay
        ctx.fillStyle = `rgba(15, 23, 42, ${decimalOpacity})`;
        ctx.fillRect(cardX, cardY, cardW, cardH);
        
        // Draw Glass subtle border
        ctx.lineWidth = Math.max(1, w * 0.001); // relative border width
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.2, decimalOpacity * 0.4)})`;
        ctx.stroke();
        
        // Draw shadow effect inside glass card (subtle drop shadow)
        ctx.restore();
      } else if (state.style === 'minimal') {
        // Draw transparent backdrop tint
        ctx.fillStyle = `rgba(0, 0, 0, ${decimalOpacity * 0.4})`;
        ctx.fillRect(cardX, cardY, cardW, cardH);
      }
      
      // 5. Render Texts
      // Scaling font size from CSS viewport scale to Canvas original resolution
      const scaleFactor = w / frameRect.width;
      
      const computedQuoteStyle = window.getComputedStyle(quotePreview);
      const computedAuthorStyle = window.getComputedStyle(authorPreview);
      
      const quoteFontSize = parseFloat(computedQuoteStyle.fontSize) * scaleFactor;
      const authorFontSize = parseFloat(computedAuthorStyle.fontSize) * scaleFactor;
      
      const quoteLineHeight = quoteFontSize * 1.5;
      const authorLineHeight = authorFontSize * 1.4;
      
      // Determine fonts
      const quoteFontFamily = state.font === 'sans' ? "'Outfit', sans-serif" : "'Playfair Display', Georgia, serif";
      const authorFontFamily = "'Outfit', sans-serif";
      
      // Fetch exact card inner padding relative to size
      const padX = (parseFloat(computedQuoteStyle.paddingLeft) || 16) * scaleFactor;
      const padY = (parseFloat(computedQuoteStyle.paddingTop) || 16) * scaleFactor;
      
      const startX = cardX + padX;
      let currentY = cardY + padY + quoteFontSize * 0.8; // offset from card top
      
      const textMaxWidth = cardW - padX * 2;
      
      // Split and wrap quote text
      const rawQuote = quoteInput.value;
      const highlightStr = highlightInput.value;
      const attributionStr = authorInput.value;
      
      ctx.textBaseline = 'top';
      
      // Set Text Shadow details
      if (state.style !== 'glass') {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = Math.max(4, w * 0.005);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = Math.max(2, w * 0.002);
      } else {
        // inside glass, shadows are much softer
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = Math.max(2, w * 0.002);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = Math.max(1, w * 0.001);
      }
      
      // Prepare highlighting array
      const quoteString = `"${rawQuote}”`;
      
      // Wrapping function: splits text into lines that fit textMaxWidth
      const lines = wrapTextLines(ctx, quoteString, `${quoteFontSize}px ${quoteFontFamily}`, textMaxWidth);
      
      // Color constants
      const colorWhite = '#ffffff';
      const colorHighlight = state.highlightColor === 'danger' ? '#f87171' : '#f59e0b';
      
      // Render the quote lines word-by-word or character-by-character to support coloring
      lines.forEach(line => {
        ctx.font = `${quoteFontSize}px ${quoteFontFamily}`;
        
        // Find alignment offset
        let lineX = startX;
        const lineRealWidth = measureLineWidth(ctx, line);
        
        if (state.position === 'right') {
          lineX = (cardX + cardW) - padX - lineRealWidth;
        } else if (state.position === 'center') {
          lineX = cardX + (cardW - lineRealWidth) / 2;
        }
        
        let cursorX = lineX;
        const words = line.split(/(\s+)/); // split keeping spaces
        
        words.forEach(word => {
          // Determine if word is part of the highlighted section
          let isHighlighted = false;
          if (highlightStr) {
            // Simple check: does this word fall in the highlighted substring range of the overall quote?
            // For robust styling, we can check if highlightStr matches the word, or do a substring check.
            const cleanWord = word.replace(/[”",.!?]/g, '').trim();
            const cleanHighlight = highlightStr.replace(/[”",.!?]/g, '').trim();
            if (cleanHighlight && cleanWord && cleanHighlight.includes(cleanWord)) {
              isHighlighted = true;
            }
          }
          
          ctx.fillStyle = isHighlighted ? colorHighlight : colorWhite;
          ctx.font = `${isHighlighted ? '600' : '400'} ${quoteFontSize}px ${quoteFontFamily}`;
          
          ctx.fillText(word, cursorX, currentY);
          cursorX += ctx.measureText(word).width;
        });
        
        currentY += quoteLineHeight;
      });
      
      // Render Author Text
      currentY += quoteFontSize * 0.5; // space between quote and author
      
      ctx.font = `600 ${authorFontSize}px ${authorFontFamily}`;
      ctx.fillStyle = state.style === 'glass' ? '#94a3b8' : 'rgba(255,255,255,0.8)';
      
      // Align Author based on position settings
      let authorX = startX;
      const authorWidth = ctx.measureText(attributionStr).width;
      
      if (state.position === 'right') {
        authorX = (cardX + cardW) - padX - authorWidth;
      } else if (state.position === 'center') {
        authorX = cardX + (cardW - authorWidth) / 2;
      }
      
      ctx.fillText(attributionStr, authorX, currentY);
      
      // 6. Draw Campaign Footer on canvas (if active)
      if (state.showFooter) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = Math.max(4, w * 0.003);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = Math.max(1, w * 0.001);
        
        const footerFontSize = Math.max(12, w * 0.015);
        ctx.font = `600 ${footerFontSize}px 'Outfit', sans-serif`;
        ctx.fillStyle = state.footerColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.letterSpacing = '2px';
        
        ctx.fillText(state.footerText, w / 2, h - h * 0.025);
        ctx.restore();
      }
      
      // 7. Save Canvas as Image Download
      const link = document.createElement('a');
      link.download = `afghanistan_women_poster_${Date.now()}.png`;
      link.href = exportCanvas.toDataURL('image/png');
      link.click();
      
      // Reset Button State
      downloadBtn.innerHTML = originalText;
      downloadBtn.disabled = false;
    };
  });

  // CANVAS DRAWING HELPERS
  function drawRoundedRectPath(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function wrapTextLines(ctx, text, fontSetting, maxWidth) {
    ctx.font = fontSetting;
    // Split by newlines first to preserve paragraph structure
    const paragraphs = text.split('\n');
    const lines = [];

    paragraphs.forEach(para => {
      if (!para.trim()) {
        lines.push('');
        return;
      }
      
      const words = para.split(' ');
      let currentLine = '';

      for (let i = 0; i < words.length; i++) {
        const word = words[i];
        const testLine = currentLine + (currentLine ? ' ' : '') + word;
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;

        if (testWidth > maxWidth && i > 0) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) {
        lines.push(currentLine);
      }
    });
    return lines;
  }

  function measureLineWidth(ctx, line) {
    const words = line.split(/(\s+)/);
    let width = 0;
    words.forEach(w => {
      width += ctx.measureText(w).width;
    });
    return width;
  }

  function drawBackground(ctx, img, canvasWidth, canvasHeight, shiftX, shiftY, zoom, fitImage) {
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;
    
    // 1. Calculate the base scale factor to cover or contain the canvas
    let baseScale;
    if (fitImage) {
      baseScale = Math.min(canvasWidth / imgWidth, canvasHeight / imgHeight);
    } else {
      baseScale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
    }
    
    // Apply zoom multiplier
    const scale = baseScale * zoom;
    
    // Calculated scaled dimensions
    const newW = imgWidth * scale;
    const newH = imgHeight * scale;
    
    // 2. Default centered position of the scaled image
    const defaultX = (canvasWidth - newW) / 2;
    const defaultY = (canvasHeight - newH) / 2;
    
    // 3. Apply shift offsets (percentage of canvas dimensions)
    const pasteX = defaultX + (shiftX / 100) * canvasWidth;
    const pasteY = defaultY + (shiftY / 100) * canvasHeight;
    
    // 4. Draw the image onto the canvas at (pasteX, pasteY) with dimensions (newW, newH)
    ctx.drawImage(img, pasteX, pasteY, newW, newH);
  }

  // Initial render setup
  updateTextContent();
  updateStyleStyles();
});
