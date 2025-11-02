// Add this to src/routes/index.js

// Search routes
router.get('/api/search', async (req, res) => {
    const query = req.query.q?.toLowerCase() || '';
    if (query.length < 2) {
        return res.json([]);
    }

    try {
        const results = [];

        // Search Accounts
        const accounts = await Account.findAll();
        accounts.forEach(account => {
            if (account.AccountName.toLowerCase().includes(query) ||
                account.Industry?.toLowerCase().includes(query)) {
                results.push({
                    type: 'Account',
                    title: account.AccountName,
                    description: `${account.Industry || 'N/A'} • ${account.NumberOfEmployees || 0} employees`,
                    url: `/web/accounts/${account.AccountID}`
                });
            }
        });

        // Search Contacts
        const contacts = await Contact.findAll();
        contacts.forEach(contact => {
            if (contact.FirstName.toLowerCase().includes(query) ||
                contact.LastName.toLowerCase().includes(query) ||
                contact.Email.toLowerCase().includes(query)) {
                results.push({
                    type: 'Contact',
                    title: `${contact.FirstName} ${contact.LastName}`,
                    description: `${contact.Title || 'N/A'} • ${contact.Email}`,
                    url: `/web/contacts/${contact.ContactID}`
                });
            }
        });

        // Search Leads
        const leads = await Lead.findAll();
        leads.forEach(lead => {
            if (lead.FirstName.toLowerCase().includes(query) ||
                lead.LastName.toLowerCase().includes(query) ||
                lead.Company.toLowerCase().includes(query)) {
                results.push({
                    type: 'Lead',
                    title: `${lead.FirstName} ${lead.LastName}`,
                    description: `${lead.Company} • ${lead.Status}`,
                    url: `/web/leads/${lead.LeadID}`
                });
            }
        });

        // Search Opportunities
        const opportunities = await Opportunity.findAll();
        opportunities.forEach(opportunity => {
            if (opportunity.Name.toLowerCase().includes(query)) {
                results.push({
                    type: 'Opportunity',
                    title: opportunity.Name,
                    description: `${opportunity.Stage} • $${opportunity.Amount}`,
                    url: `/web/opportunities/${opportunity.OpportunityID}`
                });
            }
        });

        // Search Cases
        const cases = await Case.findAll();
        cases.forEach(case_ => {
            if (case_.Subject.toLowerCase().includes(query)) {
                results.push({
                    type: 'Case',
                    title: case_.Subject,
                    description: `${case_.Status} • Priority: ${case_.Priority}`,
                    url: `/web/cases/${case_.CaseID}`
                });
            }
        });

        // Search Knowledge Articles
        const articles = await KnowledgeArticle.findAll();
        articles.forEach(article => {
            if (article.Title.toLowerCase().includes(query) ||
                article.Content.toLowerCase().includes(query)) {
                results.push({
                    type: 'Knowledge Article',
                    title: article.Title,
                    description: `${article.Category} • ${article.Status}`,
                    url: `/web/articles/${article.ArticleID}`
                });
            }
        });

        res.json(results.slice(0, 10)); // Limit to top 10 results
    } catch (error) {
        res.status(500).json({ message: 'Error performing search', error: error.message });
    }
});
