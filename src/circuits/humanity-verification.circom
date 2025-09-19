pragma circom 2.0.0;

// Humanity verification circuit
// Proves that the user has attested to being human
template HumanityVerification() {
    // Private inputs (not revealed in proof)
    signal private input isHuman;
    
    // Public inputs (revealed in proof)
    signal input walletAddress;
    
    // Output signal
    signal output isValid;
    
    // Check if isHuman == 1
    component eq = IsEqual();
    eq.in[0] <== isHuman;
    eq.in[1] <== 1;
    
    // Output 1 if valid, 0 if not
    isValid <== eq.out;
}

component main = HumanityVerification();