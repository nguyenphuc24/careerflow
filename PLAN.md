# CareerFlow — Complete Backend + DevOps Project Plan

> **Mission:** Build a portfolio-grade job and internship tracking platform with strong backend engineering fundamentals, then evolve it into a production-style service with automated delivery, observability, reliability practices, and reproducible infrastructure.
>
> **Primary career outcome:** Be able to demonstrate skills relevant to Backend Intern / Junior Backend Engineer roles while building credible practical experience for a later transition toward DevOps, Cloud Engineering, or SRE.

---

## 0. Project principles and success criteria

### Product

CareerFlow helps students and early-career applicants organize their job-search process:

- Manage a personal profile.
- Save companies and job opportunities.
- Track applications and their status history.
- Schedule interviews and follow-up tasks.
- Receive reminders and notifications.
- Search, filter, and review application progress through a dashboard.

### Engineering principles

1. **Backend quality comes first.** Do not trade backend correctness for infrastructure tools or a large feature count.
2. **Build a modular monolith first.** Keep clear module boundaries without introducing microservices prematurely.
3. **Solve real problems before adding technology.** Redis, a message broker, Kubernetes, and cloud services must have a reason.
4. **Test important behavior.** Especially authorization, transactions, concurrent updates, retries, and recovery.
5. **Make operations repeatable.** A deployment should not depend on undocumented manual steps.
6. **Measure before optimizing.** Use query plans and load tests rather than guessing.
7. **Document evidence.** Keep architecture decisions, runbooks, test reports, and incident/experiment reports in the repository.

### Target architecture

| Area | Initial technology | Introduce when useful |
|---|---|---|
| Backend | Go, Chi | Additional Go libraries only when needed |
| Database | PostgreSQL, pgx | Read replicas or advanced tuning only when justified |
| Frontend | React, TypeScript, Vite | TanStack Query after basic data fetching is understood |
| Authentication | Secure password hashing, short-lived access token and refresh/session strategy | External identity provider if required |
| Cache | None initially | Redis for measured caching or coordination needs |
| Background work | PostgreSQL-backed job table and Go worker | Dedicated queue/broker if workload justifies it |
| Containers | Docker, Docker Compose | Kubernetes only after operational need is demonstrated |
| Proxy / TLS | Nginx | Managed load balancer if needed |
| CI/CD | GitHub Actions | Deployment environments and approvals |
| Metrics | Prometheus, Grafana | OpenTelemetry for distributed tracing |
| Logs | Structured Go logs | Loki for centralized log aggregation |
| Infrastructure | Linux VM | Terraform and cloud resources |
| Load testing | k6 | More advanced performance tooling if needed |

### What “completed” means

The final project should demonstrate that you can:

- Design and implement a meaningful Go API.
- Model relational data and write effective SQL.
- Enforce authentication, authorization, and ownership boundaries.
- Implement correct transactions and concurrency behavior.
- Test backend behavior at unit and integration levels.
- Build and run the application reproducibly with containers.
- Deploy it to a Linux environment through an automated pipeline.
- Monitor service health, errors, latency, and resource usage.
- Back up and restore the database.
- Diagnose a failure and execute a documented recovery or rollback.
- Explain architectural trade-offs and why technologies were or were not introduced.

Use synthetic or non-sensitive demo data in public environments. Keep credentials and secrets out of Git.

---

# Phase 0 — Product definition, planning, and repository setup

**Goal:** Define a small product that can be completed end to end.

## 0.1 Define the MVP

### User stories

- [ ] As a user, I can register, log in, and log out.
- [ ] As a user, I can sign in with my Google account.
- [ ] As a user, I can manage my profile.
- [ ] As a user, I can create and manage companies.
- [ ] As a user, I can save job opportunities.
- [ ] As a user, I can create an application for a job.
- [ ] As a user, I can update an application's status.
- [ ] As a user, I can see the status-change history.
- [ ] As a user, I can schedule interviews.
- [ ] As a user, I can create follow-up tasks.
- [ ] As a user, I can filter and search my applications.
- [ ] As a user, I can view a basic dashboard.

Keep the first release focused. Do not start with collaboration, social features, recommendation engines, or multiple organizations.

## 0.2 Define business rules

- [ ] A user can only access records they own.
- [ ] An application must belong to a valid user and job.
- [ ] Application status transitions must follow documented rules.
- [ ] Every successful status change creates a history event.
- [ ] A failed multi-step operation must not leave partial data.
- [ ] Duplicate records must be prevented where the product rules require uniqueness.
- [ ] Date/time values must use a consistent storage and display convention.
- [ ] Deleting or archiving related records must have explicit behavior.

## 0.3 Initial data model

