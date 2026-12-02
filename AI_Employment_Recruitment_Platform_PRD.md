# Product Requirements Document (PRD)
## AI-Powered Employment and Recruitment Platform

**Document status:** Initial product specification  
**Version:** 1.0  
**Date:** 1 December 2026  
**Product type:** Responsive web application  
**Working name:** To be determined

---

## 1. Product Overview

### 1.1 Product vision

Build a trusted, easy-to-use employment platform that connects employers seeking qualified people with job seekers looking for relevant opportunities. The platform will use structured profiles, job requirements, and AI-assisted matching to make recruitment and job discovery more relevant, transparent, and efficient.

The product is more than a conventional job board. It is a two-sided employment ecosystem with dedicated experiences for employers and job seekers, supported by an AI assistant.

### 1.2 Product positioning

**Talent meets opportunity. Intelligence makes the connection.**

The platform helps:
- Employers describe their hiring needs, discover relevant candidates, manage applications, and coordinate recruitment.
- Job seekers present their skills and experience, discover suitable jobs, apply, and manage their career search.
- Both groups communicate through a secure platform and receive useful AI assistance.

### 1.3 Problem statement

Recruitment can be slow and difficult for both sides:
- Employers may receive many applications that do not meet the actual role requirements.
- Job seekers often spend time applying for roles that do not fit their skills, experience, location, or salary expectations.
- Incomplete or poorly presented CVs can make it harder for capable candidates to demonstrate their value.
- Communication and application updates are often fragmented across email, messaging apps, and spreadsheets.
- Fraudulent job postings and unverified recruiters can undermine trust.

The platform addresses these problems through structured profiles, relevant matching, application management, communication tools, verification, and AI assistance.

---

## 2. Goals and Success Metrics

### 2.1 Product goals

1. Make it simple for employers to publish clear, complete job opportunities.
2. Help job seekers create useful professional profiles and find relevant roles.
3. Match candidates and vacancies using explainable, job-related criteria.
4. Give both user groups a clear view of recruitment and application progress.
5. Provide an AI assistant that saves time without making consequential hiring decisions.
6. Establish trust through employer verification, reporting, privacy, and moderation.
7. Build a responsive foundation that can grow into a broader career and recruitment ecosystem.

### 2.2 Success metrics

Initial targets should be treated as hypotheses and reviewed after launch.

| Metric | Definition | Initial target |
|---|---|---:|
| Registration completion | Users completing onboarding / users starting onboarding | 70%+ |
| Profile completion | Registered users completing required profile fields | 65%+ |
| Job post completion | Employers who start and successfully publish a job | 70%+ |
| Application conversion | Job detail views resulting in applications | Establish baseline; improve monthly |
| Match engagement | Users opening or saving a recommended match | 30%+ |
| Employer response rate | Applications receiving an employer status update | 60%+ |
| Time to first relevant match | Time from completed profile to first suitable recommendation | Under 24 hours where vacancies exist |
| User satisfaction | Positive rating after key workflows | 4/5 average |
| Fraud response time | Time to review a reported suspicious listing or account | Within 2 business days |

Metrics must be segmented by user type, job category, location, and acquisition channel. Avoid optimizing for application volume alone; relevance and quality matter.

---

## 3. Target Users and Roles

### 3.1 Job seeker

A person looking for full-time, part-time, contract, internship, temporary, freelance, or remote work.

**Needs**
- Create and maintain a professional profile.
- Upload or build a CV.
- Set job preferences, salary expectations, and location preferences.
- Discover relevant vacancies.
- Understand why a job is recommended.
- Apply and track application status.
- Receive messages and interview invitations.
- Get practical career guidance.

### 3.2 Employer / recruiter

A company, organization, business owner, or authorized recruiter seeking candidates.

**Needs**
- Create and verify an organization profile.
- Publish structured job vacancies.
- Define required and preferred qualifications.
- Find candidates who meet job-related criteria.
- Review applications and candidate profiles.
- Shortlist candidates and manage hiring stages.
- Communicate and schedule interviews.
- Collaborate with other authorized recruiters where applicable.

### 3.3 Platform administrator / moderator

An internal operator responsible for platform quality and safety.

**Needs**
- Review employer verification submissions.
- Moderate job posts and reported accounts.
- Handle user reports and disputes.
- Manage categories, skills, and platform settings.
- Monitor usage, matching quality, and system health.
- Review audit logs and enforce platform policies.

### 3.4 Account roles and permissions

A user may have a job-seeker account, an employer account, or both, subject to platform policy. Employer organization membership must be separate from an individual's personal profile. Organization owners can invite recruiters and assign permissions.

---

## 4. Scope

### 4.1 MVP — must-have

