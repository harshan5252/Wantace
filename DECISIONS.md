\# DECISIONS.md



\## 1. Technology Stack



I chose a MERN-style architecture for this project.



\- Frontend: React with Vite

\- Backend: Node.js with Express.js

\- Database: MongoDB with Mongoose

\- Authentication: JWT-based authentication for the owner panel



React was chosen because the estimator needs to dynamically render questions and options received from the backend.



Express.js provides a simple REST API for configuration, estimates, authentication, and owner operations.



MongoDB was selected because the estimator configuration contains nested questions, options, modifiers, and pricing information. This structure maps naturally to MongoDB documents.



The configuration and pricing data are stored in the database rather than being hardcoded in the frontend. This allows an owner to change pricing or questions without modifying or redeploying the frontend.



\---



\## 2. Configuration-Driven Architecture



The main design decision was to make the estimator configuration database-driven.



The frontend does not define the roofing questions, options, or pricing rates itself. Instead, it requests the active configuration from:



GET /api/config



The backend retrieves the active configuration from MongoDB and sends the required public information to the frontend.



This means changes made through the owner panel can affect the public estimator without requiring a frontend code change.



\---



\## 3. Pricing Calculation



The estimate is calculated on the backend rather than in the browser.



The calculation uses the roof area, selected material, roof pitch, number of existing roofing layers, number of stories, and the modifiers stored in the active configuration.



The general calculation is based on:



1\. Determine the effective roof area using the configured waste factor.

2\. Determine the material cost using the selected material's rate.

3\. Apply additional costs or multipliers based on the customer's answers.

4\. Add the configured permit flat fee.

5\. Calculate the final estimate.

6\. Apply the configured range spread to produce the low and high estimate.



The pricing calculation is kept on the server so that proprietary pricing logic is not exposed to the browser and cannot be directly modified by the customer.



\---



\## 4. Configuration Versioning



Configuration changes create a new configuration version rather than modifying the active configuration in place.



The previous configuration is deactivated and a new active configuration is created with an incremented config\_version.



Leads store the configuration version that was used when their estimate was generated.



This allows an estimate to remain associated with the pricing configuration that produced it.



\---



\## 5. Authentication



The owner panel is protected by authentication.



Unauthenticated users should not be able to access protected configuration or lead-management endpoints.



The public estimator does not require authentication because it is intended for website visitors.



\---



\## 6. Scope Decisions



Because this project was designed to be completed within a limited development period, I deliberately kept the scope focused on the core business requirements.



I did not implement:



\- Complex role and permission management

\- Multi-tenancy

\- Advanced analytics

\- Payment processing

\- Full CRM functionality

\- Automated email marketing

\- Complex configuration history UI

\- Advanced reporting



The priority was to make the core estimator, backend calculation, authentication, configuration editing, and lead management work reliably.



\---



\## 7. Seed Data Decisions



The supplied seed configuration contained values that needed to be represented as numeric values for calculations.



Numeric configuration values such as multipliers, rates, waste factor, permit fee, and range spread are stored and processed as numbers.



The application also maintains configuration version information so that leads can be associated with the configuration used to calculate their estimate.



\---



\## 8. Questions I Would Ask Dale Before Production



Before deploying the application for real customers, I would clarify:



1\. What are the final production material prices?

2\. Are the current waste factor and permit fee accurate for all service areas?

3\. Should different cities or regions have different pricing?

4\. Should additional roofing conditions affect the estimate?

5\. What information should be required from a customer?

6\. Should leads be emailed or sent to another CRM?

7\. How long should customer lead information be retained?

8\. Who should have access to the owner panel?

9\. Should configuration changes require approval?

10\. What exact estimate range should be shown to customers?



\---



\## 9. What I Would Do With Another Week



With another week, I would focus on:



\- Adding automated tests for the calculation engine

\- Improving mobile responsiveness and visual design

\- Adding better validation and error messages

\- Adding configuration version history

\- Adding CSV export for leads

\- Improving lead-detail viewing

\- Adding production logging and monitoring

\- Deploying the application and testing it in a production environment