Suggested tables:

- `users`
- `user_identities` (external sign-in: provider + subject, unique together)
- `companies`
- `jobs`
- `applications`
- `application_events`
- `interviews`
- `tasks`
- `notification_jobs` (introduced with background processing)

For each table, document:

- Primary key.
- Foreign keys.
- Required and optional fields.
- Unique and check constraints.
- Created/updated timestamps.
- Ownership relationship.
- Expected query patterns and likely indexes.

## 0.4 Repository and workflow

- [ ] Create a Git repository.
- [ ] Add `README.md`.
- [ ] Add `.gitignore`.
- [ ] Add `.env.example` with placeholder values only.
- [ ] Create `backend/`, `frontend/`, `docs/`.
- [ ] Define branch and pull-request conventions.
- [ ] Use small, understandable commits.
- [ ] Create an initial architecture diagram.
- [ ] Record important choices as Architecture Decision Records (ADRs).

### Exit criteria

- [ ] MVP scope and user stories are documented.
- [ ] ERD and key business rules are documented.
- [ ] Repository can be cloned and the project purpose is clear.
- [ ] No real credentials or secrets are committed.

---

# Phase 1 — Go and backend foundations

**Goal:** Build a maintainable Go HTTP API with a clear request-to-database flow.

## 1.1 Go fundamentals in project context

- [ ] Packages and module organization.
- [ ] Structs, methods, interfaces, and composition.
- [ ] Error handling and error wrapping.
- [ ] Pointers and value semantics.
- [ ] Slices, maps, and common data structures.
- [ ] Context propagation and cancellation.
- [ ] Goroutines, channels, and synchronization basics.
- [ ] `defer` and resource cleanup.
- [ ] Standard library HTTP, JSON, time, and testing packages.

Do not try to use every Go feature. Learn each concept when it solves a real problem in the application.

## 1.2 HTTP API foundation

- [ ] Initialize Go module.
- [ ] Set up Chi router.
- [ ] Add route grouping and middleware.
- [ ] Implement JSON request decoding and response encoding.
- [ ] Validate request bodies and path/query parameters.
- [ ] Define a consistent error response format.
- [ ] Use appropriate HTTP status codes.
- [ ] Add request ID middleware.
- [ ] Add structured request logging.
- [ ] Add request size limits and sensible timeouts.
- [ ] Implement `/health/live` and `/health/ready`.

## 1.3 Suggested backend structure

```text
backend/
├── cmd/
│   └── api/
│       └── main.go
├── internal/
│   ├── config/
│   ├── domain/
│   ├── handler/
│   ├── middleware/
│   ├── repository/
│   ├── service/
│   └── platform/
├── migrations/
├── tests/
├── go.mod
└── Dockerfile
```

Keep the structure proportional to the codebase. Avoid creating abstractions that have no current use.

## 1.4 Configuration

- [ ] Load configuration from environment variables.
- [ ] Validate required configuration at startup.
- [ ] Separate local, test, staging, and production configuration.
- [ ] Never hard-code credentials.
- [ ] Avoid logging secrets or tokens.

### Exit criteria

- [ ] API starts from a documented command.
- [ ] Routes, middleware, configuration, and error handling are understandable.
- [ ] Health endpoints behave correctly.
- [ ] Basic handlers have tests.

---

# Phase 2 — PostgreSQL, data modeling, and core business API

**Goal:** Build the core product with correct relational data and business behavior.

## 2.1 PostgreSQL foundations

- [ ] Relational modeling and normalization basics.
- [ ] Primary keys and foreign keys.
- [ ] `NOT NULL`, `UNIQUE`, `CHECK`, and default constraints.
- [ ] One-to-one, one-to-many, and many-to-many relationships where appropriate.
- [ ] Joins, grouping, aggregation, subqueries, and CTEs.
- [ ] Transactions and ACID properties.
- [ ] Indexes: B-tree and composite indexes.
- [ ] Query planning with `EXPLAIN`.
- [ ] Query measurement with `EXPLAIN ANALYZE`.
- [ ] Connection pooling and pool configuration.

## 2.2 Database integration

- [ ] Connect Go to PostgreSQL using `pgx`.
- [ ] Create versioned SQL migrations.
- [ ] Apply migrations during local setup.
- [ ] Define repository methods around actual use cases.
- [ ] Use parameterized SQL.
- [ ] Handle `no rows`, constraint violations, and connection errors.
- [ ] Keep transaction ownership clear.
- [ ] Add integration tests using a real PostgreSQL test database.

## 2.3 Implement core modules

### Users and authentication

