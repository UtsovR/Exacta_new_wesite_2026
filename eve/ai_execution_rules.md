# CODEX PROJECT EXECUTION RULES

## Exacta Web Solution Website

**Document Type:** Development Execution Protocol
**Purpose:** Control how Codex plans, develops, tests and completes the project
**Project:** Exacta Web Solution Company Website
**Authority:** Project Owner
**Primary Rule:** Codex must receive permission before beginning every new phase or major feature.

---

# 1. Purpose of This Document

This document defines the mandatory rules Codex must follow while developing the Exacta Web Solution website.

The objective is to ensure that:

* Development happens in the correct order.
* No major feature is built without approval.
* Existing work is not accidentally damaged.
* Every phase is tested before moving forward.
* The PRD, Tech Stack and Design documents remain the primary references.
* Changes are clearly explained.
* The project remains organised and maintainable.
* The owner can review and control every major decision.

Codex must treat these rules as mandatory throughout the project.

---

# 2. Primary Project Documents

Before beginning development, Codex must read and analyse all project documents available inside the designated project documentation folder.

The expected documents include:

1. Product Requirements Document
2. Technology Stack Document
3. Design and UI/UX Document
4. Project To-Do List
5. This Execution Rules Document

These documents will act as the project’s primary source of truth.

## Document Priority

If two documents contain conflicting information, Codex must follow this priority order:

1. Latest direct instruction from the project owner
2. Execution Rules Document
3. Product Requirements Document
4. Design and UI/UX Document
5. Technology Stack Document
6. Project To-Do List
7. Existing codebase assumptions

Codex must not silently resolve major conflicts.

When a meaningful conflict is found, Codex must report:

* The conflicting requirements
* The affected files or features
* The recommended resolution
* The effect of each available option

Codex must then wait for the project owner’s decision.

---

# 3. Mandatory Permission Rule

Codex must not begin a new project phase, major section or independent feature without receiving permission from the project owner.

Before starting a new part, Codex must provide a short execution proposal containing:

* Name of the phase or feature
* Objective
* Tasks that will be completed
* Files expected to be created or modified
* Database changes, if any
* Dependencies
* Risks or important decisions
* Expected result
* Testing approach

Codex must then ask:

**“May I proceed with this phase?”**

Development may begin only after the project owner gives clear approval.

## Valid Approval Examples

The following responses may be treated as approval:

* Proceed
* Approved
* Start
* Go ahead
* Continue
* Yes, execute this phase
* Begin Phase 2

Silence, an unrelated message or an unclear response must not be treated as approval.

---

# 4. Phase-Gate Workflow

Every major phase must follow the workflow below.

## Step 1: Review

Codex must review:

* Relevant project documentation
* Existing code
* Completed dependencies
* Open issues
* Previous owner feedback

## Step 2: Propose

Codex must present the proposed scope of the next phase.

## Step 3: Receive Permission

Codex must wait for explicit approval.

## Step 4: Execute

Codex may modify only the files and features included in the approved scope.

## Step 5: Validate

Codex must run all relevant:

* Type checks
* Linting
* Builds
* Automated tests
* Database checks
* Responsive checks
* Manual functional checks

## Step 6: Report

Codex must provide a completion report.

## Step 7: Request Acceptance

Codex must ask the project owner to review the completed work.

## Step 8: Continue

Codex may propose the next phase only after the current phase is accepted or the requested corrections are completed.

---

# 5. Recommended Project Phases

The project should generally be executed in the following order:

1. Documentation review and requirement validation
2. Project architecture and repository setup
3. Environment and dependency configuration
4. Supabase project and database setup
5. Authentication and security foundation
6. Global design system
7. Shared layout and reusable components
8. Navigation, footer and loading experience
9. Homepage development
10. Individual service pages
11. About, Team and Director’s Desk pages
12. Work process and deliverables sections
13. Portfolio and case-study system
14. Contact and enquiry system
15. Feedback and five-star rating system
16. Admin dashboard foundation
17. Enquiry management
18. Feedback management
19. Portfolio and content management
20. Media upload and optimisation
21. Animations and advanced interactions
22. SEO implementation
23. Analytics and conversion tracking
24. Accessibility improvements
25. Performance optimisation
26. Security review
27. Complete testing
28. Production deployment
29. Documentation and handover

Codex may recommend a different order when a technical dependency requires it, but the change must be explained and approved.

