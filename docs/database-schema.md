# Database schema

The source of truth is [`../apps/server/prisma/schema.prisma`](../apps/server/prisma/schema.prisma). This diagram reflects the current normalized PostgreSQL models plus the resumable onboarding session.

## Entity relationship diagram

```mermaid
erDiagram
    User ||--o| OnboardingSession : owns
    User ||--o{ Store : owns
    User ||--o{ StoreMembership : joins

    OnboardingSession ||--o| Store : materializes

    Store ||--o{ StoreRole : defines
    Store ||--o{ StoreMembership : has
    StoreRole ||--o{ StoreMembership : grants

    Store ||--o{ Product : sells
    Store ||--o{ PaymentMethod : accepts
    Store ||--o| DeliveryMethod : configures
    Store ||--o{ TeamInvitation : invites
    Store ||--o| Subscription : subscribes
    Store ||--o| TestOrder : verifies
    Store ||--o{ ChecklistProgress : tracks

    User {
        string id PK
        string email UK
        string passwordHash
        string name
        AccountRole role
        datetime createdAt
        datetime updatedAt
    }

    OnboardingSession {
        string id PK
        string ownerId FK,UK
        OnboardingStatus status
        OnboardingStep currentStep
        string businessName
        string country
        string currency
        string timeZone
        OperatingMode operatingMode
        OfferingType offeringType
        string storeSlug
        ProductSetupMethod productSetupMethod
        boolean deliveryRequired
        string selectedPlanKey
        json steps
        json productDrafts
        json paymentDrafts
        json invitations
        datetime completedAt
    }

    Store {
        string id PK
        string onboardingSessionId FK,UK
        string ownerId FK
        string name
        string slug UK
        string country
        string currency
        string timeZone
        OperatingMode operatingMode
        OfferingType offeringType
        boolean deliveryRequired
        string customDomain
        boolean taxesReviewed
        datetime publishedAt
    }

    StoreRole {
        string id PK
        string storeId FK
        string key
        string name
        string_array permissions
    }

    StoreMembership {
        string id PK
        string storeId FK
        string userId FK
        string roleId FK
    }

    Product {
        string id PK
        string storeId FK
        ProductSource source
        string sourceKey
        string name
        decimal price
        string currency
        int inventory
        boolean active
    }

    PaymentMethod {
        string id PK
        string storeId FK
        string key
        PaymentMethodType type
        string providerKey
        string accountReference
        boolean enabled
    }

    DeliveryMethod {
        string id PK
        string storeId FK,UK
        string shippingOrigin
        decimal standardDeliveryCharge
        decimal freeDeliveryThreshold
        boolean localPickup
        string estimatedDeliveryTime
        boolean enabled
    }

    TeamInvitation {
        string id PK
        string storeId FK
        string email
        string roleKey
        InvitationStatus status
    }

    Subscription {
        string id PK
        string storeId FK,UK
        string planKey
        SubscriptionStatus status
        datetime trialEndsAt
    }

    TestOrder {
        string id PK
        string storeId FK,UK
        decimal total
        string currency
        datetime completedAt
    }

    ChecklistProgress {
        string id PK
        string storeId FK
        ChecklistKey key
        ChecklistStatus status
        datetime completedAt
        datetime dismissedAt
    }
```

## Persistence lifecycle

```mermaid
flowchart LR
    User[User] --> Session[OnboardingSession]
    Session --> Drafts[JSON draft state\nsteps / products / payments / invitations]
    Drafts --> Complete{Complete?}
    Complete -- No --> Session
    Complete -- Yes --> Tx[Single transaction]
    Tx --> Store[Store]
    Store --> Children[Products / payment / delivery / roles / membership / invitations / subscription / checklist]
```

### Why onboarding uses JSON drafts

The onboarding step payloads are temporary, resumable state rather than the final store model. The current migration consolidates those temporary child records into JSON columns on `OnboardingSession`; completion then validates and materializes the final normalized store graph.

### Important constraints

- One `OnboardingSession` per owner (`ownerId` unique).
- At most one `Store` per onboarding session (`onboardingSessionId` unique), which supports idempotent completion.
- Store slugs and user emails are unique.
- Membership is unique per `(storeId, userId)`.
- Store roles are unique per `(storeId, key)`.
- Product source keys are unique per `(storeId, source, sourceKey)`.
- Payment methods are unique per `(storeId, key)`.
- Team invitations are unique per `(storeId, email)`.
- Checklist items are unique per `(storeId, key)`.