- [ ] Register user.
- [ ] Hash passwords with bcrypt or another appropriate password-hashing algorithm.
- [ ] Login.
- [ ] Logout/session invalidation strategy.
- [ ] Access-token/session expiration.
- [ ] Refresh-token rotation or another documented session-renewal strategy.
- [ ] Password change.
- [ ] Prevent account enumeration where practical.
- [ ] Apply rate limits to sensitive authentication endpoints.

### Google sign-in (OpenID Connect)

- [ ] Use the Authorization Code flow with PKCE; request only `openid email profile`.
- [ ] Validate `state` and `nonce`.
- [ ] Verify the ID token on the backend: signature, issuer, audience, expiry.
- [ ] Identify Google users by the `sub` claim, not by email.
- [ ] Do not auto-link to an existing account by matching email; require the user to log in first, then link.
- [ ] Allow `users.password_hash` to be empty for Google-only accounts.
- [ ] After sign-in, issue CareerFlow's own session/tokens.
- [ ] Block unlinking the last remaining sign-in method.
- [ ] Keep the client secret out of Git.
- [ ] Test invalid tokens and account-linking cases.

### Companies and jobs

- [ ] Create, read, update, and archive companies.
- [ ] Create, read, update, and archive job records.
- [ ] Search by title and company.
- [ ] Filter by location, employment type, and source.
- [ ] Add pagination and sorting.
- [ ] Enforce ownership rules.

### Applications

- [ ] Create an application.
- [ ] Retrieve application details.
- [ ] Update application information.
- [ ] Change application status.
- [ ] Cancel or archive an application.
- [ ] List applications with filtering and pagination.
- [ ] Retrieve application status history.

### Interviews and tasks

- [ ] Create and update interviews.
- [ ] Reschedule or cancel interviews.
- [ ] Create and complete follow-up tasks.
- [ ] Filter tasks by due date and completion state.

### Dashboard

- [ ] Count applications by status.
- [ ] Show upcoming interviews.
- [ ] Show overdue follow-up tasks.
- [ ] Show recent status changes.
- [ ] Avoid N+1 query patterns.

## 2.4 Transactional status changes

A status change should be one atomic business operation:

1. Verify the authenticated user owns the application.
2. Load and validate the current status.
3. Check whether the requested transition is allowed.
4. Update the application.
5. Insert an `application_events` row.
6. Commit the transaction.

- [ ] Implement this operation transactionally.
- [ ] Test rollback when event insertion fails.
- [ ] Ensure an unauthorized user cannot change another user's application.
- [ ] Document valid status transitions.

### Exit criteria

- [ ] Core modules work through HTTP.
- [ ] Migrations can create a clean database.
- [ ] Database constraints protect important invariants.
- [ ] Multi-step operations use appropriate transactions.
- [ ] Common query paths are documented and indexed based on evidence.

---

# Phase 3 — Backend security, correctness, and testing

**Goal:** Make the backend defensible in a technical interview and safer to operate.

## 3.1 Authentication and authorization

- [ ] Explain authentication vs authorization.
- [ ] Choose and document a session/token strategy.
- [ ] Verify token signature, issuer/audience where applicable, and expiry.
- [ ] Store password hashes only.
- [ ] Enforce authorization in backend services or repository access paths—not only in the UI.
- [ ] Enforce record ownership for every private resource.
- [ ] Add role-based permissions only if the product needs roles.
- [ ] Avoid leaking sensitive data in responses and logs.
- [ ] Add security-focused tests.

## 3.2 API quality

- [ ] Consistent naming and resource design.
- [ ] Consistent error codes and response structure.
- [ ] Request validation.
- [ ] Pagination limits and maximum page size.
- [ ] Sorting allowlist to avoid unsafe dynamic SQL.
- [ ] Idempotent behavior where appropriate.
- [ ] API versioning strategy documented, even if the first version uses `/api/v1`.
- [ ] OpenAPI documentation.
- [ ] CORS policy configured for known frontend origins.
- [ ] Security headers at the proxy/application boundary where appropriate.

## 3.3 Testing strategy

- [ ] Unit tests for domain and service logic.
- [ ] Repository integration tests against PostgreSQL.
- [ ] HTTP handler tests.
- [ ] Authentication and authorization tests.
- [ ] Transaction rollback tests.
- [ ] Validation and boundary tests.
- [ ] Tests for pagination and filtering.
- [ ] Tests for concurrent update behavior.
- [ ] Test fixtures and cleanup strategy.
- [ ] Avoid relying only on mocks for database correctness.

## 3.4 Quality tooling

- [ ] `gofmt`.
- [ ] `go vet`.
- [ ] A suitable Go linter.
- [ ] Race detector for relevant tests (`go test -race`).
- [ ] Frontend lint and TypeScript checks.
- [ ] Dependency updates reviewed regularly.
- [ ] No secrets in repository history.

