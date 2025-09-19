# Requirements Document

## Introduction

The ZK Self-KYC platform is a privacy-first, self-sovereign identity solution that enables users to prove they meet specific real-world requirements (age, location, humanity) without revealing personal data. Users sign their own attestations with their crypto wallet and generate zero-knowledge proofs that can be verified by services without exposing the underlying data. The platform operates entirely frontend-based with no backend infrastructure, using modern web technologies and shadcn UI components.

## Requirements

### Requirement 1

**User Story:** As a user, I want to create self-attested identity claims using my crypto wallet, so that I can establish verifiable credentials without relying on third-party KYC providers.

#### Acceptance Criteria

1. WHEN a user connects their crypto wallet THEN the system SHALL display wallet connection status and address
2. WHEN a user creates an identity claim THEN the system SHALL allow them to input birth year, country, and humanity status
3. WHEN a user submits their claim THEN the system SHALL generate a cryptographic signature using their wallet
4. IF the wallet signature is successful THEN the system SHALL store the signed claim locally in browser storage
5. WHEN a claim is created THEN the system SHALL display confirmation with claim details and signature

### Requirement 2

**User Story:** As a user, I want to generate zero-knowledge proofs from my signed claims, so that I can prove eligibility requirements without revealing my actual data.

#### Acceptance Criteria

1. WHEN a user selects a verification rule THEN the system SHALL display available proof types (age ≥ 18, country verification, humanity proof)
2. WHEN a user generates a proof THEN the system SHALL create a ZK proof that validates the rule without exposing underlying data
3. IF the user meets the requirement THEN the system SHALL generate a valid proof
4. IF the user does not meet the requirement THEN the system SHALL display an error message
5. WHEN a proof is generated THEN the system SHALL provide a shareable proof token or QR code

### Requirement 3

**User Story:** As a service provider, I want to verify ZK proofs submitted by users, so that I can grant access based on requirements without seeing personal data.

#### Acceptance Criteria

1. WHEN a proof is submitted for verification THEN the system SHALL validate the cryptographic proof
2. WHEN verification is successful THEN the system SHALL display proof validity and met requirements
3. WHEN verification fails THEN the system SHALL display appropriate error messages
4. IF a proof is valid THEN the system SHALL show which requirements are satisfied without revealing actual values
5. WHEN verification is complete THEN the system SHALL not store any user data

### Requirement 4

**User Story:** As a user, I want an intuitive and visually appealing interface, so that I can easily navigate the self-KYC process without technical complexity.

#### Acceptance Criteria

1. WHEN the application loads THEN the system SHALL display a clean, modern interface using shadcn components
2. WHEN a user navigates between sections THEN the system SHALL provide clear visual feedback and smooth transitions
3. WHEN forms are displayed THEN the system SHALL include proper validation and helpful error messages
4. IF the user is on mobile THEN the system SHALL provide a responsive design that works across all screen sizes
5. WHEN actions are performed THEN the system SHALL provide loading states and success/error feedback

### Requirement 5

**User Story:** As a user, I want my credentials to be reusable across multiple services, so that I can generate different proofs from the same signed claim without repeating the attestation process.

#### Acceptance Criteria

1. WHEN a user has created a signed claim THEN the system SHALL allow generation of multiple different proof types
2. WHEN generating proofs THEN the system SHALL not require re-signing the original claim
3. WHEN switching between proof types THEN the system SHALL maintain the same underlying signed data
4. IF a user returns to the application THEN the system SHALL restore their previously created claims from local storage
5. WHEN managing claims THEN the system SHALL allow users to view, edit, or delete stored claims

### Requirement 6

**User Story:** As a developer integrating this system, I want clear documentation and examples, so that I can understand how to verify proofs in my application.

#### Acceptance Criteria

1. WHEN accessing the verification section THEN the system SHALL provide code examples for proof verification
2. WHEN viewing documentation THEN the system SHALL explain the proof format and validation process
3. WHEN testing integration THEN the system SHALL provide sample proofs for testing purposes
4. IF implementing verification THEN the system SHALL provide JavaScript/TypeScript utilities
5. WHEN troubleshooting THEN the system SHALL include common error scenarios and solutions