- Public landing page and informational pages.
- Registration, login, password reset, and email verification.
- Role selection and role-specific onboarding.
- Job seeker profiles and CV upload.
- Employer and organization profiles.
- Employer verification workflow.
- Job creation, editing, publishing, pausing, and closing.
- Job search, filters, job details, and saved jobs.
- Job applications and application status tracking.
- Employer applicant management and candidate profile viewing.
- Basic explainable job-to-candidate matching.
- In-app notifications and email notifications for important events.
- Basic secure messaging or a controlled contact workflow.
- AI assistant for guided help and content drafting, with usage limits.
- Admin tools for verification, moderation, and reports.
- Responsive, accessible interface.
- Privacy controls, consent, and account deletion/request process.

### 4.2 Post-MVP

- AI-assisted CV builder with downloadable PDF.
- Advanced semantic matching and personalized recommendations.
- Candidate comparison workspace.
- Interview scheduling and calendar integration.
- Interview preparation and practice.
- Salary insights based on reliable, sufficiently sized data.
- Employer analytics and recruitment funnel reporting.
- Video interview integration.
- Company reviews, with moderation and anti-abuse controls.
- Skills development recommendations and learning-resource links.
- WhatsApp notifications, subject to user consent and provider integration.
- Multiple recruiter seats and advanced organization permissions.

### 4.3 Out of scope for the first release

- Automated hiring or rejection decisions made solely by AI.
- Payroll, employee attendance, benefits administration, or HR management after hiring.
- Background checks performed without explicit consent and a compliant provider.
- Guaranteed employment outcomes.
- A public social network or unrestricted public CV directory.
- Paid placement or advertising until a transparent monetization policy is defined.

---

## 5. Core User Journeys

### 5.1 Job seeker onboarding

1. Visitor selects **Find a Job** or chooses the job-seeker role during registration.
2. User registers and verifies their email address.
3. User adds name, professional headline, location, contact preferences, skills, experience, education, and work preferences.
4. User optionally uploads a CV.
5. The platform extracts suggested information from the CV, where supported, and asks the user to review and confirm it.
6. User sets preferred roles, locations, work arrangements, and salary range.
7. The platform displays profile completeness and relevant vacancies.
8. User can edit, preview, and control the visibility of their profile.

### 5.2 Employer onboarding

1. Visitor selects **Hire Talent**.
2. User registers and verifies their email.
3. User creates an organization profile with company name, industry, website, location, and contact details.
4. User submits the information required for employer verification.
5. The platform shows verification status: Not submitted, Pending, Verified, or Action required.
6. Once permitted by policy, the employer creates and publishes a vacancy.
7. Employer receives relevant candidate recommendations and applications.

### 5.3 Employer creates a job

1. Employer selects **Post a Job**.
2. Employer enters role title, description, responsibilities, location, work arrangement, employment type, salary range (or marks it undisclosed), required skills, preferred skills, experience, education requirements (if genuinely relevant), and application deadline.
3. AI may suggest clearer wording or identify missing details.
4. Employer reviews and confirms all AI-generated content.
5. Platform validates required fields and displays a preview.
6. Employer publishes the job.
7. The job becomes searchable after any required moderation checks.

### 5.4 Job seeker discovers and applies

1. Job seeker opens recommended jobs or searches all vacancies.
2. User filters by role, location, salary, experience, work arrangement, employment type, and date posted.
3. User opens a job detail page and reviews the requirements and employer information.
4. The platform may show a match explanation and missing requirements.
5. User applies using their profile and selected CV, answers any employer-defined job-related questions, and confirms submission.
6. User receives confirmation and can track the application.

### 5.5 Employer reviews candidates

1. Employer opens a vacancy's applicant list.
2. Employer filters applicants by relevant skills, experience, application date, and status.
3. Employer reviews each candidate's profile and application.
4. Employer moves candidates through defined stages, adds private notes, and shortlists candidates.
5. Employer sends a message or interview invitation.
6. Candidate receives an update.
7. Employer records the final outcome and closes the vacancy when hiring is complete.

---

## 6. Functional Requirements

Priority definitions: **P0** = required for MVP; **P1** = important next release; **P2** = later enhancement.

### 6.1 Authentication and account management

| ID | Requirement | Priority |
|---|---|---|
| AUTH-01 | Users can register with email and password. | P0 |
| AUTH-02 | Users can verify email and reset forgotten passwords. | P0 |
| AUTH-03 | Users can select and manage their account role(s). | P0 |
| AUTH-04 | Users can edit profile and account settings. | P0 |
| AUTH-05 | Users can request account deletion and data export, subject to applicable law. | P0 |
| AUTH-06 | Support secure social sign-in if justified by user research. | P2 |
| AUTH-07 | Enforce role-based permissions on every protected action. | P0 |

