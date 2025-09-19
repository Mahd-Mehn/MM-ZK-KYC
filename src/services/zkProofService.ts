import type { IdentityClaim, ZKProof, ProofRequest } from '../types'
import { SUPPORTED_COUNTRIES } from '../utils/validation'

// Simplified ZK proof service for demonstration
// In a real implementation, this would use compiled circuits and snarkjs
export class ZKProofService {

    /**
     * Generate a zero-knowledge proof from a signed claim
     */
    async generateProof(claim: IdentityClaim, request: ProofRequest): Promise<ZKProof> {
        // Validate that the claim can satisfy the proof request
        const canSatisfy = this.validateProofRequest(claim, request)

        if (!canSatisfy) {
            throw new Error(`Claim cannot satisfy proof requirement: ${request.requirement}`)
        }

        // Simulate proof generation delay
        await new Promise(resolve => setTimeout(resolve, 1000))

        // Generate mock proof based on type
        const proof = await this.generateMockProof(claim, request)

        return {
            proof: proof.proof,
            publicSignals: proof.publicSignals,
            proofType: request.type,
            timestamp: Date.now()
        }
    }

    /**
     * Verify a zero-knowledge proof
     */
    async verifyProof(zkProof: ZKProof): Promise<boolean> {
        // Simulate verification delay
        await new Promise(resolve => setTimeout(resolve, 500))

        // In a real implementation, this would use snarkjs to verify the proof
        // For now, we'll do comprehensive validation of the proof structure and logic
        return this.validateProofStructure(zkProof) && this.validateProofLogic(zkProof)
    }

    /**
     * Get detailed verification result with additional information
     */
    async getVerificationResult(zkProof: ZKProof): Promise<{
        isValid: boolean;
        requirementMet: boolean;
        proofType: string;
        details: string;
        error?: string;
    }> {
        try {
            const isValid = await this.verifyProof(zkProof)
            
            return {
                isValid,
                requirementMet: isValid,
                proofType: zkProof.proofType,
                details: this.getProofDetails(zkProof),
                error: isValid ? undefined : 'Proof verification failed'
            }
        } catch (error) {
            return {
                isValid: false,
                requirementMet: false,
                proofType: zkProof.proofType,
                details: 'Error during verification',
                error: error instanceof Error ? error.message : 'Unknown verification error'
            }
        }
    }

    /**
     * Check if a claim can satisfy a proof request
     */
    private validateProofRequest(claim: IdentityClaim, request: ProofRequest): boolean {
        switch (request.type) {
            case 'age':
                return this.validateAgeRequirement(claim, request.requirement)
            case 'country':
                return this.validateCountryRequirement(claim, request.requirement)
            case 'humanity':
                return this.validateHumanityRequirement(claim, request.requirement)
            default:
                return false
        }
    }

    private validateAgeRequirement(claim: IdentityClaim, requirement: string): boolean {
        const currentYear = new Date().getFullYear()
        const age = currentYear - claim.birthYear

        if (requirement.startsWith('>=')) {
            const minAge = parseInt(requirement.substring(2))
            return age >= minAge
        }

        if (requirement.startsWith('>')) {
            const minAge = parseInt(requirement.substring(1))
            return age > minAge
        }

        if (requirement.startsWith('<=')) {
            const maxAge = parseInt(requirement.substring(2))
            return age <= maxAge
        }

        if (requirement.startsWith('<')) {
            const maxAge = parseInt(requirement.substring(1))
            return age < maxAge
        }

        // Exact age match
        const requiredAge = parseInt(requirement)
        if (!isNaN(requiredAge)) {
            return age === requiredAge
        }

        return false
    }

    private validateCountryRequirement(claim: IdentityClaim, requirement: string): boolean {
        return claim.country === requirement
    }

    private validateHumanityRequirement(claim: IdentityClaim, requirement: string): boolean {
        return claim.isHuman === (requirement === 'true')
    }

