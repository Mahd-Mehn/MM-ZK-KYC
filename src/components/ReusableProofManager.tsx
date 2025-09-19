import { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Alert, AlertDescription } from './ui/alert'
import { 
  History, 
  BookTemplate, 
  Recycle, 
  Clock, 
  TrendingUp, 
  Copy,
  RefreshCw,
  BarChart3
} from 'lucide-react'
import { useClaims } from '../hooks/useClaims'
import { reusableProofService } from '../services/reusableProofService'
import type { ReusableProof, ProofTemplate } from '../types'
import { toast } from 'sonner'

interface ReusableProofManagerProps {
  selectedClaimId?: string
  onProofReused?: (proof: ReusableProof) => void
}

export function ReusableProofManager({ 
  selectedClaimId, 
  onProofReused 
}: ReusableProofManagerProps) {
  const { claims } = useClaims()
  const [proofHistory, setProofHistory] = useState<ReusableProof[]>([])
  const [templates, setTemplates] = useState<ProofTemplate[]>([])
  const [statistics, setStatistics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('history')

  // Load data on component mount and when selectedClaimId changes
  useEffect(() => {
    loadData()
  }, [selectedClaimId])

  const loadData = async () => {
    setLoading(true)
    try {
      const [historyData, templatesData, statsData] = await Promise.all([
        selectedClaimId 
          ? reusableProofService.getProofHistory(selectedClaimId)
          : Promise.resolve([]),
        reusableProofService.getProofTemplates(),
        reusableProofService.getStatistics()
      ])

      setProofHistory(historyData)
      setTemplates(templatesData)
      setStatistics(statsData)
    } catch (error) {
      console.error('Failed to load reusable proof data:', error)
      toast.error('Failed to load proof data')
    } finally {
      setLoading(false)
    }
  }

  const handleReuseProof = async (proofId: string) => {
    try {
      const reusedProof = await reusableProofService.reuseProof(proofId)
      toast.success('Proof reused successfully!')
      
      if (onProofReused) {
        onProofReused(reusedProof)
      }
      
      // Reload data to update usage counts
      await loadData()
    } catch (error) {
      console.error('Failed to reuse proof:', error)
      toast.error('Failed to reuse proof')
    }
  }

  const handleUseTemplate = async (templateId: string) => {
    if (!selectedClaimId) {
      toast.error('Please select a claim first')
      return
    }

    try {
      const claim = claims.find(c => c.id === selectedClaimId)
      if (!claim) {
        toast.error('Selected claim not found')
        return
      }

      const proof = await reusableProofService.useTemplate(
        templateId, 
        claim.claim, 
        selectedClaimId
      )
      
      toast.success('Proof generated from template!')
      
      if (onProofReused) {
        onProofReused(proof)
      }
      
      // Reload data
      await loadData()
    } catch (error) {
      console.error('Failed to use template:', error)
      toast.error('Failed to generate proof from template')
    }
  }

  const copyProofToken = async (proof: ReusableProof) => {
    try {
      const token = btoa(JSON.stringify({
        proof: proof.proof,
        publicSignals: proof.publicSignals,
        proofType: proof.proofType,
        timestamp: proof.timestamp
      }))
      
      await navigator.clipboard.writeText(token)
      toast.success('Proof token copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy proof token')
    }
  }

  const formatProofType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1)
  }

  const formatRequirement = (type: string, requirement: string) => {
    switch (type) {
      case 'age':
        return `Age ${requirement}`
      case 'country':
        return `Country: ${requirement}`
      case 'humanity':
        return requirement === 'true' ? 'Human' : 'Not Human'
      default:
        return requirement
    }
  }

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Recycle className="h-5 w-5" />
            Reusable Proof Manager
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Recycle className="h-5 w-5" />
          Reusable Proof Manager
        </CardTitle>
        <CardDescription>
          Manage your proof history, templates, and reuse existing proofs
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              History
            </TabsTrigger>
            <TabsTrigger value="templates" className="flex items-center gap-2">
              <BookTemplate className="h-4 w-4" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Statistics
            </TabsTrigger>
          </TabsList>

          {/* Proof History Tab */}
          <TabsContent value="history" className="space-y-4">
            {!selectedClaimId ? (
              <Alert>
                <AlertDescription>
                  Select a claim to view its proof history
                </AlertDescription>
              </Alert>
            ) : proofHistory.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No proof history found for this claim
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                {proofHistory.map((proof) => (
                  <Card key={proof.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">
                            {formatProofType(proof.proofType)}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {formatRequirement(proof.proofType, proof.requirement)}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Used {proof.usageCount} times
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Last used {proof.lastUsed.toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyProofToken(proof)}
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          Copy
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleReuseProof(proof.id)}
                        >
                          <Recycle className="h-3 w-3 mr-1" />
                          Reuse
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-4">
            {templates.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No proof templates available
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                {templates.map((template) => (
                  <Card key={template.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{template.name}</h4>
                          {template.isCommon && (
                            <Badge variant="default" className="text-xs">
                              Common
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {template.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <Badge variant="outline">
                            {formatProofType(template.proofType)}
                          </Badge>
                          <span>{formatRequirement(template.proofType, template.requirement)}</span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Used {template.usageCount} times
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleUseTemplate(template.id)}
                        disabled={!selectedClaimId}
                      >
                        <BookTemplate className="h-3 w-3 mr-1" />
                        Use Template
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="stats" className="space-y-4">
            {statistics && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Reusable Proofs</h4>
                    <p className="text-2xl font-bold">{statistics.totalReusableProofs}</p>
                    <p className="text-xs text-muted-foreground">
                      Total proofs generated
                    </p>
                  </div>
                </Card>
                
                <Card className="p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Templates</h4>
                    <p className="text-2xl font-bold">{statistics.totalTemplates}</p>
                    <p className="text-xs text-muted-foreground">
                      Available templates
                    </p>
                  </div>
                </Card>
                
                <Card className="p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Cache Entries</h4>
                    <p className="text-2xl font-bold">{statistics.cacheStats.totalEntries}</p>
                    <p className="text-xs text-muted-foreground">
                      Cached proofs
                    </p>
                  </div>
                </Card>
                
                <Card className="p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Cache Hits</h4>
                    <p className="text-2xl font-bold">{statistics.cacheStats.totalHits}</p>
                    <p className="text-xs text-muted-foreground">
                      Total cache accesses
                    </p>
                  </div>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}