### 6.2 Job seeker profiles

| ID | Requirement | Priority |
|---|---|---|
| SEEK-01 | Create a profile with name, headline, location, and professional summary. | P0 |
| SEEK-02 | Add skills, work history, education, certifications, and portfolio links. | P0 |
| SEEK-03 | Set desired roles, industries, locations, salary range, and work arrangement. | P0 |
| SEEK-04 | Upload, replace, and remove a CV in supported formats. | P0 |
| SEEK-05 | Control whether profile information is visible to employers. | P0 |
| SEEK-06 | Display a profile completion indicator and guidance. | P1 |
| SEEK-07 | Generate and download a formatted CV. | P1 |
| SEEK-08 | Maintain multiple CV versions for different roles. | P2 |

### 6.3 Employer and organization profiles

| ID | Requirement | Priority |
|---|---|---|
| EMP-01 | Create an organization profile with name, industry, description, location, and contact details. | P0 |
| EMP-02 | Add logo, website, and company information. | P0 |
| EMP-03 | Submit verification information and view verification status. | P0 |
| EMP-04 | Invite and manage organization recruiters with assigned permissions. | P1 |
| EMP-05 | Display a verification badge only after successful review. | P0 |
| EMP-06 | Edit organization details and manage team membership. | P1 |

### 6.4 Job management

| ID | Requirement | Priority |
|---|---|---|
| JOB-01 | Employers can create, preview, edit, publish, pause, and close vacancies. | P0 |
| JOB-02 | Job forms include role, description, responsibilities, skills, experience, location, work arrangement, employment type, salary, and deadline. | P0 |
| JOB-03 | Employers can mark required versus preferred qualifications. | P0 |
| JOB-04 | Job listings show publication date and closing date. | P0 |
| JOB-05 | Admins can review, hide, or remove suspicious or policy-violating jobs. | P0 |
| JOB-06 | Employers can duplicate a previous job post. | P1 |
| JOB-07 | Employers can view job performance metrics. | P1 |

### 6.5 Search and discovery

| ID | Requirement | Priority |
|---|---|---|
| DISC-01 | Job seekers can search jobs by keyword and location. | P0 |
| DISC-02 | Job seekers can filter by salary, experience, work arrangement, employment type, industry, and date. | P0 |
| DISC-03 | Job seekers can save and unsave jobs. | P0 |
| DISC-04 | Employers can search candidate profiles using job-related skills and experience. | P0 |
| DISC-05 | Users can receive relevant recommendations based on profile and preferences. | P0 |
| DISC-06 | Search results clearly identify verified employers and listing status. | P0 |
| DISC-07 | Users can save searches and configure job alerts. | P1 |

### 6.6 Matching engine

The matching system should combine explicit criteria and, later, semantic similarity. It must be explainable and should not use protected characteristics or proxies for them.

**MVP matching inputs**
- Skills and skill proficiency where available.
- Relevant experience.
- Role and industry alignment.
- Location and work arrangement compatibility.
- Employment type.
- Salary compatibility, when both sides provide salary information.
- Required qualifications explicitly stated by the employer.

**Matching behaviour**
- Distinguish mandatory requirements from preferences.
- Show which criteria match, partially match, or do not match.
- Do not imply that a percentage is an objective probability of hiring success.
- Let users correct inaccurate profile data.
- Allow employers to review all applicants, not only highly ranked matches.
- Do not automatically reject or hide candidates solely because of an AI score.

| ID | Requirement | Priority |
|---|---|---|
| MATCH-01 | Generate relevant job recommendations for job seekers. | P0 |
| MATCH-02 | Recommend candidates for employer vacancies. | P0 |
| MATCH-03 | Show understandable reasons for each recommendation. | P0 |
| MATCH-04 | Identify missing or conflicting profile information. | P1 |
| MATCH-05 | Monitor matching quality and potential bias across relevant groups where lawful and appropriate. | P1 |
| MATCH-06 | Allow users to report an obviously irrelevant or inaccurate match. | P1 |

### 6.7 Applications and recruitment pipeline

| ID | Requirement | Priority |
|---|---|---|
| APP-01 | Job seekers can apply to an open vacancy. | P0 |
| APP-02 | Prevent duplicate active applications unless the employer permits resubmission. | P0 |
| APP-03 | Job seekers can view application history and current status. | P0 |
| APP-04 | Employers can view applicants for each vacancy. | P0 |
| APP-05 | Employers can move applicants through configurable stages. | P0 |
| APP-06 | Notify candidates when an application status changes. | P0 |
| APP-07 | Employers can add private notes that are not visible to candidates. | P1 |
| APP-08 | Employers can export applicant data only where authorized and compliant. | P2 |