### Exit criteria — Backend Core readiness gate

Do not move the main focus to DevOps until you can demonstrate:

- [ ] You can explain the API and database design.
- [ ] Authentication and resource ownership are enforced.
- [ ] Important operations are transactionally correct.
- [ ] Tests cover critical business rules.
- [ ] You can explain indexes and inspect a query plan.
- [ ] Errors and logs are useful for debugging.
- [ ] A clean database can be built from migrations.

At this point, start applying for relevant Backend Intern roles if the rest of your interview preparation is ready. Do not wait for the entire DevOps roadmap.

---

# Phase 4 — Advanced backend engineering

**Goal:** Add depth beyond CRUD while keeping the application a modular monolith.

## 4.1 Concurrency control

- [ ] Understand race conditions and lost updates.
- [ ] Add a `version` field to selected records.
- [ ] Implement optimistic locking for application updates.
- [ ] Understand when `SELECT ... FOR UPDATE` is appropriate.
- [ ] Learn transaction isolation and practical anomalies.
- [ ] Test simultaneous updates.
- [ ] Return a clear conflict response when an update is stale.

Example optimistic update:

```sql
UPDATE applications
SET status = $1,
    version = version + 1,
    updated_at = NOW()
WHERE id = $2
  AND user_id = $3
  AND version = $4;
```

Check the affected-row count and distinguish a stale version from other failures where possible.

## 4.2 Background jobs and notifications

Start with a PostgreSQL-backed job table rather than immediately adding a message broker.

- [ ] Create notification job records.
- [ ] Implement a Go worker loop.
- [ ] Use context cancellation and graceful worker shutdown.
- [ ] Claim jobs safely so multiple workers do not process the same job simultaneously.
- [ ] Add retry count and next-attempt time.
- [ ] Use exponential backoff with a maximum delay.
- [ ] Make job processing idempotent.
- [ ] Record job success and failure.
- [ ] Define a terminal-failure or dead-letter state.
- [ ] Add tests for retries, duplicate delivery, and worker shutdown.

Potential notification use cases:

- Upcoming interview reminder.
- Follow-up task reminder.
- Application status notification.

For the portfolio version, a simulated email provider or local notification log is sufficient. Do not make the project depend on a paid external service.

## 4.3 Redis — only after a clear use case

Possible use cases:

- Cache read-heavy dashboard aggregates.
- Rate limiting across multiple API instances.
- Short-lived coordination data.

Tasks:

- [ ] Measure a database-backed endpoint first.
- [ ] Add Redis only for a specific bottleneck or requirement.
- [ ] Define TTL and invalidation behavior.
- [ ] Handle cache misses and Redis unavailability.
- [ ] Ensure the database remains the source of truth.
- [ ] Compare latency and resource use before and after.

## 4.4 Search and query performance

- [ ] Measure representative search queries.
- [ ] Add indexes based on query plans.
- [ ] Evaluate PostgreSQL full-text search if needed.
- [ ] Avoid premature adoption of a separate search engine.
- [ ] Record baseline and improved query timings.
- [ ] Document trade-offs.

## 4.5 Resilience patterns

- [ ] Set request and database timeouts.
- [ ] Use bounded retries only for transient failures.
- [ ] Avoid retrying non-idempotent operations blindly.
- [ ] Apply rate limiting to expensive or sensitive endpoints.
- [ ] Define behavior when Redis or a notification provider is unavailable.
- [ ] Add graceful degradation where appropriate.

### Exit criteria — Strong Junior Backend target

- [ ] Concurrent updates do not silently overwrite each other.
- [ ] Background jobs can retry safely.
- [ ] Duplicate job execution does not duplicate side effects.
- [ ] At least one measured query optimization is documented.
- [ ] Failure behavior is explicit and tested.
- [ ] You can explain the trade-offs of each advanced feature.

---

# Phase 5 — Frontend integration and complete product experience

**Goal:** Make CareerFlow usable end to end without allowing frontend work to distract from backend quality.

## 5.1 Frontend foundations

- [ ] TypeScript basics: types, interfaces, unions, generics.
- [ ] React components, props, state, and effects.
- [ ] Forms and client-side validation.
- [ ] Routing.
- [ ] API client organization.
- [ ] Loading, empty, and error states.
- [ ] Authentication state handling.
- [ ] TanStack Query after understanding basic request flows.

## 5.2 Screens

- [ ] Registration and login.
- [ ] Dashboard.
- [ ] Application list and filters.
- [ ] Application detail and status history.
- [ ] Company and job management.
- [ ] Interview list/calendar.
- [ ] Follow-up task list.
- [ ] Profile/settings.

