const multer = require('multer');

// Guarda el archivo en memoria (buffer), nunca en disco: se sube directo a Cloudinary.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const permitidos = ['image/jpeg', 'image/png', 'image/webp'];
    if (!permitidos.includes(file.mimetype)) {
      return cb(new Error('Formato de imagen no permitido (usa jpg, png o webp)'));
    }
    cb(null, true);
  },
});

module.exports = upload;