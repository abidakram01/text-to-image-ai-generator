const themeToggle = document.querySelector('.theme-toggle');
const promptForm = document.querySelector('.prompt-form');
const promptInput = document.querySelector('.prompt-input');
const promptBtn = document.querySelector('.prompt-btn');
const generatetBtn = document.querySelector('.generate-btn');
const modelSelect = document.getElementById('model-select');
const countSelect = document.getElementById('count-select');
const radioSelect = document.getElementById('radio-select');
const gridGallery = document.querySelector('.gallery-grid');

const API_KEY = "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";


// Example prompts for the button
const examplePrompts = [
  "A desert oasis at twilight with bioluminescent plants and crystal-clear waters",
  "A forgotten sky temple floating among the stars with ancient glowing runes",
  "A mystical train station where portals open to different worlds",
  "A snowy village built inside a giant tree with lanterns hanging from branches",
  "A moonlit tea party with ghosts, owls, and enchanted teapots in a haunted garden",
  "A deep jungle temple overgrown with nature and guarded by stone animal spirits",
  "A futuristic underwater subway system with glass tunnels and glowing fish",
  "A mountaintop observatory powered by lightning and floating crystals",
  "A fantasy market on the back of a flying whale drifting through the skies",
  "A neon-lit forest where trees react to music and dance with light",
  "A dreamscape city where gravity shifts and buildings float in mid-air",
  "An ancient dragon graveyard turned into a peaceful sanctuary with cherry trees",
  "A lighthouse on a floating rock guiding skyships through a starlit storm",
  "A magical bakery where pastries float, and ingredients glow with spells",
  "An interdimensional bazaar with merchants from different galaxies",
];

// Set thene based on saved preference or system default
(() => {
  const savedTheme = localStorage.getItem('theme');
  const savedPreferenceDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  const isDarkTheme = savedTheme === 'dark' || (!savedTheme && savedPreferenceDark);
  document.body.classList.toggle('dark-theme', isDarkTheme);
  themeToggle.querySelector('i').className = isDarkTheme ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
})()

// Calculate width/height based on aspect ratio
const getImageDimensions = (aspectRatio, baseSize = 512) => {
  const [width, height] = aspectRatio.split('/').map(Number);
  const scaleFactor = baseSize / Math.sqrt(width * height);

  let calculatedWidth = Math.round(width * scaleFactor);
  let calculatedHeight = Math.round(height * scaleFactor);

  // Ensure the dimensions are even numbers
  calculatedWidth = Math.floor(calculatedWidth / 16) * 16;
  calculatedHeight = Math.floor(calculatedHeight / 16) * 16;

  return { width: calculatedWidth, height: calculatedHeight };
};

// Replace the loading spinner with the generated image
const updateImageCard = (imgIndex, imageUrl) => {
  const imgCard = document.getElementById(`img-card-${imgIndex}`);
  if(!imgCard) return;
  
  imgCard.classList.remove('loading');
  imgCard.innerHTML = `<img src="${imageUrl}" class="result-img" alt="Generated Image">
                        <div class="img-overlay">
                            <a href="${imageUrl}" class="img-download-btn" download="${Date.now()}.png">
                                <i class="fa-solid fa-download"></i>
                            </a>
                        </div>`;
}

// Send request to Hugging Face API to generate images
generateImages = async (selectedModel, imageCount, aspectRatio, promptText) => {
  const MODEL_URL = `https://router.huggingface.co/hf-inference/models/${selectedModel}`;
  const { width, height } = getImageDimensions(aspectRatio);
  generatetBtn.setAttribute('disabled', 'true');

  // Create an array of promises for image generation 
  const imagePromises = Array.from({ length: imageCount }, async (_, i) => {
    // Send request to the model API
    try {
      const response = await fetch(MODEL_URL, {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          inputs: promptText,
          parameters: { width, height },
          options: { wait_for_model: true, use_cache: false },
        }),
      })  
      // Check if the response is ok 
      if (!response.ok) throw new Error((await response.json())?.error);
      
      const result = await response.blob();
      
      //Convert response to an image URL and update the card 
      updateImageCard(i, URL.createObjectURL(result));

    } catch (error) {
      console.log(error);
      const imgCard = document.getElementById(`img-card-${i}`);
      imgCard.classList.replace('loading', 'error');
      imgCard.querySelector('.status-text').textContent = 'Generation failed!! Please try again.';
    }
  })
  await Promise.allSettled(imagePromises);
  generatetBtn.removeAttribute('disabled', 'false');
}
// Create placeholder cards with loading spinner
const createImageCards = (selectedModel, imageCount, aspectRatio, promptText) => {
  gridGallery.innerHTML = '';

  for (let i = 0; i < imageCount; i++) {
    gridGallery.innerHTML += `<div class="img-card loading" id="img-card-${i}" style="aspect-ratio: ${aspectRatio}">
          <div class="status-container">
              <div class="spinner"></div>
              <i class="fa-solid fa-triangle-exclamation"></i>
              <p class="status-text">Generating...</p>
          </div>
      </div>`;
  }

  generateImages(selectedModel, imageCount, aspectRatio, promptText);
}

// Switch between light and dark themes
const toggleTheme = () => {
  const isDarkTheme = document.body.classList.toggle('dark-theme');
  localStorage.setItem('theme', isDarkTheme ? 'dark' : 'light');
  themeToggle.querySelector('i').className = isDarkTheme ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

// Handle form submission
const handleFormSubmit = (e) => {
  e.preventDefault();

  // Get Form values
  const selectedModel = modelSelect.value;
  const ImageCount = parseInt(countSelect.value) || 1;
  const aspectRatio = radioSelect.value || '1:1';
  const promptText = promptInput.value.trim();

  console.log({ selectedModel, ImageCount, aspectRatio, promptText });

  createImageCards(selectedModel, ImageCount, aspectRatio, promptText);
};


// Fill promt input with random example prompt
promptBtn.addEventListener('click', () => {
  const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
  promptInput.value = prompt;
  promptInput.focus();
})

promptForm.addEventListener('submit', handleFormSubmit);

themeToggle.addEventListener('click', toggleTheme)
