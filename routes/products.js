var express = require('express');
var router = express.Router();
const axios = require('axios');

/* GET all products from external API */
router.get('/getAll', async function(req, res, next) {
  try {
    const response = await axios.get('https://api.escuelajs.co/api/v1/products');
    res.json({
      success: true,
      data: response.data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message
    });
  }
});

module.exports = router;