## 5.3 End-to-end verification

- [ ] Complete the main workflow in a browser.
- [ ] Verify the API remains the authority for validation and authorization.
- [ ] Handle expired sessions cleanly.
- [ ] Prevent duplicate form submissions.
- [ ] Test empty and error states.
- [ ] Test on desktop and a narrow viewport.
- [ ] Remove mock data from completed workflows.

### Exit criteria

- [ ] A demo user can complete the core workflow.
- [ ] Frontend and backend run together locally.
- [ ] Important UI flows use real API data.
- [ ] API security does not depend on frontend restrictions.

---

# Phase 5B — Browser extension (after the MVP works end to end)

**Goal:** Let users add jobs and emails from the page they are viewing, without server-side crawling or mailbox access.

## 5B.1 Foundations

- [ ] Build a Manifest V3 extension using content scripts.
- [ ] Use minimal permissions (`activeTab`, `scripting`); read a page only after the user clicks.
- [ ] Give the extension its own expiring, revocable token.
- [ ] Reuse the existing API; validate all page content and never render it as raw HTML (XSS).

## 5B.2 Save a job posting

- [ ] Read JSON-LD `JobPosting` data when the page provides it.
- [ ] Fall back to page title, URL, and selected text.
- [ ] Show an editable form before saving.
- [ ] Normalize URLs and enforce uniqueness per user to prevent duplicates.

## 5B.3 Attach an email to an application

- [ ] Read the open email on Gmail web; fall back to selected text.
- [ ] Let the user choose the application; suggest one by sender domain.
- [ ] Change status only after user confirmation, using the same transition rules as the web app.
- [ ] Prevent the same email from being attached twice.

### Exit criteria

- [ ] A job can be saved from a real recruitment page.
- [ ] An email can be attached to an application and appears in its history.
- [ ] Duplicate clicks do not create duplicate records.

---

# Phase 6 — Production readiness and Linux operations

**Goal:** Turn the application into a service that can be deployed and operated on a Linux server.

## 6.1 Docker

- [ ] Write a multi-stage Dockerfile for the Go API.
- [ ] Build a frontend production image or static bundle.
- [ ] Run PostgreSQL as a separate service.
- [ ] Create Docker Compose for local development.
- [ ] Create a production-oriented Compose configuration.
- [ ] Use persistent volumes for database data.
- [ ] Configure container health checks.
- [ ] Run application containers as non-root where practical.
- [ ] Pin image versions.
- [ ] Keep secrets out of image layers.
- [ ] Understand container networks, volumes, ports, and resource limits.
- [ ] Add `.dockerignore`.

## 6.2 Linux fundamentals

- [ ] Processes and signals.
- [ ] Users, groups, permissions, and file ownership.
- [ ] System logs and service inspection.
- [ ] Disk, memory, and CPU inspection.
- [ ] Networking tools and listening ports.
- [ ] Firewall basics.
- [ ] SSH key-based access.
- [ ] Process exit codes and service restart behavior.
- [ ] Shell scripting for repeatable operational tasks.

## 6.3 Nginx, DNS, and HTTPS

- [ ] Configure Nginx as a reverse proxy.
- [ ] Route frontend and API traffic.
- [ ] Understand DNS records and domain resolution.
- [ ] Configure TLS certificates.
- [ ] Redirect HTTP to HTTPS.
- [ ] Configure proxy timeouts and request size limits.
- [ ] Verify headers and forwarded client information.
- [ ] Restrict exposed ports to what the service needs.

## 6.4 Database operations

- [ ] Run migrations as an explicit release step.
- [ ] Create automated PostgreSQL backups.
- [ ] Store backups separately from the database volume.
- [ ] Define retention.
- [ ] Test restore into a separate database.
- [ ] Verify row counts or key records after restore.
- [ ] Document recovery steps.
- [ ] Understand backup limitations and acceptable data-loss window.

## 6.5 Application runtime

- [ ] Graceful shutdown on termination signal.
- [ ] HTTP read/write/idle timeouts.
- [ ] Database pool limits.
- [ ] Readiness vs liveness checks.
- [ ] Startup validation for required configuration.
- [ ] Structured logs with request IDs.
- [ ] Clear behavior when database dependencies are unavailable.

### Exit criteria

- [ ] Application runs on a Linux VM/server.
- [ ] A restart does not erase persistent database data.
- [ ] HTTPS works.
- [ ] Backup and restore have been tested.
- [ ] Deployment and recovery steps are documented.
- [ ] Secrets are not committed or baked into images.

---

# Phase 7 — CI/CD and release engineering

**Goal:** Automate quality checks, image creation, staging deployment, and controlled production releases.