**Suggested application statuses**
- Submitted
- Under review
- Shortlisted
- Interview
- Offer
- Hired
- Rejected
- Withdrawn

Status labels and meanings must be clear. Employers should be encouraged to provide timely updates.

### 6.8 Messaging and notifications

| ID | Requirement | Priority |
|---|---|---|
| MSG-01 | Users can communicate through controlled in-app conversations. | P0 |
| MSG-02 | Users can report or block abusive accounts. | P0 |
| MSG-03 | Users receive in-app notifications for important events. | P0 |
| MSG-04 | Send transactional email for verification, applications, and interview updates. | P0 |
| MSG-05 | Users can manage notification preferences. | P1 |
| MSG-06 | Support interview scheduling and reminders. | P1 |
| MSG-07 | Support optional WhatsApp notifications with explicit opt-in. | P2 |

### 6.9 AI assistant

The AI assistant should be available through a visible chat entry point and relevant contextual actions. It must identify itself as AI and explain when a response may need human review.

**Job seeker capabilities**
- Explain how to use the platform.
- Help improve profile summaries and CV wording.
- Suggest relevant job-search terms.
- Explain a job's stated requirements.
- Explain why a vacancy appears to match or not match the user's profile.
- Provide interview preparation and practice.
- Suggest learning areas based on a user's stated career goals.

**Employer capabilities**
- Draft and improve job descriptions.
- Suggest structured, job-related skills and requirements.
- Summarize applicant information supplied by the platform.
- Generate role-relevant interview questions.
- Explain candidate-to-job match factors.
- Help write respectful candidate communications.

**AI safety and quality requirements**
- AI output is a suggestion, not a verified fact.
- Users must review generated job posts, CV content, messages, and interview questions before using them.
- AI must not infer protected characteristics or recommend decisions based on them.
- AI must not make final hiring, rejection, or compensation decisions.
- AI must not invent qualifications, employment history, company details, or candidate achievements.
- Candidate summaries must be traceable to information the candidate supplied.
- Clearly indicate when the assistant does not have enough information.
- Do not send private candidate data to an AI provider unless necessary, disclosed, protected, and covered by appropriate agreements and controls.
- Provide a way to report harmful or inaccurate AI output.
- Apply rate limits and usage monitoring.

| ID | Requirement | Priority |
|---|---|---|
| AI-01 | Provide contextual AI chat for both user types. | P0 |
| AI-02 | Help employers draft and improve job descriptions. | P0 |
| AI-03 | Help job seekers improve profile wording. | P0 |
| AI-04 | Explain matching factors using platform data. | P0 |
| AI-05 | Provide interview preparation assistance. | P1 |
| AI-06 | Generate CV layouts and downloadable PDFs. | P1 |
| AI-07 | Provide administrator controls for AI usage and safety monitoring. | P0 |

### 6.10 Administration and trust

| ID | Requirement | Priority |
|---|---|---|
| ADMIN-01 | Admins can review employer verification submissions. | P0 |
| ADMIN-02 | Admins can review reports about jobs, employers, and users. | P0 |
| ADMIN-03 | Admins can remove or suspend content and accounts under documented policy. | P0 |
| ADMIN-04 | Maintain an audit trail for sensitive administrative actions. | P0 |
| ADMIN-05 | Provide basic dashboard metrics for platform operations. | P1 |
| ADMIN-06 | Provide appeal or review process for moderation decisions. | P1 |

---

## 7. Information Architecture and Main Screens

### 7.1 Public website

1. Home / landing page
2. Find Jobs
3. For Employers
4. How It Works
5. About
6. Help / FAQ
7. Contact
8. Terms, Privacy, and Community Guidelines
9. Sign Up / Login

### 7.2 Job seeker application

- Overview dashboard
- My Profile
- My CVs
- Find Jobs
- Recommended Jobs
- Saved Jobs
- My Applications
- Messages
- Notifications
- AI Career Assistant
- Settings

### 7.3 Employer application

- Overview dashboard
- Organization Profile
- Verification
- Post a Job
- Manage Jobs
- Applicants
- Candidate Search
- Shortlists
- Messages
- Interview Schedule (post-MVP)
- AI Recruitment Assistant
- Reports (post-MVP)
- Team and Settings

### 7.4 Admin application

- Overview
- Employer Verification Queue
- Job Moderation
- User Reports
- User and Organization Management
- AI Usage / Safety Review
- Platform Analytics
- Audit Logs
- Configuration

---

## 8. UX and Visual Design Requirements

### 8.1 Design direction

The visual identity should feel warm, trustworthy, premium, and professional. It should be approachable rather than overly luxurious or visually busy.

