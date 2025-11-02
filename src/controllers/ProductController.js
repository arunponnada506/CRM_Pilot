const Product = require('../models/Product');
const { validationResult } = require('express-validator');

class ProductController {
    async getAllProducts(req, res) {
        try {
            const products = await Product.findAll();
            res.json(products);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching products', error: error.message });
        }
    }

    async getProductById(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                return res.status(404).json({ message: 'Product not found' });
            }
            res.json(product);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching product', error: error.message });
        }
    }

    async getProductsByCategory(req, res) {
        try {
            const products = await Product.findByCategory(req.params.category);
            res.json(products);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching products by category', error: error.message });
        }
    }

    async getActiveProducts(req, res) {
        try {
            const products = await Product.findActive();
            res.json(products);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching active products', error: error.message });
        }
    }

    async createProduct(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const productId = await Product.create(req.body);
            res.status(201).json({ message: 'Product created successfully', productId });
        } catch (error) {
            res.status(500).json({ message: 'Error creating product', error: error.message });
        }
    }

    async updateProduct(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const result = await Product.update(req.params.id, req.body);
            if (result === 0) {
                return res.status(404).json({ message: 'Product not found' });
            }
            res.json({ message: 'Product updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating product', error: error.message });
        }
    }

    async deleteProduct(req, res) {
        try {
            const result = await Product.delete(req.params.id);
            if (result === 0) {
                return res.status(404).json({ message: 'Product not found' });
            }
            res.json({ message: 'Product deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting product', error: error.message });
        }
    }
}

module.exports = new ProductController();