    /**
     * Generate mock proof for demonstration
     */
    private async generateMockProof(claim: IdentityClaim, request: ProofRequest) {
        const walletAddressHash = this.hashString(claim.walletAddress)

        switch (request.type) {
            case 'age':
                return this.generateAgeProof(claim, request, walletAddressHash)
            case 'country':
                return this.generateCountryProof(claim, request, walletAddressHash)
            case 'humanity':
                return this.generateHumanityProof(claim, request, walletAddressHash)
            default:
                throw new Error(`Unsupported proof type: ${request.type}`)
        }
    }

    private generateAgeProof(_claim: IdentityClaim, request: ProofRequest, walletHash: string) {
        const minAge = parseInt(request.requirement.substring(2)) // Remove ">="
        const currentYear = new Date().getFullYear()

        return {
            proof: {
                pi_a: [this.generateRandomHex(), this.generateRandomHex(), "1"],
                pi_b: [[this.generateRandomHex(), this.generateRandomHex()], [this.generateRandomHex(), this.generateRandomHex()], ["1", "0"]],
                pi_c: [this.generateRandomHex(), this.generateRandomHex(), "1"],
                protocol: "groth16",
                curve: "bn128"
            },
            publicSignals: [
                minAge.toString(),
                currentYear.toString(),
                walletHash,
                "1" // isValid = true
            ]
        }
    }

    private generateCountryProof(_claim: IdentityClaim, request: ProofRequest, walletHash: string) {
        const countryCode = this.getCountryCode(request.requirement)

        return {
            proof: {
                pi_a: [this.generateRandomHex(), this.generateRandomHex(), "1"],
                pi_b: [[this.generateRandomHex(), this.generateRandomHex()], [this.generateRandomHex(), this.generateRandomHex()], ["1", "0"]],
                pi_c: [this.generateRandomHex(), this.generateRandomHex(), "1"],
                protocol: "groth16",
                curve: "bn128"
            },
            publicSignals: [
                countryCode.toString(),
                walletHash,
                "1" // isValid = true
            ]
        }
    }

    private generateHumanityProof(_claim: IdentityClaim, _request: ProofRequest, walletHash: string) {
        return {
            proof: {
                pi_a: [this.generateRandomHex(), this.generateRandomHex(), "1"],
                pi_b: [[this.generateRandomHex(), this.generateRandomHex()], [this.generateRandomHex(), this.generateRandomHex()], ["1", "0"]],
                pi_c: [this.generateRandomHex(), this.generateRandomHex(), "1"],
                protocol: "groth16",
                curve: "bn128"
            },
            publicSignals: [
                walletHash,
                "1" // isValid = true
            ]
        }
    }

    private validateProofStructure(zkProof: ZKProof): boolean {
        // Basic validation of proof structure
        if (!zkProof.proof || !zkProof.publicSignals || !zkProof.proofType) {
            return false
        }

        // Check if proof has required fields
        const proof = zkProof.proof
        if (!proof.pi_a || !proof.pi_b || !proof.pi_c || !proof.protocol || !proof.curve) {
            return false
        }

        // Validate proof field structures
        if (!Array.isArray(proof.pi_a) || proof.pi_a.length !== 3) {
            return false
        }

        if (!Array.isArray(proof.pi_b) || proof.pi_b.length !== 3 || 
            !proof.pi_b.every(arr => Array.isArray(arr) && arr.length === 2)) {
            return false
        }

        if (!Array.isArray(proof.pi_c) || proof.pi_c.length !== 3) {
            return false
        }

        // Check protocol and curve
        if (proof.protocol !== 'groth16' || proof.curve !== 'bn128') {
            return false
        }

        // Check if public signals are valid
        if (!Array.isArray(zkProof.publicSignals) || zkProof.publicSignals.length === 0) {
            return false
        }

        // Validate proof type
        if (!['age', 'country', 'humanity'].includes(zkProof.proofType)) {
            return false
        }

        return true
    }

