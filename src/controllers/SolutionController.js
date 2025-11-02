const Solution = require('../models/Solution');
const { validationResult } = require('express-validator');

class SolutionController {
    async getAllSolutions(req, res) {
        try {
            const solutions = await Solution.findAll();
            res.json(solutions);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching solutions', error: error.message });
        }
    }

    async getSolutionById(req, res) {
        try {
            const solution = await Solution.findById(req.params.id);
            if (!solution) {
                return res.status(404).json({ message: 'Solution not found' });
            }
            res.json(solution);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching solution', error: error.message });
        }
    }

    async getSolutionsByStatus(req, res) {
        try {
            const solutions = await Solution.findByStatus(req.params.status);
            res.json(solutions);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching solutions by status', error: error.message });
        }
    }

    async getSolutionsByProduct(req, res) {
        try {
            const solutions = await Solution.findByProduct(req.params.productId);
            res.json(solutions);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching solutions by product', error: error.message });
        }
    }

    async getReviewedSolutions(req, res) {
        try {
            const solutions = await Solution.findReviewed();
            res.json(solutions);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching reviewed solutions', error: error.message });
        }
    }

    async createSolution(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const solutionId = await Solution.create(req.body);
            res.status(201).json({ message: 'Solution created successfully', solutionId });
        } catch (error) {
            res.status(500).json({ message: 'Error creating solution', error: error.message });
        }
    }

    async updateSolution(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const result = await Solution.update(req.params.id, req.body);
            if (result === 0) {
                return res.status(404).json({ message: 'Solution not found' });
            }
            res.json({ message: 'Solution updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating solution', error: error.message });
        }
    }

    async deleteSolution(req, res) {
        try {
            const result = await Solution.delete(req.params.id);
            if (result === 0) {
                return res.status(404).json({ message: 'Solution not found' });
            }
            res.json({ message: 'Solution deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting solution', error: error.message });
        }
    }
}

module.exports = new SolutionController();