**Suggested palette**

| Token | Hex | Use |
|---|---|---|
| Deep Espresso | `#321C16` | Primary dark surfaces |
| Coffee Brown | `#513025` | Sidebar, navigation, headings |
| Caramel | `#B87945` | Primary actions and highlights |
| Warm Gold | `#D6A64F` | Small accents and decorative lighting |
| Cream | `#F8F1E7` | Main page background |
| Soft Beige | `#E8D8C5` | Secondary surfaces |
| Dark Text | `#2B211D` | Body text on light surfaces |
| White | `#FFFFFF` | Cards and contrast surfaces |

### 8.2 Visual principles

- Use cream or white for most content areas to keep screens readable.
- Use coffee brown for navigation and selected dark sections.
- Use caramel for primary buttons and selected states.
- Use gold sparingly for emphasis, badges, and subtle decorative light rays.
- Avoid placing gold text on light cream if contrast is insufficient.
- Use consistent spacing, typography, icons, and card styles.
- Use clear labels alongside icons.
- Keep the AI assistant accessible but unobtrusive.
- Use subtle transitions and avoid unnecessary animation.
- Ensure status is communicated with text and icons, not colour alone.

### 8.3 Navigation and usability

- Provide separate, clearly labelled employer and job-seeker workspaces.
- Keep the most frequent actions prominent: Find Jobs / Post a Job, Applications / Applicants, Messages, and Profile.
- Use breadcrumbs on deeper pages.
- Use empty states that explain what to do next.
- Provide helpful validation and error messages.
- Save long forms as drafts where practical.
- Use progressive disclosure so advanced options do not overwhelm new users.
- Ensure the platform works on mobile, tablet, and desktop.

### 8.4 Landing page structure

1. Header with logo, navigation, Log In, and Sign Up.
2. Hero headline: **Connecting Talent with Opportunity.**
3. Supporting copy explaining the platform's value.
4. Two primary calls to action: **Find a Job** and **Hire Talent**.
5. How It Works: Create a Profile, Get Matched, Connect.
6. Benefits for job seekers and employers.
7. Featured jobs.
8. Featured verified employers.
9. AI assistant introduction.
10. Trust and safety explanation.
11. Testimonials when genuine testimonials are available.
12. Footer with support, legal, and contact links.

Do not publish fabricated testimonials, employer logos, job counts, or success statistics.

### 8.5 Dashboard layout

**Job seeker dashboard**
- Welcome message and profile completion.
- Recommended jobs with match explanations.
- Application summary and recent status changes.
- Saved jobs.
- Upcoming interviews.
- AI career assistant entry point.

**Employer dashboard**
- Active vacancies.
- New applicants.
- Shortlisted candidates.
- Interviews scheduled.
- Recent recruitment activity.
- Recommended candidates with match explanations.
- Quick action to post a job.

---

## 9. Data Model — High-Level

The implementation should use a relational database. Core entities are:

| Entity | Key information |
|---|---|
| User | ID, email, authentication reference, account state, timestamps |
| UserRole | User ID, role, organization membership |
| JobSeekerProfile | User ID, headline, summary, location, preferences, visibility |
| Experience | Profile ID, employer, title, dates, description |
| Education | Profile ID, institution, qualification, dates |
| Skill | ID, normalized skill name, category |
| ProfileSkill | Profile ID, skill ID, proficiency or experience |
| CVDocument | Profile ID, storage key, file type, visibility, timestamps |
| Organization | ID, name, industry, description, website, location |
| OrganizationMember | Organization ID, user ID, permission role |
| Verification | Organization ID, submitted evidence reference, status, reviewer, timestamps |
| Job | Organization ID, title, description, location, employment type, salary, status, deadline |
| JobSkill | Job ID, skill ID, requirement type |
| Application | Job ID, applicant profile ID, CV reference, answers, status, timestamps |
| ApplicationStageHistory | Application ID, old status, new status, actor, timestamp |
| SavedJob | User ID, Job ID, timestamp |
| Match | Job ID, profile ID, score or ranking data, explanation, model/version, timestamp |
| Conversation | Participant references, context, timestamps |
| Message | Conversation ID, sender ID, body, attachments metadata, timestamp |
| Notification | User ID, type, content reference, read state, timestamp |
| Report | Reporter, reported item, reason, status, resolution |
| AuditLog | Actor, action, target, timestamp, metadata |

### Data design principles

- Use stable IDs and timestamps.
- Store uploaded files in private object storage, not public database fields.
- Enforce authorization at the database and server layers.
- Keep employer organization data separate from personal user data.
- Keep private employer notes separate from candidate-visible information.
- Store match explanations and matching algorithm versions for traceability.
- Define retention and deletion rules for applications, messages, CVs, and verification records.

