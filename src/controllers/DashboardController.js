const Account = require('../models/Account');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const Opportunity = require('../models/Opportunity');

class DashboardController {
    async getDashboard(req, res) {
        try {
            const [
                accountCount,
                contactCount,
                leadCount,
                opportunities
            ] = await Promise.all([
                Account.count(),
                Contact.count(),
                Lead.count(),
                Opportunity.findRecent()
            ]);

            // Calculate total opportunity value
            const totalOpportunityValue = opportunities.reduce((sum, opp) => sum + (opp.Amount || 0), 0);

            res.render('dashboard', {
                user: req.session.user,
                stats: {
                    accountCount,
                    contactCount,
                    leadCount,
                    opportunityCount: opportunities.length,
                    totalOpportunityValue
                },
                recentOpportunities: opportunities
            });
        } catch (error) {
            console.error('Dashboard error:', error);
            res.status(500).render('error', {
                message: 'Error loading dashboard',
                error: error
            });
        }
    }
}

module.exports = new DashboardController();
