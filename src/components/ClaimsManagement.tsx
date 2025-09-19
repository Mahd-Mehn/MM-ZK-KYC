import { format } from 'date-fns';
import { Trash2, Eye, Clock, User, MapPin, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Separator } from './ui/separator';
import { useClaims } from '../hooks/useClaims';
import type { StoredClaim } from '../types';
import { toast } from 'sonner';

interface ClaimsManagementProps {
  onClaimSelect?: (claim: StoredClaim) => void;
}

export function ClaimsManagement({ onClaimSelect }: ClaimsManagementProps) {
  const { claims, loading, error, deleteClaim } = useClaims();

  const handleDeleteClaim = async (claimId: string) => {
    try {
      await deleteClaim(claimId);
      toast.success('Claim deleted successfully');
    } catch (error) {
      toast.error('Failed to delete claim');
    }
  };

  const handleViewClaim = (claim: StoredClaim) => {
    onClaimSelect?.(claim);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Claims</CardTitle>
          <CardDescription>Loading your stored claims...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Claims</CardTitle>
          <CardDescription>Error loading claims</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-destructive">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          My Claims
        </CardTitle>
        <CardDescription>
          Manage your stored identity claims. You can view details or delete claims you no longer need.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {claims.length === 0 ? (
          <div className="text-center py-8">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Claims Found</h3>
            <p className="text-muted-foreground mb-4">
              You haven't created any identity claims yet. Create your first claim to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {claims.map((storedClaim) => (
              <ClaimCard
                key={storedClaim.id}
                storedClaim={storedClaim}
                onView={() => handleViewClaim(storedClaim)}
                onDelete={() => handleDeleteClaim(storedClaim.id)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface ClaimCardProps {
  storedClaim: StoredClaim;
  onView: () => void;
  onDelete: () => void;
}

function ClaimCard({ storedClaim, onView, onDelete }: ClaimCardProps) {
  const { claim, createdAt, lastUsed } = storedClaim;
  
  return (
    <Card className="border-l-4 border-l-primary">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="space-y-3 flex-1">
            {/* Wallet Address */}
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-mono">
                {claim.walletAddress.slice(0, 6)}...{claim.walletAddress.slice(-4)}
              </span>
            </div>

            {/* Claim Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Birth Year</p>
                  <p className="text-sm text-muted-foreground">{claim.birthYear}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Country</p>
                  <p className="text-sm text-muted-foreground">{claim.country}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Humanity</p>
                  <Badge variant={claim.isHuman ? "default" : "secondary"}>
                    {claim.isHuman ? "Verified" : "Not Verified"}
                  </Badge>
                </div>
              </div>
            </div>

            <Separator />

            {/* Timestamps */}
            <div className="flex flex-col sm:flex-row gap-4 text-xs text-muted-foreground">
              <div>
                <span className="font-medium">Created:</span>{' '}
                {format(createdAt, 'MMM dd, yyyy HH:mm')}
              </div>
              <div>
                <span className="font-medium">Last Used:</span>{' '}
                {format(lastUsed, 'MMM dd, yyyy HH:mm')}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 ml-4">
            <Button
              variant="outline"
              size="sm"
              onClick={onView}
              className="flex items-center gap-1"
            >
              <Eye className="h-4 w-4" />
              View
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Claim</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this claim? This action cannot be undone.
                    All associated proofs will also be deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}