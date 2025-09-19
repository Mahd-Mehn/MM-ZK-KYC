import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from './ui/form'
import { Input } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Checkbox } from './ui/checkbox'
import { Alert, AlertDescription } from './ui/alert'
import { Badge } from './ui/badge'
import { Loader2, CheckCircle2, AlertCircle, FileText } from 'lucide-react'
import { useWallet } from '../hooks/use-wallet'
import { useSignMessage } from 'wagmi'
import { useClaims } from '../hooks/useClaims'
import type { IdentityClaim, ClaimCreationProps } from '../types'
import { toast } from 'sonner'

import { SUPPORTED_COUNTRIES, claimValidationSchema, formatClaimForSigning } from '../utils/validation'

// Use the validation schema from utils
const claimFormSchema = claimValidationSchema

type FormData = z.infer<typeof claimFormSchema>

export function ClaimCreation({ onClaimCreated }: ClaimCreationProps) {
    const { address, isConnected } = useWallet()
    const { signMessage, isPending: isSigningMessage, error: signError } = useSignMessage()
    const { saveClaim } = useClaims()
    const [isCreating, setIsCreating] = useState(false)
    const [createdClaim, setCreatedClaim] = useState<IdentityClaim | null>(null)

    const form = useForm<FormData>({
        resolver: zodResolver(claimFormSchema),
        defaultValues: {
            birthYear: new Date().getFullYear() - 25, // Default to 25 years old
            country: '',
            isHuman: false
        }
    })

    const onSubmit = async (data: FormData) => {
        if (!address || !isConnected) {
            return
        }

        setIsCreating(true)

        try {
            // Create the claim data
            const timestamp = Date.now()
            const claimData = {
                birthYear: data.birthYear,
                country: data.country,
                isHuman: data.isHuman,
                timestamp,
                walletAddress: address
            }

            // Create message to sign
            const message = formatClaimForSigning(claimData)

            // Sign the claim data
            const signature = await new Promise<string>((resolve, reject) => {
                signMessage(
                    { message },
                    {
                        onSuccess: (data) => resolve(data),
                        onError: (error) => reject(error)
                    }
                )
            })

            // Create the complete claim
            const claim: IdentityClaim = {
                ...claimData,
                signature
            }

            // Save claim to local storage
            await saveClaim(claim)
            
            setCreatedClaim(claim)
            toast.success('Identity claim created and saved successfully!')

            // Call the callback if provided
            if (onClaimCreated) {
                onClaimCreated(claim)
            }

        } catch (error) {
            console.error('Error creating claim:', error)
            toast.error('Failed to create claim. Please try again.')
        } finally {
            setIsCreating(false)
        }
    }

    // If not connected, show connection requirement
    if (!isConnected) {
        return (
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Create Identity Claim
                    </CardTitle>
                    <CardDescription>
                        Connect your wallet to create a self-attested identity claim
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                            Please connect your wallet first to create identity claims.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        )
    }

    // If claim was created successfully, show success state
    if (createdClaim) {
        return (
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        Claim Created Successfully
                    </CardTitle>
                    <CardDescription>
                        Your identity claim has been signed and is ready to use
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Birth Year:</span>
                            <Badge variant="secondary">{createdClaim.birthYear}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Country:</span>
                            <Badge variant="secondary">{createdClaim.country}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Human Status:</span>
                            <Badge variant="secondary">{createdClaim.isHuman ? 'Verified' : 'Not Verified'}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Timestamp:</span>
                            <Badge variant="secondary" className="font-mono text-xs">
                                {new Date(createdClaim.timestamp).toLocaleString()}
                            </Badge>
                        </div>
                    </div>

                    <Button
                        onClick={() => {
                            setCreatedClaim(null)
                            form.reset()
                        }}
                        variant="outline"
                        className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    >
                        Create Another Claim
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Create Identity Claim
                </CardTitle>
                <CardDescription>
                    Create a self-attested identity claim signed with your wallet
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {/* Birth Year Field */}
                        <FormField
                            control={form.control}
                            name="birthYear"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Birth Year</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            placeholder="1990"
                                            className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                                            {...field}
                                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        Enter your birth year for age verification
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Country Selection */}
                        <FormField
                            control={form.control}
                            name="country"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Country</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="bg-white border-gray-300 text-gray-900 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                                                <SelectValue placeholder="Select your country" className="text-gray-500" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="bg-white border-gray-200 shadow-lg max-h-60 overflow-y-auto">
                                            {SUPPORTED_COUNTRIES.map((country) => (
                                                <SelectItem
                                                    key={country.code}
                                                    value={country.code}
                                                    className="text-gray-900 hover:bg-gray-100 focus:bg-gray-100 cursor-pointer px-3 py-2"
                                                >
                                                    {country.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormDescription>
                                        Select your country of residence
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Humanity Attestation */}
                        <FormField
                            control={form.control}
                            name="isHuman"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-gray-200 p-4 bg-gray-50/30">
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            className="border-gray-300 bg-white data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 data-[state=checked]:text-white"
                                        />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel>
                                            I am a human being
                                        </FormLabel>
                                        <FormDescription>
                                            By checking this box, you attest that you are a real human person and not a bot or automated system.
                                        </FormDescription>
                                        <FormMessage />
                                    </div>
                                </FormItem>
                            )}
                        />

                        {/* Error Display */}
                        {signError && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Error signing claim: {signError.message}
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            disabled={isCreating || isSigningMessage}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white border-0"
                        >
                            {isCreating || isSigningMessage ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {isSigningMessage ? 'Signing Claim...' : 'Creating Claim...'}
                                </>
                            ) : (
                                'Create & Sign Claim'
                            )}
                        </Button>

                        <p className="text-xs text-muted-foreground">
                            Your claim will be signed with your wallet and stored locally. No personal data is sent to any server.
                        </p>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}