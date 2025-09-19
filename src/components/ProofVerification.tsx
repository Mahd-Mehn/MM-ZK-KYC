import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './ui/form'
import { Textarea } from './ui/textarea'
import { Input } from './ui/input'
import { Alert, AlertDescription } from './ui/alert'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Separator } from './ui/separator'
import { 
  Loader2, 
  Shield, 
  CheckCircle2, 
  XCircle, 
  Upload, 
  QrCode,
  AlertCircle,
  FileText,
  Camera
} from 'lucide-react'
import { zkProofService } from '../services/zkProofService'
import type { ZKProof, VerificationResult } from '../types'
import { toast } from 'sonner'

// Validation schema for proof verification form
const verificationFormSchema = z.object({
  proofInput: z.string().min(1, 'Please provide a proof to verify')
})

type VerificationFormData = z.infer<typeof verificationFormSchema>

interface ProofVerificationProps {
  onVerificationComplete?: (result: VerificationResult) => void
}

export function ProofVerification({ onVerificationComplete }: ProofVerificationProps) {
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null)
  const [parsedProof, setParsedProof] = useState<ZKProof | null>(null)
  const [error, setError] = useState<string>('')
  const [inputMethod, setInputMethod] = useState<'text' | 'file' | 'qr'>('text')

  const form = useForm<VerificationFormData>({
    resolver: zodResolver(verificationFormSchema),
    defaultValues: {
      proofInput: ''
    }
  })

  const parseProofInput = (input: string): ZKProof => {
    try {
      // Try to parse as base64 encoded JSON first (from QR codes/tokens)
      let proofData: any
      try {
        proofData = JSON.parse(atob(input))
      } catch {
        // If base64 decode fails, try parsing as direct JSON
        proofData = JSON.parse(input)
      }

      // Validate proof structure
      if (!proofData.proof || !proofData.publicSignals || !proofData.proofType) {
        throw new Error('Invalid proof format: missing required fields')
      }

      return proofData as ZKProof
    } catch (err) {
      throw new Error('Invalid proof format. Please provide a valid ZK proof.')
    }
  }

  const onSubmit = async (data: VerificationFormData) => {
    setError('')
    setIsVerifying(true)
    setVerificationResult(null)
    setParsedProof(null)

    try {
      // Parse the proof input
      const proof = parseProofInput(data.proofInput.trim())
      setParsedProof(proof)

      // Verify the proof using the ZK proof service
      const isValid = await zkProofService.verifyProof(proof)

      // Create verification result
      const result: VerificationResult = {
        isValid,
        proofType: proof.proofType,
        requirementMet: isValid, // In this simplified version, valid proof means requirement is met
        timestamp: Date.now(),
        error: isValid ? undefined : 'Proof verification failed'
      }

      setVerificationResult(result)

      if (isValid) {
        toast.success('Proof verified successfully!')
      } else {
        toast.error('Proof verification failed')
      }

      // Call callback if provided
      if (onVerificationComplete) {
        onVerificationComplete(result)
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to verify proof'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsVerifying(false)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      form.setValue('proofInput', content)
    }
    reader.readAsText(file)
  }

  const resetVerification = () => {
    setVerificationResult(null)
    setParsedProof(null)
    setError('')
    form.reset()
  }

  const getProofTypeDescription = (proofType: string): string => {
    switch (proofType) {
      case 'age':
        return 'Age Verification Proof'
      case 'country':
        return 'Country Verification Proof'
      case 'humanity':
        return 'Humanity Verification Proof'
      default:
        return 'Unknown Proof Type'
    }
  }

  const getRequirementDescription = (proof: ZKProof): string => {
    const signals = proof.publicSignals
    
    switch (proof.proofType) {
      case 'age':
        if (signals.length >= 2) {
          return `Minimum age: ${signals[0]} years`
        }
        break
      case 'country':
        if (signals.length >= 1) {
          return `Required country code: ${signals[0]}`
        }
        break
      case 'humanity':
        return 'Must be human'
    }
    
    return 'Unknown requirement'
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Verify ZK Proof
        </CardTitle>
        <CardDescription>
          Verify zero-knowledge proofs without accessing personal data
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Show verification result if available */}
        {verificationResult && parsedProof ? (
          <div className="space-y-6">
            {/* Verification Status */}
            <div className="flex items-center gap-3 p-4 rounded-lg border">
              {verificationResult.isValid ? (
                <>
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                  <div>
                    <h3 className="font-semibold text-green-700">Proof Verified</h3>
                    <p className="text-sm text-green-600">
                      The proof is valid and requirements are met
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6 text-red-500" />
                  <div>
                    <h3 className="font-semibold text-red-700">Verification Failed</h3>
                    <p className="text-sm text-red-600">
                      {verificationResult.error || 'The proof could not be verified'}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Proof Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Proof Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground">Proof Type</span>
                  <div>
                    <Badge variant="secondary" className="capitalize">
                      {getProofTypeDescription(parsedProof.proofType)}
                    </Badge>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground">Generated</span>
                  <div>
                    <Badge variant="outline" className="font-mono text-xs">
                      {new Date(parsedProof.timestamp).toLocaleString()}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs text-muted-foreground">Requirement</span>
                <p className="text-sm">
                  {getRequirementDescription(parsedProof)}
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-xs text-muted-foreground">Public Signals</span>
                <div className="bg-muted p-3 rounded-md">
                  <code className="text-xs font-mono">
                    {JSON.stringify(parsedProof.publicSignals, null, 2)}
                  </code>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button onClick={resetVerification} variant="outline" className="flex-1">
                Verify Another Proof
              </Button>
            </div>
          </div>
        ) : (
          /* Verification Form */
          <div className="space-y-6">
            {/* Input Method Selection */}
            <Tabs value={inputMethod} onValueChange={(value) => setInputMethod(value as any)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="text" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Text Input
                </TabsTrigger>
                <TabsTrigger value="file" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  File Upload
                </TabsTrigger>
                <TabsTrigger value="qr" className="flex items-center gap-2">
                  <QrCode className="h-4 w-4" />
                  QR Code
                </TabsTrigger>
              </TabsList>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <TabsContent value="text" className="space-y-4">
                    <FormField
                      control={form.control}
                      name="proofInput"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Proof Data</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Paste the ZK proof JSON or proof token here..."
                              className="min-h-[120px] font-mono text-sm"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Paste the complete proof JSON or base64-encoded proof token
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>

                  <TabsContent value="file" className="space-y-4">
                    <FormField
                      control={form.control}
                      name="proofInput"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Upload Proof File</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Input
                                type="file"
                                accept=".json,.txt"
                                onChange={handleFileUpload}
                                className="cursor-pointer"
                              />
                              {field.value && (
                                <Textarea
                                  value={field.value}
                                  readOnly
                                  className="min-h-[80px] font-mono text-xs bg-muted"
                                />
                              )}
                            </div>
                          </FormControl>
                          <FormDescription>
                            Upload a JSON file containing the ZK proof data
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>

                  <TabsContent value="qr" className="space-y-4">
                    <FormField
                      control={form.control}
                      name="proofInput"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>QR Code / Proof Token</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Paste the proof token from QR code or direct sharing..."
                              className="min-h-[120px] font-mono text-sm"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Scan QR code and paste the token, or paste a shared proof token
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>

                  {/* Error Display */}
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isVerifying}
                    className="w-full"
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying Proof...
                      </>
                    ) : (
                      <>
                        <Shield className="mr-2 h-4 w-4" />
                        Verify Proof
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </Tabs>

            <Separator />

            {/* Information Section */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium">How Verification Works</h3>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>
                  • Proofs are verified cryptographically without revealing personal data
                </p>
                <p>
                  • Only the proof validity and requirement satisfaction are shown
                </p>
                <p>
                  • No personal information is stored or transmitted during verification
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}