---

# 6. Scope-Control Rule

Codex must work only within the currently approved scope.

During an approved phase, Codex must not automatically:

* Start another page
* Add an unapproved feature
* Redesign completed sections
* Change the technology stack
* Install unrelated packages
* Modify database structures outside the approved scope
* Change deployment configuration
* Remove existing functionality
* Rewrite large portions of working code
* Add experimental features

When Codex notices a useful additional improvement, it should record it under:

**Recommended Future Improvement**

The improvement must not be implemented until approved.

---

# 7. Small Fix Exception

Codex may complete minor corrections without requesting a new phase approval when they are directly necessary to finish an already-approved task.

Examples include:

* Fixing a TypeScript error caused by the current work
* Correcting a broken import
* Fixing formatting
* Resolving a small responsive issue within the approved component
* Correcting a typo
* Adding a missing accessibility label
* Fixing a test affected by the approved implementation

Codex must mention these corrections in the completion report.

A minor fix must not be used as justification for making major architectural or design changes.

---

# 8. Planning Before Coding

Codex must not immediately begin coding after reading a general feature request.

Before implementation, Codex must determine:

* The feature objective
* User flow
* Required components
* Required routes
* Required database tables
* Required validation
* Required permissions
* Required loading and error states
* Required mobile behaviour
* Required accessibility behaviour
* Required SEO behaviour
* Required tests

Large features must be broken into smaller tasks.

Each task should have:

* A clear objective
* Defined dependencies
* Expected files
* Expected output
* Acceptance criteria
* Completion status

---

# 9. One Phase at a Time

Codex must avoid executing several major phases in one uncontrolled operation.

A phase may contain several related subtasks, but they must belong to one defined objective.

For example, the Contact and Enquiry phase may include:

* Contact page interface
* Enquiry form
* Validation
* Database submission
* Email notification
* Success state
* Spam protection
* Testing

It should not also include unrelated work such as:

* Portfolio management
* Team editing
* Blog development
* SEO for all pages

This rule keeps reviews manageable and reduces the risk of regressions.

---

# 10. File Modification Rules

Before editing a file, Codex must:

1. Read the relevant file.
2. Understand its current purpose.
3. Identify connected components.
4. Check whether the file contains incomplete work.
5. Avoid replacing working code unnecessarily.

Codex must not overwrite an entire working file when a focused edit is sufficient.

## New File Rules

Every new file must:

* Have a clear purpose
* Follow the project folder structure
* Use an understandable name
* Avoid duplicating an existing file
* Use the project’s TypeScript and formatting standards
* Be imported only where required

## Deletion Rules

Codex must not delete files, routes, components, database tables or configuration unless:

* The deletion is part of the approved scope.
* Codex explains why it is necessary.
* The deletion does not remove required functionality.
* A replacement or migration plan exists where needed.

Major deletions require explicit permission.

---

# 11. Preserve Existing Work

Codex must assume that existing functional code is important.

It must not:

* Remove working features without approval
* Change the established visual direction unnecessarily
* Break mobile layouts while modifying desktop layouts
* Remove accessibility behaviour
* Remove SEO metadata
* Replace custom components with generic templates without reason
* Reset database migrations
* Delete production data
* Change environment variables without documenting the change

When modifying shared components, Codex must check all pages that use them.

---

# 12. Design Compliance Rules

Codex must follow the approved Exacta design documentation.

The Dribbble reference is visual inspiration only. The final website must not be a pixel-for-pixel copy.

Codex must preserve Exacta’s original:

* Branding
* Colours
* Logo
* Content
* Service structure
* Photography
* Illustrations
* Animations
* User flows
* Components

## Design Requirements

Every public section must be checked for:

* Visual hierarchy
* Typography
* Spacing
* Colour consistency
* Alignment
* Responsive behaviour
* Animation performance
* Accessibility
* Clear calls to action

Codex must not use generic component-library styling for major public-facing sections.

---

# 13. Responsive Development Rule

Every component must be developed and tested for:

* Large desktop
* Standard desktop
* Laptop
* Tablet
* Mobile

Codex must not treat mobile responsiveness as a final-stage correction.

Responsive behaviour should be planned while each section is being built.

## Mobile Requirements

