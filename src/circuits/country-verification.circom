pragma circom 2.0.0;

// Country verification circuit
// Proves that the user is from a specific country without revealing actual country
template CountryVerification() {
    // Private inputs (not revealed in proof)
    signal private input actualCountry;
    
    // Public inputs (revealed in proof)
    signal input requiredCountry;
    signal input walletAddress;
    
    // Output signal
    signal output isValid;
    
    // Check if actualCountry == requiredCountry
    component eq = IsEqual();
    eq.in[0] <== actualCountry;
    eq.in[1] <== requiredCountry;
    
    // Output 1 if valid, 0 if not
    isValid <== eq.out;
}

component main = CountryVerification();