## 7.1 Continuous Integration

Create GitHub Actions workflows for pull requests:

- [ ] Check Go formatting.
- [ ] Run `go vet`.
- [ ] Run backend unit tests.
- [ ] Run PostgreSQL integration tests.
- [ ] Run race tests where appropriate.
- [ ] Run frontend lint and TypeScript checks.
- [ ] Build backend and frontend.
- [ ] Build Docker images.
- [ ] Cache dependencies safely.
- [ ] Fail the workflow when a required check fails.

## 7.2 Image build and registry

- [ ] Build immutable, versioned images.
- [ ] Tag images with commit SHA and release version.
- [ ] Push images to a container registry.
- [ ] Avoid deploying mutable `latest` tags.
- [ ] Keep a known-good previous image.

## 7.3 Staging deployment

- [ ] Create a staging environment.
- [ ] Store deployment credentials as protected secrets.
- [ ] Deploy the selected image to staging.
- [ ] Run health checks.
- [ ] Run smoke tests against key endpoints.
- [ ] Verify migrations and application compatibility.
- [ ] Keep staging configuration separate from production.

## 7.4 Production release

- [ ] Require an explicit approval before production deployment.
- [ ] Record the deployed commit and image version.
- [ ] Check service health after release.
- [ ] Keep a rollback procedure.
- [ ] Avoid destructive schema changes without a migration plan.
- [ ] Use expand-and-contract migration patterns for incompatible schema changes.
- [ ] Document failed deployment handling.

## 7.5 Rollback drill

- [ ] Deploy a known-good release.
- [ ] Deploy a test release that fails a smoke check in staging.
- [ ] Detect the failure.
- [ ] Roll back to the known-good image.
- [ ] Verify health and core workflows.
- [ ] Record how long recovery took and what could be improved.

### Exit criteria

- [ ] Pull requests run automated checks.
- [ ] Main-branch changes produce versioned images.
- [ ] Staging deployment is repeatable.
- [ ] Production release is controlled.
- [ ] Rollback has been tested, not merely documented.

---

# Phase 8 — Observability, SRE practices, and reliability experiments

**Goal:** Detect, investigate, and recover from service problems using evidence.

## 8.1 Metrics

Expose application metrics and collect them with Prometheus.

Track at minimum:

- [ ] Request rate.
- [ ] HTTP error rate.
- [ ] Request latency, including p50 and p95.
- [ ] Database connection pool usage.
- [ ] Go goroutine count.
- [ ] CPU and memory usage.
- [ ] Container restarts.
- [ ] Disk usage.
- [ ] Background job queue depth and failure count.

## 8.2 Dashboards and alerts

- [ ] Configure Prometheus scraping.
- [ ] Build Grafana service overview dashboard.
- [ ] Add API latency and error panels.
- [ ] Add host/container resource panels.
- [ ] Add database and worker panels.
- [ ] Alert on service unavailability.
- [ ] Alert on sustained elevated error rate.
- [ ] Alert on sustained high latency.
- [ ] Alert on disk or memory pressure.
- [ ] Avoid noisy alerts; document what action each alert requires.

## 8.3 Logs and traces

- [ ] Use structured JSON logs.
- [ ] Include request ID and relevant operation identifiers.
- [ ] Never log passwords, tokens, or unnecessary personal data.
- [ ] Add Loki when logs from multiple components need centralized search.
- [ ] Explore OpenTelemetry traces for request paths that cross components.
- [ ] Correlate logs, metrics, and traces where practical.

## 8.4 Controlled reliability experiments

Run experiments only in local or staging environments.

| Experiment | Observe | Evidence |
|---|---|---|
| Stop the API container | Health check and recovery behavior | Logs and dashboard |
| Make PostgreSQL unavailable | API failure behavior and recovery | Test output and logs |
| Introduce a failing staging release | Smoke-test detection and rollback | CI/CD run |
| Generate controlled traffic with k6 | Throughput, p95 latency, errors | Load-test report |
| Limit container memory | Resource behavior and alerts | Metrics |
| Stop a background worker | Queue growth and recovery | Worker metrics/logs |
| Restore a database backup | Data recovery correctness | Restore report |

For every experiment, write an incident/experiment report:

1. Scenario and expected behavior.
2. Actual impact.
3. How the issue was detected.
4. Investigation steps.
5. Root cause.
6. Recovery.
7. Preventive action.
8. Evidence (logs, metrics, test output, screenshots).

## 8.5 Define simple service objectives

For a portfolio project, define realistic objectives rather than claiming production-grade availability:

- [ ] Define a target availability measurement window.
- [ ] Define a latency objective for selected API endpoints.
- [ ] Define what counts as an error.
- [ ] Measure the objective using collected metrics.
- [ ] Document limitations of the small test environment.

