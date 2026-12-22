# PlayFair – Sports Fan Predictions

## Overview

PlayFair is a full-stack sports fan community that allows users to browse matchups, create accounts, and save predictions about how games might turn out. The inherited project was adapted into a non-wagering application focused on fan participation.

Live application: https://playfair-capstone.onrender.com

## System Architecture

The application uses a three-tier architecture:

- **Frontend:** React and Vite handle the user interface, routing, authentication forms, and prediction interactions.
- **Backend:** Express provides REST API endpoints, authentication, authorization, and input validation.
- **Database:** SQLite stores users, leagues, games, and predictions through parameterized SQL queries.

For deployment, Express serves the compiled React frontend, allowing both the frontend and backend to operate as a single web service.

## Technology Decisions

React was retained because the inherited project already used component-based development. An alternative would have been vanilla JavaScript, but React made managing authentication and interactive interface states easier.

Express was retained because its routing and middleware structure separated HTTP handling from business logic.

SQLite was chosen over PostgreSQL because the application has a relatively small dataset and does not require a separate database server. PostgreSQL would provide better scalability for larger production workloads but would introduce additional configuration and hosting requirements.

## Data Model

The database consists of four tables: User, League, Game, and Prediction.

League and Game have a one-to-many relationship. Predictions reference both users and games through foreign keys. A unique constraint on user_id and game_id prevents duplicate predictions from the same user for a particular game.

This relational structure improves consistency and reduces duplicated information, although retrieving related data sometimes requires additional SQL queries.

## Security

Passwords are hashed using bcrypt before being stored. JWT authentication protects restricted endpoints, with tokens expiring after one hour.

Ownership checks prevent users from modifying resources belonging to other users. Parameterized SQL queries protect against SQL injection, while generic error responses reduce unnecessary disclosure of internal server information.

The JWT signing secret is stored outside version control.

## Testing Strategy

The application uses three complementary testing approaches:

- Vitest: Three unit tests verify game validation.
- Supertest: Three integration tests verify API responses, authentication, and saving predictions.
- Playwright: One end-to-end test verifies registration, login, saving a prediction, and retrieving it through the interface.

All seven tests passed locally. Automated tests use isolated in-memory SQLite databases to avoid modifying development data.

A GitHub Actions workflow was configured to build the application and execute the tests on every push.

## Local Setup

1. Install the frontend and backend dependencies using npm install in their respective directories.
2. Create server/.env containing a securely generated JWT_SECRET.
3. Run npm run db:init from the server directory.
4. Run npm start from the server directory.
5. Run npm run dev from the client directory.

## Deployment

The application is hosted on Render as a single Node.js web service.

Root directory: module3handoff

Build command:
cd client && npm install && npm run build && cd ../server && npm install

Start command:
cd server && npm run db:init && node index.js

The Node.js version is 26.13.0. The JWT secret is configured using the hosting platform's environment variables.

## Known Limitations

- The free hosting instance can experience cold starts and lose SQLite data when restarted.
- Game records are seeded examples rather than a live sports feed.
- Authentication tokens are stored in React memory, so refreshing requires logging in again.
- Dependency audit warnings require further investigation before production use.
- Additional automated tests and production security improvements would be beneficial.

## Lessons Learned

One significant challenge was that the Playwright test failed because Express was serving an outdated frontend build. By examining the test's page snapshot, I identified that the previous game detail component was still being served. Rebuilding React resolved the issue.

Deployment also exposed a difference between the local and cloud environments. The local server expected a .env file, while the hosting platform supplied environment variables directly. Adjusting the startup command resolved the deployment failure.

These experiences taught me the importance of testing the production build, separating environment configuration from source code, and examining error logs rather than making changes based on assumptions.


--12/21/26 update

#PlayFair Sports Bet Website
**Authors:** Daniel Beauchemin, Zachary Roy

To run the back end
cd module3handoff/server
npm start

To run the front end
cd module3handoff/client
npm run dev

### Reflection 10-16-26
### Semantic Structure & Accessibility Decisions
Our structural decisions prioritized more strict HTML5 semantics over common `<div>` containers to help with landmark boundaries and better document clarity. Structural areas are defined through `<header>`,`<nav>`,`<main>`,`<section>`, and `<footer>`.  For visually impaired users reliant on screen readers, the branding graphic uses explicit `alt` text, while the primary content area is isolated with the `aria-label="main"`. Our search counter (`#count`) which will automatically broadcast updated match counts to screen readers when the DOM updates during user input, which shifts the focus away from input controls for visually impaired. We are also planning on implementing more aria-labels later on.

