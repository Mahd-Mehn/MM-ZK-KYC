import { useState, useEffect, useCallback } from 'react'
import { reusableProofService } from '../services/reusableProofService'
import type { ReusableProof, ProofTemplate } from '../types'

export function useReusableProofs(claimId?: string) {
  const [proofHistory, setProofHistory] = useState<ReusableProof[]>([])
  const [templates, setTemplates] = useState<ProofTemplate[]>([])
  const [commonTemplates, setCommonTemplates] = useState<ProofTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load proof history for a specific claim
  const loadProofHistory = useCallback(async (targetClaimId: string) => {
    try {
      const history = await reusableProofService.getProofHistory(targetClaimId)
      setProofHistory(history)
    } catch (err) {
      console.error('Failed to load proof history:', err)
      setError('Failed to load proof history')
    }
  }, [])

  // Load all templates
  const loadTemplates = useCallback(async () => {
    try {
      const [allTemplates, commonOnly] = await Promise.all([
        reusableProofService.getProofTemplates(),
        reusableProofService.getCommonTemplates()
      ])
      setTemplates(allTemplates)
      setCommonTemplates(commonOnly)
    } catch (err) {
      console.error('Failed to load templates:', err)
      setError('Failed to load templates')
    }
  }, [])

  // Initialize common templates if they don't exist
  const initializeTemplates = useCallback(async () => {
    try {
      await reusableProofService.initializeCommonTemplates()
      await loadTemplates()
    } catch (err) {
      console.error('Failed to initialize templates:', err)
      setError('Failed to initialize templates')
    }
  }, [loadTemplates])

  // Load all data
  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      await Promise.all([
        claimId ? loadProofHistory(claimId) : Promise.resolve(),
        loadTemplates()
      ])
    } catch (err) {
      console.error('Failed to load reusable proof data:', err)
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [claimId, loadProofHistory, loadTemplates])

  // Reuse an existing proof
  const reuseProof = useCallback(async (proofId: string): Promise<ReusableProof> => {
    try {
      const reusedProof = await reusableProofService.reuseProof(proofId)
      
      // Reload history to update usage counts
      if (claimId) {
        await loadProofHistory(claimId)
      }
      
      return reusedProof
    } catch (err) {
      console.error('Failed to reuse proof:', err)
      throw new Error('Failed to reuse proof')
    }
  }, [claimId, loadProofHistory])

  // Use a template to generate a proof
  const useTemplate = useCallback(async (
    templateId: string, 
    claim: any, 
    targetClaimId: string
  ): Promise<ReusableProof> => {
    try {
      const proof = await reusableProofService.useTemplate(templateId, claim, targetClaimId)
      
      // Reload data to update counts
      await loadData()
      
      return proof
    } catch (err) {
      console.error('Failed to use template:', err)
      throw new Error('Failed to use template')
    }
  }, [loadData])

  // Create a new template
  const createTemplate = useCallback(async (
    name: string,
    description: string,
    proofType: 'age' | 'country' | 'humanity',
    requirement: string,
    isCommon: boolean = false
  ): Promise<ProofTemplate> => {
    try {
      const template = await reusableProofService.createProofTemplate(
        name,
        description,
        proofType,
        requirement,
        isCommon
      )
      
      // Reload templates
      await loadTemplates()
      
      return template
    } catch (err) {
      console.error('Failed to create template:', err)
      throw new Error('Failed to create template')
    }
  }, [loadTemplates])

  // Get proof switching options for a claim
  const getProofSwitchingOptions = useCallback(async (targetClaimId: string) => {
    try {
      return await reusableProofService.getProofSwitchingOptions(targetClaimId)
    } catch (err) {
      console.error('Failed to get proof switching options:', err)
      throw new Error('Failed to get proof switching options')
    }
  }, [])

  // Get statistics
  const getStatistics = useCallback(async () => {
    try {
      return await reusableProofService.getStatistics()
    } catch (err) {
      console.error('Failed to get statistics:', err)
      throw new Error('Failed to get statistics')
    }
  }, [])

  // Clean up old cache
  const cleanupCache = useCallback(async (maxAge?: number) => {
    try {
      await reusableProofService.cleanupCache(maxAge)
    } catch (err) {
      console.error('Failed to cleanup cache:', err)
      throw new Error('Failed to cleanup cache')
    }
  }, [])

  // Load data on mount and when claimId changes
  useEffect(() => {
    loadData()
  }, [loadData])

  // Initialize templates on first load
  useEffect(() => {
    initializeTemplates()
  }, [initializeTemplates])

  return {
    // Data
    proofHistory,
    templates,
    commonTemplates,
    loading,
    error,
    
    // Actions
    loadData,
    loadProofHistory,
    loadTemplates,
    reuseProof,
    useTemplate,
    createTemplate,
    getProofSwitchingOptions,
    getStatistics,
    cleanupCache,
    
    // Utilities
    refresh: loadData
  }
}