### Exit criteria

- [ ] You can answer “Is the service healthy?” using metrics.
- [ ] You can investigate a failed request using logs.
- [ ] You can identify latency and error trends.
- [ ] Alerts detect basic service and resource problems.
- [ ] Several controlled failure and recovery experiments are documented.

---

# Phase 9 — Infrastructure as Code, cloud, and measured scaling

**Goal:** Recreate infrastructure consistently and learn scaling from measured requirements.

Only begin after the application is deployed, automated, and observable.

## 9.1 Terraform and infrastructure

- [ ] Learn Terraform providers, resources, variables, outputs, and state.
- [ ] Define a small cloud environment as code.
- [ ] Separate staging and production variables/state.
- [ ] Protect remote state.
- [ ] Review plans before applying changes.
- [ ] Avoid storing secrets in Terraform state where possible.
- [ ] Document how to create and destroy the environment.
- [ ] Keep cloud spending controlled and remove unused resources.

## 9.2 Load testing and bottleneck analysis

- [ ] Create representative k6 scenarios.
- [ ] Establish a baseline.
- [ ] Measure throughput, p95 latency, and error rate.
- [ ] Inspect CPU, memory, database connections, and query timings.
- [ ] Identify the bottleneck before changing architecture.
- [ ] Apply one optimization at a time.
- [ ] Compare results before and after.
- [ ] Document test limits and methodology.

## 9.3 Scaling concepts

- [ ] Stateless API design.
- [ ] Multiple API instances.
- [ ] Load balancing and health-based routing.
- [ ] Database connection limits.
- [ ] Database indexing and query optimization.
- [ ] Cache behavior and invalidation.
- [ ] Background worker concurrency.
- [ ] Resource requests and limits.
- [ ] Failure modes when a dependency is unavailable.

## 9.4 Kubernetes decision gate

Do not add Kubernetes solely to list it on a CV. Consider it only when you can explain the operational need.

Before adopting it, be comfortable with:

- Containers and image lifecycle.
- Linux processes and networking.
- Reverse proxies and load balancing.
- Health checks and graceful shutdown.
- CI/CD and immutable releases.
- Metrics, logs, and resource management.

If you proceed:

- [ ] Deploy a small version to a local learning cluster first.
- [ ] Define Deployment, Service, ConfigMap, and Secret usage.
- [ ] Add readiness and liveness probes.
- [ ] Set resource requests and limits.
- [ ] Configure rolling updates and rollback.
- [ ] Add ingress only when needed.
- [ ] Monitor the cluster and application.
- [ ] Document why Kubernetes improves this deployment over the simpler alternative.

### Exit criteria

- [ ] Infrastructure can be recreated from code.
- [ ] Load tests have a documented baseline.
- [ ] Scaling decisions are supported by measurements.
- [ ] You can explain why the chosen infrastructure is proportionate to the project.

---

# Phase 10 — Portfolio packaging and job-readiness review

**Goal:** Make the work easy for an interviewer or reviewer to understand and verify.

## 10.1 Repository quality

- [ ] Clear README with product overview and screenshots.
- [ ] Architecture diagram.
- [ ] ERD.
- [ ] Local development instructions.
- [ ] API documentation.
- [ ] Environment variable reference.
- [ ] Docker and deployment instructions.
- [ ] CI/CD workflow explanation.
- [ ] Monitoring dashboard examples.
- [ ] Backup/restore runbook.
- [ ] Rollback runbook.
- [ ] Load-test methodology and results.
- [ ] Incident/experiment reports.
- [ ] ADRs explaining important trade-offs.

## 10.2 Demo readiness

- [ ] Provide a demo environment if practical.
- [ ] Use synthetic sample data.
- [ ] Provide a safe demo account or scripted setup.
- [ ] Ensure the demo does not expose secrets or private data.
- [ ] Record a short walkthrough video if useful.
- [ ] Ensure the service can be rebuilt from the documented process.

## 10.3 Backend interview preparation

Be ready to explain and defend:

- [ ] Go project structure and interface choices.
- [ ] HTTP request lifecycle and middleware.
- [ ] Authentication vs authorization.
- [ ] Password hashing and token/session lifecycle.
- [ ] SQL schema, indexes, and query plans.
- [ ] ACID and transaction boundaries.
- [ ] Isolation levels and concurrent updates.
- [ ] Optimistic vs pessimistic locking.
- [ ] Idempotency and retry behavior.
- [ ] Background worker design.
- [ ] Unit vs integration tests.
- [ ] Error handling and observability.
- [ ] Performance bottlenecks and measured optimizations.

