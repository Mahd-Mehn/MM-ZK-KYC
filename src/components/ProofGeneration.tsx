import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Input } from './ui/input'
import { Alert, AlertDescription } from './ui/alert'
import { Badge } from './ui/badge'
import { Textarea } from './ui/textarea'
import { Loader2, Shield, QrCode, Copy, CheckCircle2, AlertCircle, Download } from 'lucide-react'
import { useClaims } from '../hooks/useClaims'
import { zkProofService } from '../services/zkProofService'
import { reusableProofService } from '../services/reusableProofService'
import { SUPPORTED_COUNTRIES } from '../utils/validation'
import type { ZKProof, ProofRequest } from '../types'
import { toast } from 'sonner'
import QRCode from 'qrcode'

// Validation schema for proof generation form
const proofFormSchema = z.object({
  claimId: z.string().min(1, 'Please select a claim'),
  proofType: z.enum(['age', 'country', 'humanity'], {
    message: 'Please select a proof type'
  }),
  requirement: z.string().min(1, 'Please specify the requirement')
})

type ProofFormData = z.infer<typeof proofFormSchema>

interface ProofGenerationProps {
  onProofGenerated?: (proof: ZKProof) => void
  enableReusableProofs?: boolean
}

export function ProofGeneration({ 
  onProofGenerated, 
  enableReusableProofs = true 
}: ProofGenerationProps) {
  const { claims, loading: claimsLoading } = useClaims()
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedProof, setGeneratedProof] = useState<ZKProof | null>(null)
  const [proofToken, setProofToken] = useState<string>('')
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('')
  const [error, setError] = useState<string>('')

  const form = useForm<ProofFormData>({
    resolver: zodResolver(proofFormSchema),
    defaultValues: {
      claimId: '',
      proofType: 'age',
      requirement: '>=18'
    }
  })

  const watchedProofType = form.watch('proofType')

  // Update requirement field based on proof type
  useEffect(() => {
    const proofType = form.getValues('proofType')
    switch (proofType) {
      case 'age':
        form.setValue('requirement', '>=18')
        break
      case 'country':
        form.setValue('requirement', 'US')
        break
      case 'humanity':
        form.setValue('requirement', 'true')
        break
    }
  }, [watchedProofType, form])

  const onSubmit = async (data: ProofFormData) => {
    setError('')
    setIsGenerating(true)

    try {
      // Find the selected claim
      const selectedClaim = claims.find(c => c.id === data.claimId)
      if (!selectedClaim) {
        throw new Error('Selected claim not found')
      }

      // Create proof request
      const proofRequest: ProofRequest = {
        type: data.proofType,
        requirement: data.requirement,
        claimId: data.claimId
      }

      // Generate the proof (use reusable service if enabled)
      let proof: ZKProof
      if (enableReusableProofs) {
        const reusableProof = await reusableProofService.generateReusableProof(
          selectedClaim.claim, 
          proofRequest
        )
        proof = {
          proof: reusableProof.proof,
          publicSignals: reusableProof.publicSignals,
          proofType: reusableProof.proofType,
          timestamp: reusableProof.timestamp
        }
      } else {
        proof = await zkProofService.generateProof(selectedClaim.claim, proofRequest)
      }
      
      // Create proof token (base64 encoded proof)
      const token = btoa(JSON.stringify(proof))
      setProofToken(token)

      // Generate QR code
      const qrUrl = await QRCode.toDataURL(token, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
      setQrCodeUrl(qrUrl)

      setGeneratedProof(proof)
      toast.success('ZK proof generated successfully!')

      // Call callback if provided
      if (onProofGenerated) {
        onProofGenerated(proof)
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate proof'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsGenerating(false)
    }
  }

  const copyProofToken = async () => {
    try {
      await navigator.clipboard.writeText(proofToken)
      toast.success('Proof token copied to clipboard!')
    } catch (err) {
      toast.error('Failed to copy proof token')
    }
  }

  const downloadQRCode = () => {
    if (!qrCodeUrl) return
    
    const link = document.createElement('a')
    link.download = `zk-proof-${generatedProof?.proofType}-${Date.now()}.png`
    link.href = qrCodeUrl
    link.click()
  }

  const resetForm = () => {
    setGeneratedProof(null)
    setProofToken('')
    setQrCodeUrl('')
    setError('')
    form.reset()
  }

  // Show loading state while claims are loading
  if (claimsLoading) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Generate ZK Proof
          </CardTitle>
          <CardDescription>
            Loading your claims...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  // Show message if no claims available
  if (claims.length === 0) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Generate ZK Proof
          </CardTitle>
          <CardDescription>
            Create zero-knowledge proofs from your signed claims
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No claims found. Please create an identity claim first before generating proofs.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  // Show success state with generated proof
  if (generatedProof) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            ZK Proof Generated
          </CardTitle>
          <CardDescription>
            Your zero-knowledge proof is ready to share
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Proof Details */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Proof Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">Type</span>
                <Badge variant="secondary" className="capitalize">
                  {generatedProof.proofType}
                </Badge>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">Generated</span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {new Date(generatedProof.timestamp).toLocaleString()}
                </Badge>
              </div>
            </div>
          </div>

          {/* Proof Token */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Proof Token</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={copyProofToken}
                className="h-8"
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </Button>
            </div>
            <Textarea
              value={proofToken}
              readOnly
              className="font-mono text-xs resize-none"
              rows={4}
            />
          </div>

          {/* QR Code */}
          {qrCodeUrl && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">QR Code</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadQRCode}
                  className="h-8"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Download
                </Button>
              </div>
              <div className="flex justify-center">
                <img
                  src={qrCodeUrl}
                  alt="Proof QR Code"
                  className="border rounded-lg"
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button onClick={resetForm} variant="outline" className="flex-1">
              Generate Another Proof
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Generate ZK Proof
        </CardTitle>
        <CardDescription>
          Create zero-knowledge proofs from your signed claims
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Claim Selection */}
            <FormField
              control={form.control}
              name="claimId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Claim</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a claim to generate proof from" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {claims.map((claim) => (
                        <SelectItem key={claim.id} value={claim.id}>
                          <div className="flex items-center gap-2">
                            <span>
                              {claim.claim.country} • {claim.claim.birthYear} • 
                              {claim.claim.isHuman ? ' Human' : ' Not Human'}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {new Date(claim.createdAt).toLocaleDateString()}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Select which claim to use for proof generation
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Proof Type Selection */}
            <FormField
              control={form.control}
              name="proofType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Proof Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select proof type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="age">Age Verification</SelectItem>
                      <SelectItem value="country">Country Verification</SelectItem>
                      <SelectItem value="humanity">Humanity Verification</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Choose what you want to prove
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Requirement Field */}
            <FormField
              control={form.control}
              name="requirement"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Requirement</FormLabel>
                  <FormControl>
                    {watchedProofType === 'age' ? (
                      <Input
                        placeholder=">=18"
                        {...field}
                      />
                    ) : watchedProofType === 'country' ? (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select required country" />
                        </SelectTrigger>
                        <SelectContent>
                          {SUPPORTED_COUNTRIES.map((country) => (
                            <SelectItem key={country.code} value={country.code}>
                              {country.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select humanity requirement" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Must be human</SelectItem>
                          <SelectItem value="false">Must not be human</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </FormControl>
                  <FormDescription>
                    {watchedProofType === 'age' && 'Specify minimum age (e.g., >=18, >21)'}
                    {watchedProofType === 'country' && 'Select the required country'}
                    {watchedProofType === 'humanity' && 'Select humanity requirement'}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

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
              disabled={isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Proof...
                </>
              ) : (
                <>
                  <QrCode className="mr-2 h-4 w-4" />
                  Generate ZK Proof
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground">
              The proof will be generated locally and can be shared without revealing your personal data.
            </p>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}