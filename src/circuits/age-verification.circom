pragma circom 2.0.0;

// Age verification circuit
// Proves that the user is at least minAge years old without revealing actual birth year
template AgeVerification() {
    // Private inputs (not revealed in proof)
    signal private input birthYear;
    signal private input currentYear;
    
    // Public inputs (revealed in proof)
    signal input minAge;
    signal input walletAddress;
    
    // Output signal
    signal output isValid;
    
    // Calculate age
    component age = Num2Bits(8);
    age.in <== currentYear - birthYear;
    
    // Check if age >= minAge
    component gte = GreaterEqThan(8);
    gte.in[0] <== age.in;
    gte.in[1] <== minAge;
    
    // Output 1 if valid, 0 if not
    isValid <== gte.out;
}

component main = AgeVerification();