---

## 10. Non-Functional Requirements

### 10.1 Performance

- Core pages should load quickly on typical mobile connections.
- Use pagination or incremental loading for large job and applicant lists.
- Optimize images and uploaded documents.
- Avoid running expensive AI matching synchronously during page loads.
- Cache appropriate public data while respecting privacy and freshness.

### 10.2 Availability and reliability

- Set an initial service availability target of 99.5%, excluding planned maintenance.
- Back up the database regularly and test restoration.
- Use monitoring and error reporting.
- Make failed uploads and submissions recoverable where possible.
- Prevent duplicate applications caused by retries.

### 10.3 Accessibility

- Aim for WCAG 2.2 AA.
- Support keyboard navigation and visible focus states.
- Use semantic HTML and accessible form labels.
- Provide sufficient text contrast.
- Add alt text for meaningful images.
- Do not rely on colour alone to communicate status.
- Support screen readers and browser zoom.

### 10.4 Security and privacy

- Use HTTPS throughout.
- Hash passwords through the authentication provider's secure mechanisms.
- Apply least-privilege access controls.
- Validate and sanitize user input.
- Protect against common web vulnerabilities, including injection, cross-site scripting, and cross-site request forgery.
- Rate-limit authentication, messaging, applications, and AI endpoints.
- Scan and validate uploaded files.
- Keep CVs and verification documents private and access-controlled.
- Log security-sensitive events.
- Provide clear privacy notices and consent choices.
- Support data access, correction, deletion, and retention processes as required by applicable law.
- Assess applicable data protection requirements, including Nigeria's NDPA where relevant.

### 10.5 Scalability and maintainability

- Use modular services and clear API boundaries.
- Keep matching and AI functionality replaceable.
- Use background jobs for document processing, notifications, and bulk matching.
- Maintain development, staging, and production environments.
- Use automated tests and deployment checks.
- Document database migrations and operational procedures.

### 10.6 Localization

The first release should support English. Design the system so additional languages, currencies, and location formats can be added later. For a Nigeria-first launch, support Nigerian locations and naira salary display, while allowing other locations and currencies if the product strategy requires them.

---

## 11. Suggested Technical Architecture

A practical initial stack:

| Layer | Suggested technology | Purpose |
|---|---|---|
| Frontend | Next.js + TypeScript | Responsive web application |
| Styling | Tailwind CSS | Consistent design system |
| UI components | shadcn/ui or equivalent | Accessible reusable components |
| Backend / API | Next.js server functions or a dedicated API | Business logic and protected operations |
| Database | PostgreSQL | Structured application data |
| Authentication | Supabase Auth or equivalent | Registration and session management |
| File storage | Private Supabase Storage or equivalent | CVs, logos, verification files |
| AI | Google Gemini API (user-selected; source example was OpenAI API) | Assistant, drafting, extraction, and semantic features |
| Search | PostgreSQL full-text search initially | Job and candidate discovery |
| Background jobs | Managed queue or scheduled worker | Notifications, parsing, matching |
| Email | Resend or equivalent | Transactional notifications |
| Hosting | Vercel or equivalent | Web application deployment |
| Monitoring | Error and performance monitoring service | Reliability and diagnostics |

Technology choices are recommendations, not fixed requirements. Confirm pricing, data residency, provider terms, and integration constraints before implementation.

### Architecture principles

- The server must enforce permissions; hiding a button in the frontend is not security.
- AI provider keys must never be exposed in browser code.
- CV parsing and AI processing should run through protected server-side workflows.
- AI outputs should be stored with appropriate provenance and reviewed before publication.
- Use signed, short-lived links for private documents.
- Separate matching logic from user-interface code so it can be improved safely.

---

## 12. AI Matching Approach

### 12.1 MVP approach

Begin with a transparent rules-based scoring model rather than relying entirely on generative AI.

An illustrative model:

| Dimension | Example weight |
|---|---:|
| Required skills | 35% |
| Relevant experience | 25% |
| Role and industry alignment | 15% |
| Location / work arrangement | 10% |
| Preferred skills | 10% |
| Salary compatibility | 5% |

Weights should be configurable and validated with real usage. Some requirements may be hard constraints when explicitly marked mandatory, but the system should explain the effect and avoid silently excluding users.

### 12.2 Later improvements

- Use embeddings to identify related skills and equivalent job terminology.
- Normalize skill names and job titles.
- Incorporate user feedback on recommendations.
- Evaluate precision and relevance through reviewed samples.
- Test for disparate impact and unintended bias.
- Keep an audit trail of model versions and scoring changes.

### 12.3 Match explanation example

**Strong match — 87% alignment**