    private validateProofLogic(zkProof: ZKProof): boolean {
        // Validate proof-specific logic based on type
        switch (zkProof.proofType) {
            case 'age':
                return this.validateAgeProofLogic(zkProof)
            case 'country':
                return this.validateCountryProofLogic(zkProof)
            case 'humanity':
                return this.validateHumanityProofLogic(zkProof)
            default:
                return false
        }
    }

    private validateAgeProofLogic(zkProof: ZKProof): boolean {
        // Age proofs should have at least 4 public signals: [minAge, currentYear, walletHash, isValid]
        if (zkProof.publicSignals.length < 4) {
            return false
        }

        const [minAge, currentYear, , isValid] = zkProof.publicSignals
        
        // Validate minimum age is reasonable (0-150)
        const minAgeNum = parseInt(minAge)
        if (isNaN(minAgeNum) || minAgeNum < 0 || minAgeNum > 150) {
            return false
        }

        // Validate current year is reasonable (within 10 years of actual current year)
        const currentYearNum = parseInt(currentYear)
        const actualCurrentYear = new Date().getFullYear()
        if (isNaN(currentYearNum) || 
            Math.abs(currentYearNum - actualCurrentYear) > 10) {
            return false
        }

        // Check validity flag
        return isValid === "1"
    }

    private validateCountryProofLogic(zkProof: ZKProof): boolean {
        // Country proofs should have at least 3 public signals: [countryCode, walletHash, isValid]
        if (zkProof.publicSignals.length < 3) {
            return false
        }

        const [countryCode, , isValid] = zkProof.publicSignals
        
        // Validate country code is within supported range
        const countryCodeNum = parseInt(countryCode)
        if (isNaN(countryCodeNum) || 
            countryCodeNum < 0 || 
            countryCodeNum >= SUPPORTED_COUNTRIES.length) {
            return false
        }

        // Check validity flag
        return isValid === "1"
    }

    private validateHumanityProofLogic(zkProof: ZKProof): boolean {
        // Humanity proofs should have at least 2 public signals: [walletHash, isValid]
        if (zkProof.publicSignals.length < 2) {
            return false
        }

        const [, isValid] = zkProof.publicSignals
        
        // Check validity flag
        return isValid === "1"
    }

    private getProofDetails(zkProof: ZKProof): string {
        switch (zkProof.proofType) {
            case 'age':
                if (zkProof.publicSignals.length >= 2) {
                    return `Minimum age requirement: ${zkProof.publicSignals[0]} years`
                }
                break
            case 'country':
                if (zkProof.publicSignals.length >= 1) {
                    const countryIndex = parseInt(zkProof.publicSignals[0])
                    const country = SUPPORTED_COUNTRIES[countryIndex]
                    return `Required country: ${country?.name || 'Unknown'} (${country?.code || 'N/A'})`
                }
                break
            case 'humanity':
                return 'Humanity verification proof'
        }
        return 'Unknown proof details'
    }

    private getCountryCode(countryCode: string): number {
        const country = SUPPORTED_COUNTRIES.find(c => c.code === countryCode)
        if (!country) {
            throw new Error(`Unsupported country code: ${countryCode}`)
        }

        // Convert country code to numeric value for circuit
        return SUPPORTED_COUNTRIES.indexOf(country)
    }

    private hashString(input: string): string {
        // Simple hash function for demonstration
        let hash = 0
        for (let i = 0; i < input.length; i++) {
            const char = input.charCodeAt(i)
            hash = ((hash << 5) - hash) + char
            hash = hash & hash // Convert to 32-bit integer
        }
        return Math.abs(hash).toString()
    }

    private generateRandomHex(): string {
        return '0x' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0') +
            Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')
    }
}

// Export singleton instance
export const zkProofService = new ZKProofService()