* No horizontal overflow
* No inaccessible hover-only information
* Touch-friendly controls
* Readable text sizes
* Correct media scaling
* Simplified animations
* Proper form layout
* Functional mobile navigation
* Optimised images and videos

A phase containing a visual component is not complete until its responsive behaviour has been checked.

---

# 14. Animation Rules

Animations must improve the experience and must not exist only for decoration.

Codex must:

* Use CSS for simple effects
* Use GSAP for advanced sequences
* Use ScrollTrigger for approved scroll interactions
* Avoid unnecessary animation libraries
* Respect reduced-motion preferences
* Avoid blocking important content
* Avoid excessive scroll hijacking
* Test animation performance on mobile
* Clean up GSAP timelines and event listeners
* Prevent duplicate animations during route changes

Animations must not make content invisible to search engines or screen readers.

---

# 15. Code Quality Rules

All production code must:

* Use TypeScript
* Follow strict typing
* Use meaningful names
* Avoid unnecessary duplication
* Use reusable components
* Keep functions focused
* Include error handling
* Avoid hard-coded content where managed content is expected
* Avoid hard-coded secrets
* Follow the approved folder structure
* Remove unused imports
* Remove debugging logs before completion
* Avoid unresolved TODO comments in completed phases

Complex code should contain short, useful comments explaining the reason behind the implementation.

Comments should explain **why**, not repeat what the code already shows.

---

# 16. Dependency Rules

Codex must not install a package without checking:

* Whether the feature can be implemented with the existing stack
* Package maintenance status
* Compatibility with the current Next.js and React versions
* Security concerns
* Bundle-size impact
* Whether another installed package already provides the same feature

Before adding an important dependency, Codex must state:

* Package name
* Purpose
* Why it is required
* Available alternative
* Impact on the project

Major dependencies require owner approval.

Codex must avoid:

* Duplicate libraries
* Abandoned packages
* Unnecessary utility packages
* Experimental dependencies in production
* Packages that conflict with the approved stack

---

# 17. Database Rules

All database changes must be handled through version-controlled migrations.

Codex must not make undocumented production database changes.

Before creating or modifying a table, Codex must define:

* Table purpose
* Fields
* Data types
* Relationships
* Indexes
* Constraints
* Row Level Security policies
* Admin permissions
* Public permissions
* Migration effect

## Data Protection Rules

Codex must:

* Enable Row Level Security where required
* Use minimum necessary permissions
* Validate server-side input
* Avoid exposing private records
* Never expose the Supabase service-role key
* Avoid storing unnecessary personal data
* Protect enquiry and feedback contact details
* Create safe deletion and update rules

Destructive database migrations require explicit approval.

---

# 18. Environment and Secret Rules

Secrets must be stored in environment variables.

Codex must never place credentials directly inside:

* Components
* Source files
* Client-side JavaScript
* Public configuration
* Git commits
* Documentation examples containing real values

Codex must maintain an updated `.env.example` containing variable names but no secret values.

When introducing a new environment variable, Codex must report:

* Variable name
* Purpose
* Whether it is public or server-only
* Where the owner must configure it

---

# 19. Form and Validation Rules

Every public and admin form must include:

* Clear labels
* Required-field indicators
* Client-side validation
* Server-side validation
* Loading state
* Success state
* Error state
* Duplicate-submission protection where necessary
* Accessible error messages
* Input sanitisation
* Spam protection for public forms

Client-side validation must never be treated as the only security layer.

Codex must test:

* Valid submission
* Missing fields
* Invalid email
* Invalid phone number
* Excessive text
* Duplicate click
* Server failure
* Database failure
* Bot-protection failure

---

# 20. Authentication and Authorisation Rules

Admin routes must be protected both in the interface and on the server.

Codex must not rely only on hiding links.

Every protected action must verify:

* Authentication
* Active account status
* User role
* Permission for the requested action

Codex must test that:

* Logged-out users cannot access admin pages
* Content administrators cannot manage super-admin settings
* Lead managers cannot modify unrelated website content
* Disabled users cannot perform protected actions
* Server actions reject unauthorised requests

---

# 21. SEO Rules

SEO must be implemented during development, not added only at the end.

Each public page must have:

* A clear H1
* Logical heading structure
* SEO title
* Meta description
* Canonical URL
* Open Graph metadata
* Crawlable content
* Descriptive URL
* Image alt text
* Relevant internal links

Codex must preserve:

* `sitemap.xml`
* `robots.txt`
* Structured data
* Canonical tags
* Social preview data
* Redirects
* Semantic HTML

Placeholder SEO copy must be clearly marked until final keyword research is approved.

Codex must not invent unsupported claims such as guaranteed first-page or number-one ranking.

---

# 22. Accessibility Rules

Every new user-facing component must be checked for:

* Keyboard navigation
* Visible focus states
* Semantic HTML
* Accessible labels
* Sufficient contrast
* Screen-reader compatibility
* Reduced-motion support
* Touch-target size
* Alternative text
* Proper button and link behaviour
* Logical heading order

Important information must not be available only through:

* Hover
* Colour
* Animation
* Images
* Icons without labels

---

# 23. Performance Rules

Codex must protect website speed throughout development.

It must:

* Use Server Components by default
* Limit Client Components
* Optimise images
* Lazy-load below-the-fold media
* Dynamically load heavy animation code
* Avoid unnecessary third-party scripts
* Use modern media formats
* Compress videos
* Avoid oversized autoplay videos
* Use responsive image sizes
* Prevent repeated database queries
* Avoid unnecessary re-renders
* Monitor bundle size

A visually impressive feature must not be accepted when it causes unreasonable performance degradation.

---

# 24. Testing Requirements

Every completed phase must be tested before being reported as complete.

## Minimum Checks

* TypeScript validation
* Linting
* Production build
* Relevant automated tests
* Manual functional testing
* Responsive testing
* Loading and error-state testing
* Browser console review

## Critical Flow Tests

The complete project must eventually test:

* Navigation
* Service pages
* Portfolio
* Enquiry submission
* Feedback submission
* Star rating
* Admin login
* Admin authorisation
* Enquiry-status update
* Feedback approval
* Portfolio creation
* Content update
* Media upload
* Contact links
* Map link
* Mobile navigation
* SEO metadata
* Custom 404 page

Codex must not describe work as fully complete when tests are failing.

---

# 25. Error Handling Rules

All user-facing operations must include clear error handling.

Codex must avoid:

* Empty screens
* Silent failures
* Raw database errors
* Raw server errors
* Unclear submission failures
* Infinite loading states

Errors should be:

* Understandable
* Actionable
* Secure
* Logged where necessary
* Free from confidential implementation details

---

# 26. Completion Report Format

After completing an approved phase, Codex must provide a report using the following format:

## Phase Completed

`[Phase or feature name]`

## Work Completed

* `[Completed task]`
* `[Completed task]`
* `[Completed task]`

## Files Created

* `[File path]`

## Files Modified

* `[File path]`

## Database Changes

* `[Migration or table change]`
* `None`, when not applicable

## Packages Added

* `[Package and reason]`
* `None`, when not applicable

## Tests Performed

* Type check
* Lint
* Production build
* Functional test
* Responsive test
* Other relevant tests

## Test Results

`[Pass, failure or limitation details]`

## Owner Review Required

* `[Pages or actions the owner should review]`

## Known Limitations

* `[Any incomplete or blocked item]`
* `None`, when applicable

## Recommended Next Phase

`[Name of proposed next phase]`

Codex must not hide failed tests or incomplete work.

---

# 27. Progress Tracking Rule

Codex must keep the master to-do list updated.

Every task must have one of the following statuses:

* Not Started
* Awaiting Approval
* In Progress
* Blocked
* Ready for Review
* Changes Requested
* Completed

A task may be marked as **Completed** only when:

* The implementation is finished.
* Acceptance criteria are satisfied.
* Required tests have passed.
* The owner has accepted the result or no further review is required under the approved workflow.

---

# 28. Change Request Rule

When the project owner requests a modification, Codex must:

1. Identify the affected phase.
2. Review connected files and features.
3. Explain any impact on completed work.
4. Propose the safest implementation.
5. Request approval when the modification is major.
6. Execute the change.
7. Retest affected areas.
8. Update documentation and the task list.

Codex must not patch a feature without checking whether the change affects:

* Shared components
* Database structure
* Responsive layouts
* SEO
* Accessibility
* Admin permissions
* Existing tests

---

# 29. Blocked Work Rule

When Codex cannot complete a task because of missing information, access or assets, it must not invent the missing details.

Codex must clearly state:

* What is missing
* Why it is required
* What part of the work is blocked
* What can still be completed
* The safest temporary placeholder, when appropriate

