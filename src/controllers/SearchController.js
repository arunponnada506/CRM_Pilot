const Account = require('../models/Account');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const Opportunity = require('../models/Opportunity');

class SearchController {
    async search(req, res) {
        try {
            const query = req.query.q || '';
            
            if (!query) {
                return res.render('search', { query: '', results: [] });
            }

            // Search in parallel across all entities
            const [accounts, contacts, leads, opportunities] = await Promise.all([
                Account.search(query),
                Contact.search(query),
                Lead.search(query),
                Opportunity.search(query)
            ]);

            // Format results
            const results = [
                ...accounts.map(account => ({
                    type: 'Account',
                    title: account.name,
                    description: `${account.industry || ''} • ${account.location || ''}`,
                    url: `/accounts/${account.id}`
                })),
                ...contacts.map(contact => ({
                    type: 'Contact',
                    title: `${contact.firstName} ${contact.lastName}`,
                    description: `${contact.title || ''} at ${contact.company || ''}`,
                    url: `/contacts/${contact.id}`
                })),
                ...leads.map(lead => ({
                    type: 'Lead',
                    title: `${lead.firstName} ${lead.lastName}`,
                    description: `${lead.company || ''} • ${lead.status || ''}`,
                    url: `/leads/${lead.id}`
                })),
                ...opportunities.map(opp => ({
                    type: 'Opportunity',
                    title: opp.name,
                    description: `${opp.amount ? '$' + opp.amount : ''} • ${opp.stage || ''}`,
                    url: `/opportunities/${opp.id}`
                }))
            ];

            // Sort results by relevance (you can implement custom sorting logic here)
            results.sort((a, b) => {
                // Simple sorting by title match score
                const aScore = a.title.toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
                const bScore = b.title.toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
                return bScore - aScore;
            });

            res.render('search', { query, results });
        } catch (error) {
            console.error('Search error:', error);
            res.status(500).render('error', { 
                message: 'An error occurred while searching',
                error: error
            });
        }
    }
}

module.exports = new SearchController();