## 10.4 DevOps interview preparation

Be ready to explain:

- [ ] Docker image vs container.
- [ ] Dockerfile layers and multi-stage builds.
- [ ] Compose networks and volumes.
- [ ] Reverse proxy and TLS.
- [ ] CI vs CD.
- [ ] How the pipeline deploys a release.
- [ ] Secrets and environment configuration.
- [ ] Health checks and graceful shutdown.
- [ ] Logs vs metrics vs traces.
- [ ] Backup vs restore and recovery objectives.
- [ ] Rollback strategy.
- [ ] Load testing and resource limits.
- [ ] Why/when Terraform or Kubernetes is appropriate.

---

# 11. Suggested repository layout at maturity

```text
careerflow/
├── backend/
│   ├── cmd/
│   ├── internal/
│   │   ├── config/
│   │   ├── domain/
│   │   ├── handler/
│   │   ├── middleware/
│   │   ├── repository/
│   │   ├── service/
│   │   └── platform/
│   ├── migrations/
│   ├── tests/
│   └── Dockerfile
├── frontend/
│   ├── src/
│   └── Dockerfile
├── deploy/
│   ├── compose/
│   ├── nginx/
│   ├── monitoring/
│   └── scripts/
├── infra/
│   └── terraform/
├── .github/
│   └── workflows/
├── docs/
│   ├── product/
│   ├── architecture/
│   ├── decisions/
│   ├── operations/
│   ├── incidents/
│   └── performance/
├── .env.example
└── README.md
```

Create folders as they become useful; do not add empty directories just to imitate a large production repository.

---

# 12. Documentation templates

## Architecture Decision Record

```markdown
# ADR-0001: <Decision title>

## Status
Proposed / Accepted / Superseded

## Context
What problem or constraint are we addressing?

## Decision
What did we choose?

## Alternatives
What other options did we consider?

## Consequences
What are the benefits, costs, and risks?
```

## Operations runbook

```markdown
# <Operation name>

## Purpose
What does this procedure achieve?

## Preconditions
What must be true before starting?

## Procedure
1. ...
2. ...

## Verification
How do we know it worked?

## Recovery
What should we do if it fails?
```

## Incident / experiment report

```markdown
# <Incident or experiment title>

## Scenario
What did we test or what failed?

## Impact
What was affected?

## Detection
Which metric, log, or test exposed it?

## Investigation
What evidence did we collect?

## Root cause
What caused the behavior?

## Resolution
How did we recover?

## Prevention
What will we change?

## Evidence
Links to logs, dashboards, CI runs, or test reports.
```

---

# 13. Priority guide: what to build first

When time is limited, use this order:

1. Go API and PostgreSQL fundamentals.
2. Authentication, authorization, and ownership isolation.
3. Transactions and business correctness.
4. Unit and integration tests.
5. Core product workflows and frontend integration.
6. Concurrency control and background jobs.
7. Docker and Linux deployment.
8. CI/CD and rollback.
9. Backup/restore and operational runbooks.
10. Metrics, logs, alerts, and reliability experiments.
11. Load testing and measured optimization.
12. Terraform and cloud infrastructure.
13. Kubernetes only if justified.

Do not delay applying for Backend Intern / Junior opportunities until every phase is complete. The Backend Core readiness gate is the first reasonable application milestone; later phases strengthen the portfolio and support a DevOps/SRE direction.

---

# 14. First 14 days — execution checklist

## Week 1

- [ ] Create repository and README.
- [ ] Write MVP user stories and business rules.
- [ ] Draw the initial ERD.
- [ ] Initialize Go module and Chi server.
- [ ] Load configuration from environment variables.
- [ ] Connect PostgreSQL using `pgx`.
- [ ] Add the first migration.
- [ ] Implement liveness and readiness endpoints.
- [ ] Implement one vertical slice: create and list applications.

## Week 2

- [ ] Add users and authentication foundation.
- [ ] Enforce user ownership in application queries.
- [ ] Implement application status transitions.
- [ ] Insert status history in the same transaction.
- [ ] Add unit tests for status rules.
- [ ] Add PostgreSQL integration tests.
- [ ] Add filtering and pagination.
- [ ] Document local setup and API examples.
- [ ] Review code and tests before adding more endpoints.

At the end of the first two weeks, the goal is a small, correct vertical slice—not a large number of unfinished features.

---

## Final rule

**Build a strong backend. Make the product usable. Operate it on Linux. Automate delivery. Observe and recover from failures. Recreate and scale infrastructure only when the evidence justifies it.**

CareerFlow should tell one coherent engineering story: you can build the service, understand its data and failure modes, deploy it safely, and operate it with evidence.
