/**
 * Dynamic Image Renderer
 * Renders images with variable regions replaced at runtime
 */

/**
 * Load an image from a URL or base64 string
 * @param {string} src - Image source (URL or base64)
 * @returns {Promise<HTMLImageElement>}
 */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error(`Failed to load image: ${err}`));
    img.src = src;
  });
}

/**
 * Replace variable placeholders in a template string
 * @param {string} template - Template with {{var}} placeholders
 * @param {Object} vars - Variable values { varName: value }
 * @returns {string}
 */
export function replaceVariables(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return vars[key] !== undefined ? vars[key] : `{{${key}}}`;
  });
}

/**
 * Render dynamic image with variable regions
 * @param {Object} imageConfig - Image configuration
 * @param {string} imageConfig.src - Base image source
 * @param {number} imageConfig.width - Canvas width
 * @param {number} imageConfig.height - Canvas height
 * @param {Array} imageConfig.regions - Variable regions
 * @param {Object} vars - Variable values for replacement
 * @returns {Promise<string>} - Data URL of rendered image
 */
export async function renderDynamicImage(imageConfig, vars = {}) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Set canvas dimensions
  canvas.width = imageConfig.width || 600;
  canvas.height = imageConfig.height || 400;
  
  // Load and draw base image
  try {
    const img = await loadImage(imageConfig.src);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  } catch (err) {
    console.error('Failed to load base image:', err);
    // Draw placeholder
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#999';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Image failed to load', canvas.width / 2, canvas.height / 2);
  }
  
  // Render each region
  if (imageConfig.regions) {
    for (const region of imageConfig.regions) {
      renderRegion(ctx, region, vars);
    }
  }
  
  return canvas.toDataURL('image/png');
}

/**
 * Render a single region onto the canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} region - Region configuration
 * @param {Object} vars - Variable values
 */
function renderRegion(ctx, region, vars) {
  const style = region.style || {};
  const fontSize = style.fontSize || 16;
  const fontFamily = style.fontFamily || 'Arial';
  const color = style.color || '#000000';
  const align = style.align || 'left';
  const backgroundColor = style.backgroundColor || null;
  
  // Replace variables in template
  const text = replaceVariables(region.template, vars);
  
  // Set font and color
  ctx.font = `${fontSize}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  
  // Calculate text position based on alignment
  let x = region.x;
  if (align === 'center') {
    x = region.x + region.width / 2;
  } else if (align === 'right') {
    x = region.x + region.width;
  }
  
  // Draw background if specified
  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(region.x, region.y, region.width, region.height);
    ctx.fillStyle = color;
  }
  
  // Draw text
  ctx.fillText(text, x, region.y);
}

/**
 * Create an empty image configuration
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @returns {Object} - Image configuration
 */
export function createEmptyImageConfig(width = 600, height = 400) {
  return {
    src: '',
    width,
    height,
    regions: []
  };
}

/**
 * Add a region to an image configuration
 * @param {Object} imageConfig - Image configuration
 * @param {Object} region - Region to add
 * @returns {Object} - Updated image configuration
 */
export function addRegion(imageConfig, region) {
  const newRegion = {
    id: region.id || `region_${Date.now()}`,
    x: region.x || 0,
    y: region.y || 0,
    width: region.width || 100,
    height: region.height || 30,
    template: region.template || '',
    style: {
      fontSize: 16,
      fontFamily: 'Arial',
      color: '#000000',
      align: 'left',
      ...region.style
    }
  };
  
  return {
    ...imageConfig,
    regions: [...(imageConfig.regions || []), newRegion]
  };
}

/**
 * Update a region in an image configuration
 * @param {Object} imageConfig - Image configuration
 * @param {string} regionId - Region ID to update
 * @param {Object} updates - Properties to update
 * @returns {Object} - Updated image configuration
 */
export function updateRegion(imageConfig, regionId, updates) {
  return {
    ...imageConfig,
    regions: imageConfig.regions.map(r => 
      r.id === regionId ? { ...r, ...updates } : r
    )
  };
}

/**
 * Remove a region from an image configuration
 * @param {Object} imageConfig - Image configuration
 * @param {string} regionId - Region ID to remove
 * @returns {Object} - Updated image configuration
 */
export function removeRegion(imageConfig, regionId) {
  return {
    ...imageConfig,
    regions: imageConfig.regions.filter(r => r.id !== regionId)
  };
}

/**
 * Convert a file to base64 data URL
 * @param {File} file - File to convert
 * @returns {Promise<string>} - Base64 data URL
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default {
  loadImage,
  replaceVariables,
  renderDynamicImage,
  createEmptyImageConfig,
  addRegion,
  updateRegion,
  removeRegion,
  fileToBase64
};