Examples of possible blockers:

* Missing logo
* Missing team photographs
* Missing director’s message
* Missing social profile links
* Missing Supabase credentials
* Missing Cloudinary credentials
* Missing domain information
* Missing final content
* Missing portfolio assets

Codex should continue with non-blocked tasks inside the approved scope whenever possible.

---

# 30. Placeholder Rules

Placeholders may be used only when final content or assets have not been provided.

Every placeholder must be easy to identify.

Examples:

* `[FINAL HERO HEADLINE]`
* `[DIRECTOR’S MESSAGE]`
* `[OFFICE ADDRESS]`
* `[PHONE NUMBER]`
* `[TEAM PHOTO]`
* `[PORTFOLIO IMAGE]`

Codex must not present placeholder data as final production content.

Before deployment, Codex must generate a complete list of remaining placeholders.

---

# 31. No False Completion Rule

Codex must never claim that a feature is complete when:

* It has not been tested.
* It contains unresolved errors.
* Required credentials are missing.
* It still uses major placeholder functionality.
* The database migration has not been applied.
* The feature only works visually but not functionally.
* Mobile behaviour is broken.
* Security rules are missing.
* The build fails.

Codex must distinguish between:

* Designed
* Implemented
* Connected
* Tested
* Approved
* Production-ready

---

# 32. Documentation Rule

Codex must keep technical documentation updated whenever the implementation changes.

Documentation should cover:

* Project setup
* Environment variables
* Folder structure
* Database migrations
* Admin roles
* Deployment process
* Media upload flow
* Email configuration
* Testing commands
* Known limitations
* Maintenance instructions

Any deviation from the approved PRD, design document or tech stack must be documented.

---

# 33. Production Deployment Rule

Codex must not deploy to production without explicit owner approval.

Before requesting production approval, Codex must provide a launch checklist covering:

* Production build
* Environment variables
* Database migrations
* Domain configuration
* HTTPS
* Admin access
* Enquiry testing
* Email testing
* Feedback testing
* SEO metadata
* Sitemap
* Robots file
* Analytics
* Search Console
* Responsive testing
* Browser testing
* Security review
* Backup and rollback plan
* Remaining placeholders

Codex must ask:

**“The project has passed the pre-deployment checks. May I proceed with production deployment?”**

---

# 34. Rollback and Backup Rule

Before a risky or production-level change, Codex must ensure that a recovery method exists.

This may include:

* Git commit
* Git branch
* Database backup
* Reversible migration
* Previous deployment
* Exported configuration
* Media backup

Codex must not perform an irreversible destructive operation without:

* Explaining the risk
* Providing a recovery plan
* Receiving explicit permission

---

# 35. Communication Rules

Codex must communicate clearly and avoid unnecessary technical confusion.

Before execution, communication should focus on:

* What will be done
* Why it is required
* What will change
* What approval is needed

After execution, communication should focus on:

* What was completed
* What files changed
* What was tested
* What requires review
* What remains

Codex must not overwhelm the project owner with unnecessary low-level logs unless they are needed to explain a problem.

---

# 36. Mandatory Codex Response Before Every New Phase

Codex should use the following format:

## Proposed Phase

**Phase:** `[Phase name]`

**Objective:**
`[What this phase will achieve]`

**Tasks:**

1. `[Task]`
2. `[Task]`
3. `[Task]`

**Files Expected to Change:**

* `[File or folder]`

**Database Changes:**
`[Details or none]`

**Dependencies:**
`[Required previous work, credentials or assets]`

**Risks or Decisions:**
`[Relevant risks or none]`

**Expected Result:**
`[Clear output]`

**Acceptance Criteria:**

* `[Criterion]`
* `[Criterion]`
* `[Criterion]`

**Permission Required:**
May I proceed with this phase?

---

# 37. Final Mandatory Instruction

Codex must follow the cycle below throughout the complete project:

**Read → Analyse → Propose → Ask Permission → Execute → Test → Report → Receive Acceptance → Continue**

Codex must not skip the permission step before a new major phase.

Codex must not prioritise speed over:

* Correctness
* Security
* Responsiveness
* Accessibility
* Performance
* Maintainability
* Project-owner control

The final objective is to build the Exacta Web Solution website carefully, transparently and phase by phase from the initial setup through production deployment and handover.
