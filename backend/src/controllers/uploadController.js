const cloudinary = require('../config/cloudinary');

async function subirImagen(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No se envió ninguna imagen' });

    const resultado = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'restaurante-cafe/productos', resource_type: 'image' },
        (err, result) => (err ? reject(err) : resolve(result))
      );
      stream.end(req.file.buffer);
    });

    res.json({ url: resultado.secure_url, public_id: resultado.public_id });
  } catch (err) { next(err); }
}

module.exports = { subirImagen };