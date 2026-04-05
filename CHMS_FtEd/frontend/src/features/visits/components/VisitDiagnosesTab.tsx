// src/features/visits/components/VisitDiagnosesTab.tsx
import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Stack,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import StarIcon from '@mui/icons-material/Star';
import Autocomplete from '@mui/material/Autocomplete';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  VisitDiagnosis,
  VisitDiagnosisRequest,
  DiagnosisCatalogItem,
} from '../api/visitCodingApi';
import {
  getVisitDiagnoses,
  upsertVisitDiagnoses,
  searchDiagnoses,
} from '../api/visitCodingApi';

interface VisitDiagnosesTabProps {
  visitId: number;
  readOnly?: boolean;
}

export const VisitDiagnosesTab = ({
  visitId,
  readOnly,
}: VisitDiagnosesTabProps) => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<VisitDiagnosis[]>({
    queryKey: ['visit-diagnoses', visitId],
    queryFn: () => getVisitDiagnoses(visitId),
  });

  const [localItems, setLocalItems] = useState<VisitDiagnosisRequest[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDiag, setSelectedDiag] =
    useState<DiagnosisCatalogItem | null>(null);
  const [isPrimary, setIsPrimary] = useState(false);
  const [notes, setNotes] = useState('');
  const [options, setOptions] = useState<DiagnosisCatalogItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Initialize localItems from server data
  useEffect(() => {
    if (!data) return;
    setLocalItems(
      data.map((d) => ({
        diagnosisId: d.diagnosisId,
        isPrimary: d.isPrimary,
        notes: d.notes ?? undefined,
      })),
    );
  }, [data]);

  // Search diagnoses when user types
  useEffect(() => {
    let active = true;
    if (!searchTerm) {
      setOptions([]);
      return;
    }
    (async () => {
      try {
        const result = await searchDiagnoses(searchTerm);
        if (active) setOptions(result);
      } catch {
        // ignore
      }
    })();
    return () => {
      active = false;
    };
  }, [searchTerm]);

  const saveMutation = useMutation({
    mutationFn: () => upsertVisitDiagnoses(visitId, localItems),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visit-diagnoses', visitId] });
      setOpenDialog(false);
      setSelectedDiag(null);
      setIsPrimary(false);
      setNotes('');
    },
  });

  const handleRemove = (diagId: number) => {
    setLocalItems((prev) => prev.filter((x) => x.diagnosisId !== diagId));
  };

  const handleAdd = () => {
    if (!selectedDiag) return;
    setLocalItems((prev) => {
      // ensure unique diagnosisId
      const filtered = prev.filter(
        (x) => x.diagnosisId !== selectedDiag.diagnosisId,
      );
      return [
        ...filtered,
        {
          diagnosisId: selectedDiag.diagnosisId,
          isPrimary,
          notes: notes || undefined,
        },
      ];
    });
    setSelectedDiag(null);
    setIsPrimary(false);
    setNotes('');
  };

  const handleSaveAll = () => {
    saveMutation.mutate();
  };

  // combine localItems with code/name from server data
  const resolvedDisplay = (): VisitDiagnosis[] => {
    const byId = new Map<number, VisitDiagnosis>();
    (data ?? []).forEach((d) => byId.set(d.diagnosisId, d));
    return localItems.map((item) => {
      const base = byId.get(item.diagnosisId);
      return {
        visitDiagnosisId: base?.visitDiagnosisId ?? 0,
        visitId,
        diagnosisId: item.diagnosisId,
        code: base?.code ?? '',
        name: base?.name ?? '',
        isPrimary: item.isPrimary,
        notes: item.notes ?? null,
      };
    });
  };

  const current = resolvedDisplay();

  return (
    <Box>
      <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography variant="subtitle1">Diagnoses</Typography>
          {!readOnly && (
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
              >
                Add Diagnosis
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={handleSaveAll}
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Diagnoses'}
              </Button>
            </Stack>
          )}
        </Stack>
      </Paper>

      {isLoading ? (
        <Typography>Loading...</Typography>
      ) : current.length === 0 ? (
        <Typography color="text.secondary">
          No diagnoses added for this visit.
        </Typography>
      ) : (
        <Stack spacing={1}>
          {current.map((d) => (
            <Paper key={d.diagnosisId} elevation={0} sx={{ p: 1.5 }}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={2}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Typography variant="subtitle2">
                    {d.code} - {d.name}
                  </Typography>
                  {d.isPrimary && (
                    <Chip
                      icon={<StarIcon />}
                      label="Primary"
                      color="warning"
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Stack>

                {!readOnly && (
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleRemove(d.diagnosisId)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                )}
              </Stack>
              {d.notes && (
                <Typography variant="body2" color="text.secondary" mt={0.5}>
                  {d.notes}
                </Typography>
              )}
            </Paper>
          ))}
        </Stack>
      )}

      {/* Add diagnosis dialog */}
      {!readOnly && (
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Add Diagnosis</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Autocomplete
                options={options}
                getOptionLabel={(option) =>
                  `${option.code} - ${option.name}`
                }
                value={selectedDiag}
                onChange={(_, value) => setSelectedDiag(value)}
                onInputChange={(_, value) => setSearchTerm(value)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Search Diagnosis"
                    placeholder="Type code or name..."
                  />
                )}
                fullWidth
              />
              <Chip
                label={
                  isPrimary ? 'Primary diagnosis' : 'Mark as primary diagnosis'
                }
                color={isPrimary ? 'warning' : 'default'}
                variant="outlined"
                onClick={() => setIsPrimary((prev) => !prev)}
                clickable
              />
              <TextField
                label="Notes"
                multiline
                minRows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Close</Button>
            <Button
              onClick={handleAdd}
              variant="contained"
              disabled={!selectedDiag}
            >
              Add
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};