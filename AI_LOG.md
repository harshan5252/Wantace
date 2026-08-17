\# AI\_LOG.md



\## AI Tools Used



I used ChatGPT as an AI development assistant during the implementation of this project.



I used AI primarily for:



\- Understanding the assignment requirements and breaking the work into implementation steps.

\- Debugging frontend and backend errors.

\- Reviewing Express routes and authentication middleware.

\- Helping identify issues with API requests and database connectivity.

\- Checking React routing and frontend integration.

\- Improving code structure and understanding unfamiliar implementation details.

\- Creating and reviewing documentation such as DECISIONS.md and README.md.



AI was used as an assistant rather than as a replacement for understanding the code. I reviewed the generated suggestions, tested them locally, and modified them when they did not match the project requirements.



\## Example of AI Output That Needed Correction



During development, an AI-generated implementation did not work correctly with the project's actual API/backend setup. The frontend initially displayed a "Failed to fetch" error because the backend API was not reachable from the frontend at that point.



I investigated the issue using the browser and terminal instead of assuming the generated code was correct. I checked the backend server, MongoDB connection, API routes, and frontend API requests. After correcting the backend/frontend connection and running the services separately, the estimator was able to communicate with the API successfully.



I also verified protected admin endpoints separately to ensure that authentication was actually being enforced rather than simply accepting the AI-generated implementation.



\## Code I Wrote or Substantially Reworked



I substantially worked on and verified the core application flow myself, including:



\- Express server setup and API integration.

\- MongoDB configuration and connection.

\- Configuration and lead data models.

\- Authentication middleware and protected admin routes.

\- Configuration retrieval and update functionality.

\- Server-side estimate calculation.

\- React estimator integration with the backend configuration API.

\- Admin login and dashboard integration.

\- Configuration editing in the owner panel.

\- Lead retrieval and display.

\- Testing the application through the browser and terminal.



AI suggestions were reviewed and adapted to the actual project structure rather than being copied without verification.



\## Verification



I verified the application by running both the frontend and backend locally, testing the estimator flow, logging into the owner panel, changing configuration values, and checking that leads and configuration data were retrieved from MongoDB.



The main goal of using AI was to accelerate development and debugging while retaining understanding and ownership of the resulting code.