- Required skills: 4 of 5 matched.
- Experience: Meets the stated range.
- Work arrangement: Matches preference.
- Location: Compatible.
- Missing requirement: Advanced SQL.

The percentage is an indicator of alignment with the listed criteria, not a prediction of performance or hiring success.

---

## 13. Trust, Safety, and Fair Hiring

Trust must be treated as a core product feature.

- Verify employer identity before awarding a verified badge.
- Clearly label employers and jobs that are not verified.
- Provide a visible report-job and report-user function.
- Warn users not to pay fees to secure a job or share sensitive financial credentials.
- Establish a moderation policy for misleading, discriminatory, or fraudulent listings.
- Require employers to describe genuine job requirements.
- Discourage unnecessary collection of sensitive personal information.
- Do not expose a job seeker's phone number, email, or CV publicly by default.
- Let job seekers control profile visibility and application data sharing.
- Do not use protected characteristics for matching or ranking.
- Do not let AI make final hiring decisions.
- Provide a way to challenge inaccurate profile extraction or matching results.
- Keep moderation and verification decisions auditable.

The platform should obtain legal and privacy review before launch, particularly for employment, consumer protection, and data protection obligations in each market where it operates.

---

## 14. Monetization Options

Monetization should not compromise trust or the relevance of job matching.

Potential future models:
1. **Free job seeker access:** Core profile, search, and applications remain free.
2. **Employer subscription:** Paid plans for multiple vacancies, recruiter seats, and advanced analytics.
3. **Featured job listings:** Clearly labelled paid promotion, never disguised as organic relevance.
4. **Recruitment team plans:** Shared pipelines, permissions, and reporting.
5. **Optional premium career tools:** Additional CV templates or coaching features, while keeping essential job access available.

Do not finalize pricing until employer interviews, willingness-to-pay research, and operating costs are understood.

---

## 15. Analytics and Event Tracking

Track key events while minimizing personal data collection.

Suggested events:
- `signup_started`
- `signup_completed`
- `email_verified`
- `profile_completed`
- `cv_uploaded`
- `employer_verification_submitted`
- `employer_verified`
- `job_draft_created`
- `job_published`
- `job_viewed`
- `job_saved`
- `application_submitted`
- `application_status_changed`
- `candidate_shortlisted`
- `message_sent`
- `match_viewed`
- `match_feedback_submitted`
- `ai_assistant_used`
- `job_reported`

Analytics dashboards should show funnel conversion, time to first match, application outcomes, employer response rates, and user retention. Do not use analytics as a reason to collect unnecessary sensitive data.

---

## 16. Testing and Acceptance Criteria

### 16.1 Critical end-to-end tests

1. A job seeker can register, verify an email, complete a profile, and save it.
2. A job seeker can search, filter, open, and apply for an active job.
3. A job seeker can see the submitted application and its current status.
4. An employer can register, create an organization, and submit verification details.
5. An authorized employer can create and publish a complete job listing.
6. An employer can view applicants and update an application's status.
7. A candidate receives the appropriate notification when their status changes.
8. Users cannot access another user's private CV or application data.
9. An employer cannot access another organization's private applicant information.
10. AI-generated content is clearly identified and requires user review before publication.
11. An admin can review a report and take an auditable moderation action.
12. Core workflows work on mobile and desktop and can be completed with a keyboard.

### 16.2 Definition of done

A feature is complete when:
- Acceptance criteria pass.
- Authorization and validation are implemented server-side.
- Loading, empty, success, and error states are covered.
- Responsive and accessibility checks pass.
- Relevant automated tests are added.
- Analytics events are documented where appropriate.
- User-facing copy is clear.
- Security and privacy implications have been reviewed.

---

## 17. Delivery Roadmap

### Phase 0 — Discovery and validation

- Interview job seekers, small businesses, and recruiters.
- Validate the first target market and job categories.
- Test the onboarding and job-posting concepts.
- Confirm verification requirements and legal obligations.
- Create wireframes and a clickable prototype.
- Define the initial matching criteria.

**Exit criteria:** Target users validate the main problem, and the MVP scope and workflows are approved.

### Phase 1 — MVP foundation

- Build design system and responsive public website.
- Implement authentication and role-based access.
- Build job seeker and employer profiles.
- Implement organization verification workflow.
- Build job creation, search, and job detail pages.
- Implement applications and employer applicant management.
- Build admin moderation basics.
- Implement basic notifications and rules-based matching.

**Exit criteria:** A job seeker can find and apply for a job, and an employer can publish a job and manage applicants securely.

### Phase 2 — AI and communication

- Add AI assistant.
- Add AI job description and profile-writing support.
- Add match explanations and recommendation feedback.
- Improve in-app messaging.
- Add CV generation and parsing with user confirmation.
- Add interview preparation support.