### Layout Decisions: Flexbox vs CSS Grid
We decided to split up our layout tools based on what each does best: Flexbox for our one-direction rows, and CSS Grid for multi-column areas.
For the controls sections(the search bar and category dropdown), Flexbox was the best choice. We wrapped it in `.controls` and added `flex-wrap:wrap`.  That way, on wider desktop screens, the search input and dropdown will sit next to each other on the same line.  However, on smaller mobile screens, the dropdown will drop to the second row instead of squishing together or breaking up.
The navigation header, on the other hand, gave us a real headache with Flexbox. We originally wanted our header links to sit centered directly underneath our logo. But when we tried using Flexbox, the links kept shifting around and wouldn't stay centered right under the brand image. After trying to force it with flex-properties, we switched `.site-header` over to CSS Grid instead. By using `display:grid` with `justify-content:center` and `align-items:center`, Grid now forced the logo and links into a single centered column.
Finally, for the games container('.cards') we chose CSS Grid because it handles cards in two dimensions much better than Flexbox. We set up media queries so mobile phones get 1 column, tablets get 2 columns, and desktop screens get 3 columns. This keeps all cards uniform.

### Known Bugs/Issues
The CSS doesn't show on the index page, we tried to get this working but it wouldn't load the CSS or image for the logo.


When implementing the JavaScript, we wanted our cards to have different things appear in the meta text depending on whether or not they had a bet, and what team they bet on, originally we were going to simply replace the `meta.textContent = ...` with a few if statements, but when adding the eventListener to change the bet when clicked, it would require repetitive code, so we moved the meta.textContent portion into its own function and passed each card to it when needed. We also ran into an issue with implementing the category selection, as we were originally trying to put the OR statement outside of the `.filter`, when we should have had the OR inside the `.filter`. 

### Request-Response Analysis
For the request-response cycle we used a simple GET https://localhost:5173/api/games after deleting our first entry. In our request-headers we can see a `Connection: keep-alive` to keep the connection open if we send multiple pieces of data. Our response is a 200 OK which means that the request has succeeded and we can see from our payload that we receive the correct data: a .json containing all of our original dictionary, minus a removed entry, in this case is entry id=1. If we had altered the data before deleting the entry(increasing/decreasing bet), that updated data would show in this payload, confirming that our data is up-to-date. Because this is the GET request, we don't see the state change directly, but looking at the before and after, we have removed entry id=1 from our dictionary containing all of our games, so the state of the whole site has changed.


### Relational Data Model Rationale

When inheriting this project, the original backend stored its game data in a JavaScript array. This means that any changes made to the data would be lost whenever the server restarted. To fix this, I implemented SQLite into the project with a complete overfaul of the controler(services/teamlist.js),routes(games.js), modifications to api.js since some functions were broken such as the create game and update game and redid return of Gamelist.jsx to incorperate design of how data is stored in the db. Team1 & Team 2 instead of hometeam and awayteam etc...

In sql decided to separate the data into two tables, Game and League. Each game has its own primary key and a foreign key referencing the League table. This creates a one-to-many relationship where one league can contain multiple games.

One reason for separating these tables was to maintain data consistency and reduce redundancy. If league names were stored directly in every game record, capitalization differences or typos could introduce inconsistencies. Additionally, changing a league's name would require updating multiple records rather than a single record in the League table.

A trade-off with this approach is that retrieving game information requires more complex SQL queries using JOIN statements. However, I believe the improved referential integrity and potential for future expansion outweigh the additional complexity. For example, additional league information could be introduced without duplicating it across every game.

The backend now performs CRUD operations through parameterized SQL queries using the rows() and run() functions. This provides persistent storage while maintaining the existing separation between the Express routes and service functions.

## Security

### A01:2021 – Broken Access Control
The POST, PUT, and DELETE endpoints require JWT authentication. Newly created game records are associated with the authenticated user's ID. Ownership checks prevent users from modifying or deleting records that they do not own, returning a 403 Forbidden response.

### A02:2021 – Cryptographic Failures
Passwords are hashed using bcrypt with a cost factor of 12 before being stored in SQLite. Plaintext passwords are not stored in the database or returned in API responses. During login, bcrypt compares the supplied password against the stored hash.

### A03:2021 – Injection
Database operations use parameterized SQL queries through the rows() and run() functions. Request values are passed separately using question mark placeholders instead of being concatenated into SQL statements. This prevents user-supplied values from being interpreted as executable SQL.

### A05:2021 – Security Misconfiguration
Unexpected server errors return generic messages rather than exposing internal stack traces. Detailed errors are logged on the server for debugging. Express's X-Powered-By header is also disabled to reduce unnecessary disclosure of framework information.

## JWT Authentication Strategy

Users register through POST /auth/register and authenticate through POST /auth/login. Successful login returns a signed JWT using the HS256 algorithm with a one-hour expiration period.

Protected endpoints require the token through the Authorization: Bearer header. Missing, invalid, or expired tokens return 401 Unauthorized. Authenticated users attempting to modify records they do not own receive 403 Forbidden.

Refresh tokens are not implemented. Users must log in again when their token expires. The JWT signing secret is stored in an environment variable and excluded from version control.

## Current Limitations

Authentication is implemented at the API level and tested using HTTP requests. The React frontend does not yet implement a login interface or automatically attach authentication tokens. Original sample game records are public and unowned.

## Updated Backend Setup

1. Navigate to the server folder.
2. Run npm install.
3. Create a local .env file containing JWT_SECRET with a securely generated random value.
4. Run npm run db:reset to initialize SQLite.
5. Run npm start.

The database reset command deletes existing records and recreates the sample data.