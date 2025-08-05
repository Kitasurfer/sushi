const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inputDir = path.join(__dirname, '../apps/web/public/images');
const outputDir = path.join(__dirname, '../apps/web/public/images/optimized');

// Создаем папку для оптимизированных изображений если её нет
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Функция для оптимизации изображений
async function optimizeImages() {
  try {
    // Создаем папку images если её нет
    if (!fs.existsSync(inputDir)) {
      fs.mkdirSync(inputDir, { recursive: true });
      console.log('📁 Создана папка для изображений:', inputDir);
    }

    const files = fs.readdirSync(inputDir);
    const imageFiles = files.filter(file => 
      /\.(jpg|jpeg|png|webp)$/i.test(file)
    );

    if (imageFiles.length === 0) {
      console.log('📷 Изображения для оптимизации не найдены');
      console.log('💡 Добавьте изображения в папку:', inputDir);
      return;
    }

    console.log(`🚀 Начинаем оптимизацию ${imageFiles.length} изображений...`);

    for (const file of imageFiles) {
      const inputPath = path.join(inputDir, file);
      const outputPath = path.join(outputDir, file);

      await sharp(inputPath)
        .resize(1920, 1080, { 
          fit: 'inside',
          withoutEnlargement: true 
        })
        .jpeg({ quality: 80 })
        .toFile(outputPath);

      console.log(`✅ Оптимизировано: ${file}`);
    }

    console.log('🎉 Оптимизация завершена!');
  } catch (error) {
    console.error('❌ Ошибка при оптимизации:', error.message);
  }
}

optimizeImages();