**Exit criteria:** AI provides useful assistance without bypassing user review or privacy controls.

### Phase 3 — Growth and advanced recruitment

- Add recruiter team accounts.
- Add interview scheduling.
- Add employer analytics.
- Improve matching with semantic search and evaluated feedback.
- Add job alerts and optional WhatsApp integration.
- Explore company reviews and skills development tools.

**Exit criteria:** The platform demonstrates repeat usage, meaningful employer response, and measurable improvement in match relevance.

---

## 18. Risks and Mitigations

| Risk | Potential impact | Mitigation |
|---|---|---|
| Low-quality or incomplete profiles | Weak matches | Guided onboarding, examples, profile completeness prompts |
| Fraudulent job listings | User harm and loss of trust | Employer verification, reporting, moderation, safety warnings |
| Biased matching | Unfair candidate outcomes | Job-related criteria, explainability, testing, human oversight |
| AI hallucinations | Misleading CVs or job descriptions | Source-grounded output, user review, clear AI labels |
| Low employer participation | Few vacancies | Recruiter discovery, onboarding support, focused launch market |
| Too few candidates in a category | Weak recommendations | Launch in selected categories and locations first |
| Privacy breach | Sensitive data exposure | Least privilege, private storage, encryption, audit logs |
| High AI costs | Unsustainable operating costs | Rate limits, caching, model selection, usage monitoring |
| Complex first release | Delayed launch | Strict MVP scope and phased delivery |
| Poor employer response | Job seeker dissatisfaction | Response metrics, reminders, employer standards |

---

## 19. Open Questions to Resolve Before Development

These questions require product and market decisions:

1. **Launch market:** Is the first launch Nigeria-only, or should it support international employers and job seekers from day one?
2. **Initial job categories:** Will the platform serve all professions or focus on selected sectors first?
3. **Employer verification:** What documents and checks are appropriate for different organization types?
4. **Profile visibility:** Should employers discover opted-in profiles, or should profiles only be visible after a job application?
5. **Messaging:** Should direct messaging be available immediately, or only after an application or employer invitation?
6. **Salary display:** Should salary be mandatory, optional, or configurable by job category?
7. **Monetization:** Should employers receive a free allowance of job posts before paid plans are introduced?
8. **AI provider and budget:** What AI usage limits and monthly budget are acceptable?
9. **Support operations:** Who will review verification submissions, reports, and appeals?
10. **Brand:** What is the final product name, logo, and domain?

These decisions should be finalized during discovery rather than guessed during implementation.

---

## 20. MVP Release Checklist

### Product
- [ ] Target market and initial job categories selected.
- [ ] Employer and job-seeker journeys approved.
- [ ] MVP scope signed off.
- [ ] Terms, privacy notice, and community guidelines prepared.

### Design
- [ ] Brand identity and colour tokens approved.
- [ ] Landing page designed.
- [ ] Employer dashboard designed.
- [ ] Job seeker dashboard designed.
- [ ] Mobile layouts and accessibility reviewed.
- [ ] Loading, empty, and error states designed.

### Engineering
- [ ] Authentication and role permissions implemented.
- [ ] Profiles and organization records implemented.
- [ ] Private CV storage configured.
- [ ] Employer verification workflow implemented.
- [ ] Job posting and search implemented.
- [ ] Application pipeline implemented.
- [ ] Matching explanations implemented.
- [ ] Notifications implemented.
- [ ] Admin moderation tools implemented.
- [ ] Backups, monitoring, and security checks configured.

### Launch
- [ ] End-to-end tests passed.
- [ ] Privacy and security review completed.
- [ ] Moderation and support process staffed.
- [ ] Initial employers and vacancies onboarded.
- [ ] Analytics dashboard configured.
- [ ] Feedback and incident-response process ready.

---

## 21. Final Product Recommendation

The strongest first version is a focused, trustworthy recruitment platform—not a large collection of loosely connected features.

Prioritize these five capabilities:

1. **Excellent profiles:** Employers can describe their needs, and job seekers can clearly demonstrate their qualifications.
2. **Relevant matching:** Both sides receive explainable recommendations based on job-related criteria.
3. **Simple recruitment workflows:** Posting, searching, applying, shortlisting, and tracking are easy.
4. **Useful AI assistance:** AI helps users write, understand, and prepare, while people retain control over decisions.
5. **Trust and privacy:** Verification, moderation, secure document handling, and transparent policies are built in from the beginning.

If these fundamentals work well, the platform can expand into CV building, interview preparation, recruitment analytics, career development, and other advanced services.

**The MVP should prove one thing above all: it can reliably help the right employers and the right candidates find and connect with each other.**
